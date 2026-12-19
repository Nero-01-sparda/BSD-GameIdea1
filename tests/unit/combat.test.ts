import { describe, expect, it } from "vitest";
import { database, fixtureCharacter } from "../../src/data/fixtures";
import { effectiveSP, findStack, legalActions } from "../../src/engine/game";
import type { Card, Effect, Operation } from "../../src/engine/model";
import { Harness } from "../harness";
const effectCard = (
  id: string,
  operations: readonly Operation[],
  timing: "attack" | "counterTiming" | "blockTiming" | "endAttack" = "attack",
) =>
  fixtureCharacter(id, {
    name: id,
    main: [{ id: `${id}-effect`, kind: "trigger", timing, operations }],
  });

describe("attack eligibility and targeting", () => {
  it("newly played Characters cannot attack and evolution retains the restriction", () => {
    const h = new Harness();
    h.play("rookie");
    const c = h.s.players.p1.characters[0].id;
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: c,
        target: { kind: "player", player: "p2" },
      },
      "NEW_CHARACTER",
    );
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("champion"),
      stackId: c,
    });
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: c,
        target: { kind: "player", player: "p2" },
      },
      "NEW_CHARACTER",
    );
  });
  it.each(["p1", "p2"] as const)(
    "allows immediate-attack fixture on %s first turn without blanket prohibition",
    (actor) => {
      const h = new Harness();
      h.s.active = actor;
      h.s.players[actor].personalTurn = 1;
      h.play("immediate", undefined, actor);
      h.attack(h.s.players[actor].characters[0].id, undefined, actor);
      expect(h.s.attack!.stage).toBe("SOUL_BARRIER_HANDOFF");
    },
  );
  it("effect-played Characters follow normal new-card restrictions", () => {
    const trigger = effectCard("effect-player", [
      { kind: "activate", definitionId: "rookie" },
    ]);
    const h = new Harness([trigger]);
    const c = h.char("effect-player");
    h.hand("rookie");
    h.ready().attack(c);
    const newC = h.s.players.p1.characters[1];
    h.debug({ kind: "finishHandoff" });
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: newC.id,
        target: { kind: "player", player: "p2" },
      },
      "NEW_CHARACTER",
    );
  });
  it("suspended attackers cannot declare and invalid declarations do not mutate", () => {
    const h = new Harness();
    const c = h.char();
    h.ready();
    h.debug({ kind: "suspension", id: c, value: true });
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: c,
        target: { kind: "player", player: "p2" },
      },
      "ATTACKER",
    );
  });
  it("unsuspended Characters are not standard targets; player attacks ignore their presence", () => {
    const h = new Harness();
    const c = h.char();
    const d = h.char("hollow", "p2");
    h.ready();
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: c,
        target: { kind: "character", stackId: d },
      },
      "TARGET",
    );
    h.attack(c);
    expect(h.s.attack!.stage).toBe("SOUL_BARRIER_HANDOFF");
  });
  it("Supports, Equips, Fields and own player are not standard attack targets", () => {
    const h = new Harness();
    const c = h.char();
    const support = h.insert("support", "support", "p2");
    h.insert("reiokyu", "field", "p2");
    h.ready();
    for (const id of [support, h.s.players.p2.field!.id, c])
      h.reject({
        type: "attack",
        actor: "p1",
        stackId: c,
        target: { kind: "character", stackId: id },
      });
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: c,
        target: { kind: "player", player: "p1" },
      },
      "TARGET",
    );
  });
  it("only one active attack; ordinary Character, Equip and Field actions are rejected", () => {
    const h = new Harness();
    const c = h.char();
    const other = h.char();
    h.ready().attack(c);
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: other,
        target: { kind: "player", player: "p2" },
      },
      "ATTACK_ACTIVE",
    );
    for (const id of ["rookie", "equip", "reiokyu"])
      h.reject(
        {
          type: "play",
          actor: "p1",
          instanceId: h.hand(id),
          target: id === "equip" ? c : undefined,
        },
        "ATTACK_ACTIVE",
      );
    h.reject({ type: "endTurn", actor: "p1" }, "ATTACK_ACTIVE");
  });
});
describe("SP battle and deletion", () => {
  it.each([
    [5000, 2000, false, true],
    [2000, 5000, true, false],
    [3000, 3000, true, true],
  ] as const)(
    "compares %i vs %i and deletes correct Characters",
    (a, d, deleteA, deleteD) => {
      const h = new Harness([
        fixtureCharacter("a", { sp: a }),
        fixtureCharacter("d", { sp: d }),
      ]);
      const attacker = h.char("a");
      const target = h.char("d", "p2");
      h.debug({ kind: "suspension", id: target, value: true });
      h.ready().attack(attacker, target);
      expect(!findStack(h.s, attacker)).toBe(deleteA);
      expect(!findStack(h.s, target)).toBe(deleteD);
      expect(h.s.attack).toBeNull();
      expect(h.s.lastAttack!.history).toContain("CHARACTER_BATTLE");
      if (!deleteA) expect(effectiveSP(h.s, h.db, attacker)).toBe(a);
    },
  );
  it("zero and negative SP trigger rules deletion with Equip cleanup", () => {
    for (const amount of [-3000, -4000]) {
      const h = new Harness();
      const c = h.char();
      h.play("equip", c);
      h.debug({ kind: "modifier", stackId: c, amount });
      expect(findStack(h.s, c)).toBeUndefined();
      expect(h.s.players.p1.supports).toHaveLength(0);
      expect(
        h.s.events.some(
          (e) => e.type === "deletion" && e.data.reason === "rules",
        ),
      ).toBe(true);
    }
  });
  it("uses active Support, Character, inherited, Equip, Field and temporary sources", () => {
    const own = fixtureCharacter("self-mod", {
      main: [{ id: "own", kind: "sp", amount: 100, scope: "self" }],
      colours: ["Black"],
      factions: ["Reio Legacy"],
    });
    const h = new Harness([own]);
    const c = h.char("self-mod");
    h.play("support");
    h.play("equip", c);
    h.play("reiokyu");
    h.debug({ kind: "modifier", stackId: c, amount: 250 });
    expect(effectiveSP(h.s, h.db, c)).toBe(4850);
    expect((h.db["self-mod"] as typeof own).sp).toBe(2000);
  });
  it("removing a modifier source deletes a newly zero-SP Character", () => {
    const h = new Harness([fixtureCharacter("zero-base", { sp: 0 })]);
    h.play("support");
    const c = h.char("zero-base");
    expect(effectiveSP(h.s, h.db, c)).toBe(500);
    h.debug({ kind: "remove", id: h.s.players.p1.supports[0] });
    expect(findStack(h.s, c)).toBeUndefined();
  });
  it("conditional source suspension is respected only when printed", () => {
    const h = new Harness([
      {
        ...database.support,
        id: "conditional",
        main: [
          {
            kind: "sp",
            id: "conditional",
            scope: "allies",
            amount: 500,
            requiresUnsuspended: true,
          },
        ],
      } as Card,
    ]);
    const c = h.char();
    const source = h.play("conditional");
    expect(effectiveSP(h.s, h.db, c)).toBe(2500);
    h.debug({ kind: "suspension", id: source, value: true });
    expect(effectiveSP(h.s, h.db, c)).toBe(2000);
  });
});
describe("blocking and Counter timing", () => {
  it.each([false, true])(
    "blocks player or Character attack (Character target: %s), costs suspension only",
    (characterTarget) => {
      const h = new Harness();
      const a = h.char("champion");
      const b = h.char("blocker", "p2");
      const target = characterTarget ? h.char("rookie", "p2") : undefined;
      if (target) h.debug({ kind: "suspension", id: target, value: true });
      h.ready().attack(a, target);
      expect(h.s.attack!.stage).toBe("BLOCK_TIMING");
      h.action({ type: "block", actor: "p2", stackId: b });
      expect(h.s.lastAttack!.target).toEqual({ kind: "character", stackId: b });
      expect(h.s.lastAttack!.blocked).toBe(true);
      expect(h.s.players.p2.reiatsu).toBe(10);
      if (target) expect(findStack(h.s, target)).toBeDefined();
    },
  );
  it("requires applicable blocking ability and an unsuspended blocker", () => {
    const h = new Harness();
    const a = h.char();
    const plain = h.char("rookie", "p2");
    const b = h.char("blocker", "p2");
    h.debug({ kind: "suspension", id: b, value: true });
    h.ready().attack(a);
    expect(h.s.attack!.stage).toBe("SOUL_BARRIER_HANDOFF");
    for (const stackId of [b, plain])
      h.reject({ type: "block", actor: "p2", stackId }, "BLOCK");
  });
  it("existing target cannot block itself, cannotSuspend capability prevents blocking", () => {
    const h = new Harness([
      fixtureCharacter("locked", { capabilities: ["block", "cannotSuspend"] }),
    ]);
    const a = h.char();
    const b = h.char("blocker", "p2");
    h.char("locked", "p2");
    h.debug({ kind: "suspension", id: b, value: true });
    h.ready().attack(a, b);
    expect(h.s.attack).toBeNull();
    expect(h.s.lastAttack!.blocked).toBe(false);
  });
  it("allows only one standard block", () => {
    const h = new Harness();
    const a = h.char("champion");
    const b = h.char("blocker", "p2");
    const b2 = h.char("blocker", "p2");
    h.ready().attack(a);
    h.action({ type: "block", actor: "p2", stackId: b });
    h.reject({ type: "block", actor: "p2", stackId: b2 }, "RESPONSE");
  });
  it("offers a suspension Counter and leaves current and future Reiatsu untouched", () => {
    const h = new Harness();
    const a = h.char("champion");
    const c = h.char("counter", "p2");
    h.ready().attack(a);
    expect(h.s.attack!.stage).toBe("COUNTER_TIMING");
    const choice = legalActions(h.s, h.db, "p2").find(
      (x) => x.type === "counter",
    )!;
    h.action(choice);
    expect(findStack(h.s, c)!.suspended).toBe(true);
    expect(h.s.players.p2.reiatsu).toBe(10);
    expect(effectiveSP(h.s, h.db, a)).toBe(4000);
    expect(h.s.attack!.stage).toBe("SOUL_BARRIER_HANDOFF");
    h.debug({ kind: "finishHandoff" });
    expect(effectiveSP(h.s, h.db, a)).toBe(5000);
    h.action({ type: "endTurn", actor: "p1" });
    expect(h.s.players.p2.reiatsu).toBe(5);
  });
  it("passes Counter and Block separately when both are applicable", () => {
    const h = new Harness();
    const a = h.char();
    h.char("counter", "p2");
    h.char("blocker", "p2");
    h.ready().attack(a);
    h.pass();
    expect(h.s.attack!.stage).toBe("BLOCK_TIMING");
    h.pass();
    expect(h.s.attack!.stage).toBe("SOUL_BARRIER_HANDOFF");
  });
  it("auto-advances through empty windows and does not fabricate Barrier resolution or victory", () => {
    const h = new Harness();
    const a = h.char();
    h.insert("rookie", "barrier", "p2");
    const barriers = [...h.s.players.p2.barrier];
    h.ready().attack(a);
    expect(h.s.attack!.history).toEqual([
      "ATTACK_DECLARATION",
      "ATTACK_TRIGGER_TIMING",
      "COUNTER_TIMING",
      "BLOCK_TIMING",
      "ATTACK_SUCCESS_CHECK",
      "SOUL_BARRIER_HANDOFF",
    ]);
    expect(h.s.players.p2.barrier).toEqual(barriers);
    expect(h.s).not.toHaveProperty("winner");
    expect(h.s.attack!.success).toBeNull();
  });
});
describe("interruptions and explicit effect operations", () => {
  it("removed attacker prevents success but still visits remaining timings and cannot be blocked", () => {
    const h = new Harness([
      effectCard("self-remove", [
        {
          kind: "remove",
          ref: "source",
          reason: "effect",
          destination: "discard",
        },
      ]),
    ]);
    const a = h.char("self-remove");
    h.char("blocker", "p2");
    h.ready().attack(a);
    expect(h.s.lastAttack!.success).toBe(false);
    expect(h.s.lastAttack!.history).toEqual(
      expect.arrayContaining([
        "COUNTER_TIMING",
        "BLOCK_TIMING",
        "END_OF_ATTACK_TIMING",
        "ATTACK_COMPLETION",
      ]),
    );
    expect(h.s.events.some((e) => e.type === "block")).toBe(false);
  });
  it("removed target does not redirect to player and attacker suspension is not refunded", () => {
    const h = new Harness([
      effectCard("target-remove", [
        {
          kind: "remove",
          ref: "target",
          reason: "effect",
          destination: "discard",
        },
      ]),
    ]);
    const a = h.char("target-remove");
    const d = h.char("hollow", "p2");
    h.debug({ kind: "suspension", id: d, value: true });
    h.ready().attack(a, d);
    expect(h.s.lastAttack!.success).toBe(false);
    expect(findStack(h.s, a)!.suspended).toBe(true);
    expect(h.s.lastAttack!.history).not.toContain("SOUL_BARRIER_HANDOFF");
  });
  it("unsuspending during an attack does not cancel it and permits another attack", () => {
    const h = new Harness([
      effectCard("unsuspend", [
        { kind: "suspend", ref: "source", value: false },
      ]),
    ]);
    const a = h.char("unsuspend");
    h.ready().attack(a);
    expect(findStack(h.s, a)!.suspended).toBe(false);
    h.debug({ kind: "finishHandoff" });
    h.attack(a);
    expect(h.s.attack!.stage).toBe("SOUL_BARRIER_HANDOFF");
  });
  it("evolving during an attack retains stable identity and uses updated SP", () => {
    const h = new Harness([
      effectCard("evolve-attacker", [
        { kind: "evolve", ref: "source", definitionId: "champion" },
      ]),
    ]);
    const a = h.char("evolve-attacker");
    const d = h.char("hollow", "p2");
    h.hand("champion");
    h.debug({ kind: "suspension", id: d, value: true });
    h.ready().attack(a, d);
    expect(findStack(h.s, a)!.cards).toHaveLength(2);
    expect(findStack(h.s, d)).toBeUndefined();
    expect(h.s.lastAttack!.success).toBe(true);
  });
  it("de-evolution during an attack retains the attack but updates battle outcome", () => {
    const evolver = {
      ...database.champion,
      id: "devolve-top",
      main: [
        {
          id: "downgrade",
          kind: "trigger",
          timing: "attack",
          operations: [{ kind: "devolve", ref: "source" }],
        },
      ],
    } as Card;
    const h = new Harness([evolver]);
    const a = h.char();
    h.action({
      type: "evolve",
      actor: "p1",
      instanceId: h.hand("devolve-top"),
      stackId: a,
    });
    const d = h.char("hollow", "p2");
    h.debug({ kind: "suspension", id: d, value: true });
    h.ready().attack(a, d);
    expect(h.s.lastAttack!.success).toBe(true);
    expect(findStack(h.s, a)).toBeUndefined();
    expect(findStack(h.s, d)).toBeDefined();
  });
  it("permits explicit Field activation during attack and keeps normal capacity rules", () => {
    const h = new Harness([
      effectCard("field-activator", [
        { kind: "activate", definitionId: "reiokyu" },
      ]),
    ]);
    const a = h.char("field-activator");
    h.hand("reiokyu");
    h.ready().attack(a);
    expect(h.s.players.p1.field).not.toBeNull();
    expect(h.s.players.p1.reiatsu).toBe(10);
  });
  it("executes Counter and Block timing hooks even after attacker removal", () => {
    const h = new Harness([
      effectCard("counter-hook", [], "counterTiming"),
      effectCard("block-hook", [], "blockTiming"),
      effectCard("remove-a", [
        {
          kind: "remove",
          ref: "source",
          destination: "discard",
          reason: "effect",
        },
      ]),
    ]);
    const a = h.char("remove-a");
    h.char("counter-hook", "p2");
    h.char("block-hook", "p2");
    h.ready().attack(a);
    expect(
      h.s.events.filter((e) => e.type === "effect").map((e) => e.message),
    ).toEqual([
      "attack effect remove-a-effect",
      "counterTiming effect counter-hook-effect",
      "blockTiming effect block-hook-effect",
    ]);
  });
  it("end-of-attack timing resolves after failed attacks", () => {
    const h = new Harness([
      effectCard("remover", [
        {
          kind: "remove",
          ref: "attacker",
          destination: "discard",
          reason: "effect",
        },
      ]),
      effectCard(
        "end-hook",
        [{ kind: "suspend", ref: "source", value: true }],
        "endAttack",
      ),
    ]);
    const a = h.char("remover");
    const end = h.char("end-hook", "p2");
    h.ready().attack(a);
    expect(findStack(h.s, end)!.suspended).toBe(true);
    expect(h.s.lastAttack!.success).toBe(false);
  });
  it("does not grant a new battlefield entry the old stack identity", () => {
    const h = new Harness();
    const a = h.char();
    h.debug({ kind: "remove", id: a, destination: "hand" });
    const cid = h.s.players.p1.hand[0];
    h.action({ type: "play", actor: "p1", instanceId: cid });
    expect(h.s.players.p1.characters[0].id).not.toBe(a);
  });
  it("explicitly defers multiple simultaneous triggers and forced turn-ending effects", () => {
    const h = new Harness([effectCard("hook-a", []), effectCard("hook-b", [])]);
    const a = h.char("hook-a");
    h.char("hook-b");
    h.ready();
    h.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: a,
        target: { kind: "player", player: "p2" },
      },
      "DEFERRED_TRIGGER_PRIORITY",
    );
    const end = new Harness([effectCard("end-turn", [{ kind: "endTurn" }])]);
    const e = end.char("end-turn");
    end.ready();
    end.reject(
      {
        type: "attack",
        actor: "p1",
        stackId: e,
        target: { kind: "player", player: "p2" },
      },
      "DEFERRED_TURN_END",
    );
  });
  it("rejects unauthorized unrestricted suspension actions", () => {
    const h = new Harness();
    const c = h.char();
    expect(legalActions(h.s, h.db, "p1").some((a) => a.type === "debug")).toBe(
      false,
    );
    h.s.mode = "standard";
    h.reject(
      {
        type: "debug",
        actor: "p1",
        command: { kind: "suspension", id: c, value: true },
      },
      "DEBUG_DISABLED",
    );
  });
});

export const counterRemovingSelf: Effect = {
  id: "remove-self",
  kind: "counter",
  cost: { kind: "suspendSource" },
  operations: [
    { kind: "remove", ref: "source", reason: "effect", destination: "discard" },
  ],
};

describe("response applicability regression", () => {
  it("skips an unusable redirection Counter after the attacker left", () => {
    const redirector = fixtureCharacter("unusable-redirector", {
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
      redirector,
      effectCard("vanishing-attacker", [
        {
          kind: "remove",
          ref: "source",
          reason: "effect",
          destination: "discard",
        },
      ]),
    ]);
    const a = h.char("vanishing-attacker");
    h.char("unusable-redirector", "p2");
    h.ready().attack(a);
    expect(h.s.attack).toBeNull();
    expect(h.s.lastAttack!.success).toBe(false);
    expect(h.s.lastAttack!.history).toContain("COUNTER_TIMING");
  });

  it("an attack-suspension effect does not inherently cancel an existing attack", () => {
    const h = new Harness([
      fixtureCharacter("suspend-attacker-counter", {
        main: [
          {
            id: "suspend-attacker",
            kind: "counter",
            cost: { kind: "suspendSource" },
            operations: [{ kind: "suspend", ref: "attacker", value: true }],
          },
        ],
      }),
    ]);
    const a = h.char();
    h.char("suspend-attacker-counter", "p2");
    h.ready().attack(a);
    h.action(legalActions(h.s, h.db, "p2").find((x) => x.type === "counter")!);
    expect(h.s.attack!.stage).toBe("SOUL_BARRIER_HANDOFF");
    expect(findStack(h.s, a)!.suspended).toBe(true);
  });

  it("unsuspension is not prohibited by a cannotSuspend capability", () => {
    const locked = fixtureCharacter("locked-end", {
      capabilities: ["cannotSuspend"],
      main: [
        {
          id: "stand-at-end",
          kind: "trigger",
          timing: "endAttack",
          operations: [{ kind: "suspend", ref: "source", value: false }],
        },
      ],
    });
    const h = new Harness([locked]);
    const a = h.char();
    const l = h.char("locked-end", "p2");
    h.debug({ kind: "suspension", id: l, value: true });
    h.ready().attack(a);
    h.debug({ kind: "finishHandoff" });
    expect(findStack(h.s, l)!.suspended).toBe(false);
  });
});
