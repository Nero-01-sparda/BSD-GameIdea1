import { describe, expect, it } from "vitest";
import { fixtureCharacter } from "../../src/data/fixtures";
import {
  effectiveSP,
  findStack,
  spBreakdown,
  top,
} from "../../src/engine/game";
import { Harness } from "../harness";

describe("battlefield and evolution", () => {
  it("enforces seven Characters while allowing evolution at capacity", () => {
    const h = new Harness();
    for (let i = 0; i < 7; i++) h.char();
    const id = h.hand("rookie");
    h.reject({ type: "play", actor: "p1", instanceId: id }, "CAPACITY");
    const ev = h.hand("champion");
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: ev,
      stackId: h.s.players.p1.characters[0].id,
    });
    expect(h.s.players.p1.characters).toHaveLength(7);
  });
  it("enforces shared five-Support/Equip slots without auto-discarding", () => {
    const h = new Harness();
    const c = h.char();
    for (let i = 0; i < 3; i++) h.play("support");
    for (let i = 0; i < 2; i++) h.play("equip", c);
    for (const def of ["support", "equip"])
      h.reject(
        {
          type: "play",
          actor: "p1",
          instanceId: h.hand(def),
          target: def === "equip" ? c : undefined,
        },
        "CAPACITY",
      );
    expect(h.s.players.p1.supports).toHaveLength(5);
    expect(h.s.players.p1.discard).toHaveLength(0);
  });
  it("keeps stack identity, suspension, eligibility and Equips on evolution, and draws", () => {
    const h = new Harness();
    const stackId = h.char();
    const equip = h.play("equip", stackId);
    h.debug({ kind: "suspension", id: stackId, value: true });
    h.insert("rookie", "deck");
    const entered = findStack(h.s, stackId)!.enteredOnTurn;
    const before = h.s.players.p1.reiatsu;
    const card = h.hand("champion");
    h.action({ type: "evolve", actor: "p1", instanceId: card, stackId });
    const stack = findStack(h.s, stackId)!;
    expect(stack.suspended).toBe(true);
    expect(stack.enteredOnTurn).toBe(entered);
    expect(h.s.instances[equip].attachedTo).toBe(stackId);
    expect(stack.cards).toHaveLength(2);
    expect(h.s.players.p1.hand).toHaveLength(1);
    expect(h.s.players.p1.reiatsu).toBe(before - 2);
    expect(effectiveSP(h.s, h.db, stackId)).toBe(6500);
  });
  it("de-evolution exposes main effects and retains Equips without drawing", () => {
    const h = new Harness();
    const stackId = h.char();
    const equip = h.play("equip", stackId);
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("champion"),
      stackId,
    });
    const count = h.s.players.p1.hand.length;
    h.debug({ kind: "devolve", stackId });
    expect(top(h.s, h.db, findStack(h.s, stackId)!).id).toBe("rookie");
    expect(h.s.players.p1.hand).toHaveLength(count);
    expect(h.s.instances[equip].attachedTo).toBe(stackId);
    expect(effectiveSP(h.s, h.db, stackId)).toBe(3000);
  });
  it("rejects incompatible evolution and standard five-star deployment", () => {
    const h = new Harness();
    const stackId = h.char();
    h.reject(
      { type: "evolve", actor: "p1", instanceId: h.hand("mega"), stackId },
      "EVOLUTION",
    );
    h.reject(
      { type: "play", actor: "p1", instanceId: h.hand("reawakening") },
      "FIVE_STAR",
    );
  });
  it("positions have no battle effect", () => {
    const h = new Harness();
    const a = h.char();
    const b = h.char();
    const before = effectiveSP(h.s, h.db, a);
    h.s.players.p1.characters.reverse();
    expect(effectiveSP(h.s, h.db, a)).toBe(before);
    expect(effectiveSP(h.s, h.db, b)).toBe(before);
  });
  it("does not impose a hand-size or evolution-source cap", () => {
    const h = new Harness();
    for (let i = 0; i < 30; i++) h.hand("rookie");
    expect(h.s.players.p1.hand).toHaveLength(30);
  });
});
describe("Equip lifecycle", () => {
  it("permits multiple compatible Equips and charges the activation cost", () => {
    const h = new Harness();
    const id = h.char();
    h.play("equip", id);
    h.play("equip", id);
    expect(h.s.players.p1.reiatsu).toBe(8);
    expect(effectiveSP(h.s, h.db, id)).toBe(4000);
  });
  it("rejects an incompatible attachment or opposing Character", () => {
    const h = new Harness();
    const c = h.char("hollow");
    const other = h.char("rookie", "p2");
    const id = h.hand("equip");
    for (const target of [c, other])
      h.reject(
        { type: "play", actor: "p1", instanceId: id, target },
        "ATTACHMENT",
      );
  });
  it("removes Equip modifiers immediately without removing its Character", () => {
    const h = new Harness();
    const c = h.char();
    const e = h.play("equip", c);
    h.debug({ kind: "remove", id: e });
    expect(findStack(h.s, c)).toBeDefined();
    expect(effectiveSP(h.s, h.db, c)).toBe(2000);
    expect(h.s.players.p1.supports).toHaveLength(0);
  });
  it("discards multiple Equips and every source on Character departure", () => {
    const h = new Harness();
    const c = h.char();
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("champion"),
      stackId: c,
    });
    const e1 = h.play("equip", c);
    const e2 = h.play("equip", c);
    h.debug({ kind: "remove", id: c });
    expect(h.s.players.p1.characters).toHaveLength(0);
    expect(h.s.players.p1.supports).toHaveLength(0);
    expect(h.s.players.p1.discard).toHaveLength(4);
    expect(h.s.players.p1.discard).toEqual(expect.arrayContaining([e1, e2]));
    expect(h.s.events.at(-1)!.type).toBe("zoneMovement");
  });
  it("non-deletion return-to-hand sends sources and Equips to discard", () => {
    const h = new Harness();
    const c = h.char();
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("champion"),
      stackId: c,
    });
    h.play("equip", c);
    h.debug({ kind: "remove", id: c, destination: "hand" });
    expect(h.s.players.p1.hand).toHaveLength(1);
    expect(h.s.players.p1.discard).toHaveLength(2);
  });
  it("cannot transfer an already attached Equip with a standard play action", () => {
    const h = new Harness();
    const c = h.char();
    const other = h.char();
    const e = h.play("equip", c);
    h.reject(
      { type: "play", actor: "p1", instanceId: e, target: other },
      "HAND",
    );
  });
  it("Equip suspension is independent and does not disable an unconditional modifier", () => {
    const h = new Harness();
    const c = h.char();
    const e = h.play("equip", c);
    h.debug({ kind: "suspension", id: c, value: true });
    expect(h.s.instances[e].suspended).toBe(false);
    h.debug({ kind: "suspension", id: e, value: true });
    expect(effectiveSP(h.s, h.db, c)).toBe(3000);
  });
});
describe("Field lifecycle and Reio Legacy matrix", () => {
  it("activates a base for 2 and mandates compatible evolution for 2 with a draw", () => {
    const h = new Harness();
    h.play("reiokyu");
    const stackId = h.s.players.p1.field!.id;
    h.insert("rookie", "deck");
    h.play("wahrwelt");
    expect(h.s.players.p1.reiatsu).toBe(6);
    expect(h.s.players.p1.field!.id).toBe(stackId);
    expect(h.s.players.p1.field!.cards).toHaveLength(2);
    expect(h.s.players.p1.hand).toHaveLength(1);
    expect(h.s.players.p1.discard).toHaveLength(0);
  });
  it("direct advanced activation costs 4 and gives no evolution draw", () => {
    const h = new Harness();
    h.insert("rookie", "deck");
    h.play("wahrwelt");
    expect(h.s.players.p1.reiatsu).toBe(6);
    expect(h.s.players.p1.hand).toHaveLength(0);
    expect(h.s.players.p1.field!.cards).toHaveLength(1);
  });
  it("replaces incompatible Fields, discarding the complete stack without deletion or draw", () => {
    const h = new Harness();
    h.play("reiokyu");
    h.play("wahrwelt");
    h.play("neutral-field-0");
    expect(h.s.players.p1.field!.cards).toHaveLength(1);
    expect(h.s.players.p1.discard).toHaveLength(2);
    expect(h.s.events.some((e) => e.type === "deletion")).toBe(false);
    expect(h.s.players.p1.hand).toHaveLength(0);
  });
  it("never creates a third Field stage", () => {
    const h = new Harness();
    h.play("reiokyu");
    h.play("wahrwelt");
    h.play("wahrwelt");
    expect(h.s.players.p1.field!.cards).toHaveLength(1);
    expect(h.s.players.p1.discard).toHaveLength(2);
    expect(h.s.players.p1.reiatsu).toBe(2);
  });
  it("Field removal discards the complete stack", () => {
    const h = new Harness();
    h.play("reiokyu");
    h.play("wahrwelt");
    h.debug({ kind: "remove", id: h.s.players.p1.field!.id });
    expect(h.s.players.p1.field).toBeNull();
    expect(h.s.players.p1.discard).toHaveLength(2);
  });
  it("does not silently decide suspended Field evolution inheritance", () => {
    const h = new Harness();
    h.play("reiokyu");
    h.debug({ kind: "suspension", id: h.s.players.p1.field!.id, value: true });
    h.reject(
      { type: "play", actor: "p1", instanceId: h.hand("wahrwelt") },
      "DEFERRED_FIELD_SUSPENSION",
    );
  });
  it.each(["royal", "stern", "dual", "quincy", "rookie"])(
    "applies the approved matrix to %s using synthetic values",
    (def) => {
      const h = new Harness();
      const c = h.char(def);
      const printed = effectiveSP(h.s, h.db, c);
      h.play("reiokyu");
      const black = ["royal", "stern", "dual"].includes(def);
      expect(effectiveSP(h.s, h.db, c)).toBe(
        printed + (black ? 1000 : 0) + (def === "royal" ? 500 : 0),
      );
      h.play("wahrwelt");
      expect(effectiveSP(h.s, h.db, c)).toBe(
        printed +
          (black ? 1000 : 0) +
          (["stern", "dual"].includes(def) ? 700 : 0),
      );
      expect(
        spBreakdown(h.s, h.db, c).modifiers.filter(
          (m) => m.effect === "black-inherited",
        ),
      ).toHaveLength(black ? 1 : 0);
      h.debug({ kind: "devolve", stackId: h.s.players.p1.field!.id });
      expect(effectiveSP(h.s, h.db, c)).toBe(
        printed + (black ? 1000 : 0) + (def === "royal" ? 500 : 0),
      );
      h.debug({ kind: "remove", id: h.s.players.p1.field!.id });
      expect(effectiveSP(h.s, h.db, c)).toBe(printed);
    },
  );
  it("direct Wahrwelt gives Sternritter effect only", () => {
    const h = new Harness();
    const guard = h.char("royal");
    const stern = h.char("stern");
    h.play("wahrwelt");
    expect(effectiveSP(h.s, h.db, guard)).toBe(2000);
    expect(effectiveSP(h.s, h.db, stern)).toBe(2700);
  });
  it("distinguishes affiliation from trait and accepts multiple affiliations", () => {
    const h = new Harness([
      fixtureCharacter("trait-only", {
        ...fixtureCharacter("trait-only"),
        colours: ["Black"],
        factions: ["Reio Legacy"],
        traits: ["Royal Guard"],
      }),
      fixtureCharacter("multi", {
        colours: ["Black"],
        factions: ["Reio Legacy"],
        affiliations: ["Royal Guard", "Sternritter"],
      }),
    ]);
    const trait = h.char("trait-only");
    const multi = h.char("multi");
    h.play("reiokyu");
    expect(effectiveSP(h.s, h.db, trait)).toBe(3000);
    expect(effectiveSP(h.s, h.db, multi)).toBe(3500);
    h.play("wahrwelt");
    expect(effectiveSP(h.s, h.db, multi)).toBe(3700);
  });
});
