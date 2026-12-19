import { describe, expect, it } from "vitest";
import { database, fixtureCharacter } from "../../src/data/fixtures";
import { effectiveSP, findStack, legalActions } from "../../src/engine/game";
import type { Card, Effect, Operation } from "../../src/engine/model";
import { Harness } from "../harness";
const attackTrigger = (operations: Operation[]): Effect => ({
  id: "scenario-trigger",
  kind: "trigger",
  timing: "attack",
  operations,
});
function suspendedTarget(h: Harness, def = "hollow") {
  const d = h.char(def, "p2");
  h.debug({ kind: "suspension", id: d, value: true });
  return d;
}

describe("Revision 14 integration acceptance scenarios", () => {
  it("01 — seasoned evolution followed by legal attack", () => {
    const h = new Harness();
    const a = h.char();
    const d = suspendedTarget(h);
    h.ready();
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("champion"),
      stackId: a,
    });
    h.attack(a, d);
    expect(findStack(h.s, a)).toBeDefined();
    expect(findStack(h.s, d)).toBeUndefined();
  });
  it("02 — newly played evolution remains unable to attack", () => {
    const h = new Harness();
    h.play("rookie");
    const a = h.s.players.p1.characters[0].id;
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("champion"),
      stackId: a,
    });
    expect(legalActions(h.s, h.db, "p1").some((x) => x.type === "attack")).toBe(
      false,
    );
  });
  it("03 — end-of-attack unsuspension permits a second attack", () => {
    const h = new Harness([
      fixtureCharacter("repeat", {
        sp: 5000,
        main: [
          {
            id: "stand",
            kind: "trigger",
            timing: "endAttack",
            operations: [{ kind: "suspend", ref: "source", value: false }],
          },
        ],
      }),
    ]);
    const a = h.char("repeat");
    const d = suspendedTarget(h);
    const e = suspendedTarget(h);
    h.ready().attack(a, d);
    expect(findStack(h.s, a)!.suspended).toBe(false);
    h.attack(a, e);
    expect(h.s.players.p2.characters).toHaveLength(0);
    expect(h.s.players.p1.reiatsu).toBe(10);
  });
  it("04 — equal-SP battle removes both full evolution stacks", () => {
    const h = new Harness();
    const a = h.char();
    const d = h.char("rookie", "p2");
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("champion"),
      stackId: a,
    });
    h.s.active = "p2";
    h.action({
      type: "evolve",
      actor: "p2",
      instanceId: h.hand("champion", "p2"),
      stackId: d,
    });
    h.s.active = "p1";
    h.debug({ kind: "suspension", id: d, value: true });
    h.ready().attack(a, d);
    expect(h.s.players.p1.discard).toHaveLength(2);
    expect(h.s.players.p2.discard).toHaveLength(2);
  });
  it("05 — battle deletion removes multiple Equips and releases their slots", () => {
    const h = new Harness();
    const a = h.char("ultimate");
    const d = suspendedTarget(h, "rookie");
    h.insert("equip", "support", "p2", d);
    h.insert("equip", "support", "p2", d);
    h.ready().attack(a, d);
    expect(h.s.players.p2.supports).toHaveLength(0);
    expect(h.s.players.p2.discard).toHaveLength(3);
  });
  it("06 — explicit Equip removal during Counter timing changes the battle outcome", () => {
    const equip = {
      ...database.equip,
      id: "fragile-equip",
      main: [
        ...database.equip.main,
        {
          id: "shed",
          kind: "counter",
          cost: { kind: "suspendSource" },
          operations: [
            {
              kind: "remove",
              ref: "source",
              reason: "effect",
              destination: "discard",
            },
          ],
        },
      ],
    } as Card;
    const h = new Harness([equip, fixtureCharacter("2500", { sp: 2500 })]);
    const a = h.char("2500");
    const d = suspendedTarget(h, "rookie");
    h.insert("fragile-equip", "support", "p2", d);
    expect(effectiveSP(h.s, h.db, d)).toBe(3000);
    h.ready().attack(a, d);
    h.action(legalActions(h.s, h.db, "p2").find((a) => a.type === "counter")!);
    expect(findStack(h.s, a)).toBeDefined();
    expect(findStack(h.s, d)).toBeUndefined();
  });
  it("07 — explicit Field removal during combat changes the battle outcome", () => {
    const field = {
      ...database.reiokyu,
      id: "fragile-field",
      canSuspend: true,
      main: [
        ...database.reiokyu.main,
        {
          id: "collapse",
          kind: "counter",
          cost: { kind: "suspendSource" },
          operations: [
            {
              kind: "remove",
              ref: "source",
              reason: "effect",
              destination: "discard",
            },
          ],
        },
      ],
    } as Card;
    const h = new Harness([field, fixtureCharacter("2500", { sp: 2500 })]);
    const a = h.char("2500");
    const d = suspendedTarget(h, "stern");
    h.insert("fragile-field", "field", "p2");
    expect(effectiveSP(h.s, h.db, d)).toBe(3000);
    h.ready().attack(a, d);
    h.action(legalActions(h.s, h.db, "p2").find((a) => a.type === "counter")!);
    expect(findStack(h.s, a)).toBeDefined();
    expect(h.s.players.p2.field).toBeNull();
  });
  it("08 — blocker redirects a player attack", () => {
    const h = new Harness();
    const a = h.char("champion");
    const b = h.char("blocker", "p2");
    h.ready().attack(a);
    h.action({ type: "block", actor: "p2", stackId: b });
    expect(h.s.lastAttack!.target).toEqual({ kind: "character", stackId: b });
    expect(h.s.lastAttack!.history).not.toContain("SOUL_BARRIER_HANDOFF");
  });
  it("09 — blocker redirects a Character attack", () => {
    const h = new Harness();
    const a = h.char("champion");
    const d = suspendedTarget(h);
    const b = h.char("blocker", "p2");
    h.ready().attack(a, d);
    h.action({ type: "block", actor: "p2", stackId: b });
    expect(findStack(h.s, d)).toBeDefined();
    expect(h.s.lastAttack!.originalTarget).toEqual({
      kind: "character",
      stackId: d,
    });
  });
  it("10 — attacker removed during attack-trigger timing still completes timing", () => {
    const h = new Harness([
      fixtureCharacter("vanish", {
        main: [
          attackTrigger([
            {
              kind: "remove",
              ref: "source",
              destination: "discard",
              reason: "effect",
            },
          ]),
        ],
      }),
    ]);
    const a = h.char("vanish");
    h.ready().attack(a);
    expect(h.s.lastAttack!.success).toBe(false);
    expect(h.s.lastAttack!.history.at(-2)).toBe("END_OF_ATTACK_TIMING");
  });
  it("11 — target removal before battle causes no automatic player redirection", () => {
    const h = new Harness([
      fixtureCharacter("banish", {
        main: [
          attackTrigger([
            {
              kind: "remove",
              ref: "target",
              destination: "discard",
              reason: "effect",
            },
          ]),
        ],
      }),
    ]);
    const a = h.char("banish");
    const d = suspendedTarget(h);
    h.ready().attack(a, d);
    expect(h.s.lastAttack!.success).toBe(false);
    expect(h.s.lastAttack!.target).toEqual({ kind: "character", stackId: d });
  });
  it("12 — attacker evolution mid-attack uses current top and retains attachments", () => {
    const h = new Harness([
      fixtureCharacter("growing", {
        main: [
          attackTrigger([
            { kind: "evolve", ref: "source", definitionId: "champion" },
          ]),
        ],
      }),
    ]);
    const a = h.char("growing");
    const e = h.play("equip", a);
    const d = suspendedTarget(h);
    h.hand("champion");
    h.ready().attack(a, d);
    expect(effectiveSP(h.s, h.db, a)).toBe(6000);
    expect(h.s.instances[e].attachedTo).toBe(a);
    expect(h.s.lastAttack!.success).toBe(true);
  });
  it("13 — evolved Wahrwelt retains only generic Black inherited SP enhancement", () => {
    const h = new Harness();
    const a = h.char("royal");
    h.play("reiokyu");
    h.play("wahrwelt");
    expect(effectiveSP(h.s, h.db, a)).toBe(3000);
  });
  it("14 — Field de-evolution restores Royal Guard main effect without a draw", () => {
    const h = new Harness();
    const a = h.char("royal");
    h.play("reiokyu");
    h.play("wahrwelt");
    const hand = h.s.players.p1.hand.length;
    h.debug({ kind: "devolve", stackId: h.s.players.p1.field!.id });
    expect(effectiveSP(h.s, h.db, a)).toBe(3500);
    expect(h.s.players.p1.hand).toHaveLength(hand);
  });
  it("15 — Blue/Black Character qualifies for Black and Sternritter bonuses", () => {
    const h = new Harness();
    const a = h.char("dual");
    h.play("reiokyu");
    h.play("wahrwelt");
    expect(effectiveSP(h.s, h.db, a)).toBe(13700);
  });
  it("16 — suspension Counter does not consume or borrow Reiatsu", () => {
    const h = new Harness();
    const a = h.char("champion");
    const c = h.char("counter", "p2");
    h.ready().attack(a);
    h.action(legalActions(h.s, h.db, "p2").find((a) => a.type === "counter")!);
    expect(findStack(h.s, c)!.suspended).toBe(true);
    expect(h.s.players.p2.reiatsu).toBe(10);
    expect(effectiveSP(h.s, h.db, a)).toBe(4000);
  });
});
describe("explicit operation contracts", () => {
  it("legal explicit redirection can recover an attack whose original target left", () => {
    const redirect = fixtureCharacter("redirector", {
      main: [
        {
          id: "redirect",
          kind: "counter",
          cost: { kind: "suspendSource" },
          operations: [{ kind: "redirect", target: "source" }],
        },
      ],
    });
    const h = new Harness([
      redirect,
      fixtureCharacter("banish", {
        sp: 5000,
        main: [
          attackTrigger([
            {
              kind: "remove",
              ref: "target",
              destination: "discard",
              reason: "effect",
            },
          ]),
        ],
      }),
    ]);
    const a = h.char("banish");
    const d = suspendedTarget(h);
    const r = h.char("redirector", "p2");
    h.ready().attack(a, d);
    h.action(legalActions(h.s, h.db, "p2").find((a) => a.type === "counter")!);
    expect(h.s.lastAttack!.success).toBe(true);
    expect(h.s.lastAttack!.target).toEqual({ kind: "character", stackId: r });
  });
  it("explicit Equip transfer retains one occupied Support slot and changes source tracking", () => {
    const transfer = fixtureCharacter("transfer", {
      main: [
        {
          id: "transfer",
          kind: "counter",
          cost: { kind: "suspendSource" },
          operations: [
            { kind: "transfer", equipDefinitionId: "equip", target: "source" },
          ],
        },
      ],
    });
    const h = new Harness([transfer]);
    const a = h.char("champion");
    const b = h.char("rookie", "p2");
    const r = h.char("transfer", "p2");
    const e = h.insert("equip", "support", "p2", b);
    h.ready().attack(a);
    h.action(legalActions(h.s, h.db, "p2").find((a) => a.type === "counter")!);
    expect(h.s.instances[e].attachedTo).toBe(r);
    expect(h.s.players.p2.supports).toHaveLength(1);
    expect(effectiveSP(h.s, h.db, b)).toBe(2000);
    expect(effectiveSP(h.s, h.db, r)).toBe(3000);
  });
  it("explicit Field evolution during combat recomputes main and inherited effects", () => {
    const h = new Harness([
      fixtureCharacter("field-evolver", {
        colours: ["Black"],
        factions: ["Reio Legacy"],
        affiliations: ["Royal Guard"],
        main: [attackTrigger([{ kind: "activate", definitionId: "wahrwelt" }])],
      }),
    ]);
    const a = h.char("field-evolver");
    h.play("reiokyu");
    h.hand("wahrwelt");
    h.ready().attack(a);
    expect(h.s.players.p1.field!.cards).toHaveLength(2);
    expect(effectiveSP(h.s, h.db, a)).toBe(3000);
  });
  it("explicit combat Equip activation still rejects full Support capacity atomically", () => {
    const h = new Harness([
      fixtureCharacter("equip-summoner", {
        main: [
          attackTrigger([
            { kind: "activate", definitionId: "equip", target: "source" },
          ]),
        ],
      }),
    ]);
    const a = h.char("equip-summoner");
    for (let i = 0; i < 5; i++) h.insert("support", "support");
    h.hand("equip");
    h.ready();
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: a,
        target: { kind: "player", player: "p2" },
      },
      "CAPACITY",
    );
  });
});
