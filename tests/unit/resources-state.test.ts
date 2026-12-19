import { describe, expect, it } from "vitest";
import { database, syntheticDeck } from "../../src/data/fixtures";
import {
  createGame,
  legalActions,
  playerView,
  reiatsuForTurn,
  seededShuffle,
} from "../../src/engine/game";
import { Harness } from "../harness";

describe("independent Reiatsu", () => {
  it.each([
    [1, 0, false, 1],
    [1, 0, true, 2],
    [2, 0, true, 2],
    [2, 7, false, 3],
    [9, 9, true, 10],
    [20, 10, false, 10],
  ] as const)(
    "calculates turn %i unused %i second %s → %i",
    (turn, unused, second, expected) =>
      expect(reiatsuForTurn(turn, unused, second)).toBe(expected),
  );
  it.each([-1, 0, 1.5, NaN, Infinity])(
    "rejects invalid personal turn %s",
    (turn) => expect(() => reiatsuForTurn(turn, 0, false)).toThrow(),
  );
  it("prevents overspending without partial mutation", () => {
    const h = new Harness();
    const id = h.hand("champion");
    h.debug({ kind: "resource", value: 2 });
    h.reject({ type: "play", actor: "p1", instanceId: id }, "REIATSU");
  });
  it("zero Reiatsu does not end the turn, resources do not transfer", () => {
    const h = new Harness();
    h.debug({ kind: "resource", value: 1 });
    h.play("rookie");
    expect(h.s.active).toBe("p1");
    expect(h.s.players.p1.reiatsu).toBe(0);
    expect(h.s.players.p2.reiatsu).toBe(10);
  });
  it("baseline turn switch refreshes independently, caps carry and unsuspends persistent cards", () => {
    const h = new Harness();
    const c = h.char("rookie", "p2");
    const e = h.insert("equip", "support", "p2", c);
    const f = h.insert("reiokyu", "field", "p2");
    h.debug({ kind: "suspension", id: c, value: true });
    h.debug({ kind: "suspension", id: e, value: true });
    h.debug({ kind: "suspension", id: h.s.players.p2.field!.id, value: true });
    h.action({ type: "endTurn", actor: "p1" });
    expect(h.s.players.p2.reiatsu).toBe(5);
    expect(h.s.players.p1.reiatsu).toBe(10);
    expect(h.s.players.p2.characters[0].suspended).toBe(false);
    expect(h.s.instances[e].suspended).toBe(false);
    expect(h.s.players.p2.field!.suspended).toBe(false);
    expect(h.s.instances[f]).toBeDefined();
  });
  it("second player receives the bonus only on their first personal turn", () => {
    const s = createGame(database, { p1: syntheticDeck, p2: syntheticDeck });
    const h = new Harness();
    h.s = s;
    h.action({ type: "endTurn", actor: "p1" });
    expect(h.s.players.p2.reiatsu).toBe(2);
    expect(h.s.players.p2.hand).toHaveLength(6);
    expect(h.s.players.p1.hand).toHaveLength(5);
  });
});
describe("determinism, setup and hidden information", () => {
  it("replays identical seeded setup and actions, preserves input and serializes", () => {
    const one = createGame(
      database,
      { p1: syntheticDeck, p2: syntheticDeck },
      14,
    );
    const two = createGame(
      database,
      { p1: syntheticDeck, p2: syntheticDeck },
      14,
    );
    expect(one).toEqual(two);
    expect(JSON.parse(JSON.stringify(one))).toEqual(one);
    expect(seededShuffle(syntheticDeck, 15).items).not.toEqual(
      seededShuffle(syntheticDeck, 14).items,
    );
    const a = new Harness();
    const b = new Harness();
    a.s = one;
    b.s = two;
    a.action({ type: "endTurn", actor: "p1" });
    b.action({ type: "endTurn", actor: "p1" });
    expect(a.s).toEqual(b.s);
    expect(one.active).toBe("p1");
  });
  it("creates five face-down Barriers and hands, with stable unique runtime IDs", () => {
    const s = createGame(
      database,
      { p1: syntheticDeck, p2: syntheticDeck },
      14,
    );
    for (const p of Object.values(s.players)) {
      expect(p.hand).toHaveLength(5);
      expect(p.barrier).toHaveLength(5);
      expect(p.deck).toHaveLength(40);
    }
    expect(Object.keys(s.instances)).toHaveLength(100);
    expect(new Set(Object.keys(s.instances)).size).toBe(100);
  });
  it("rejects an illegal deck before setup", () =>
    expect(() => createGame(database, { p1: [], p2: syntheticDeck })).toThrow(
      "exactly 50",
    ));
  it("provides an AI view without hidden card IDs, seed or opposing hand", () => {
    const s = createGame(database, { p1: syntheticDeck, p2: syntheticDeck });
    const view = playerView(s, "p1");
    expect(view.players[1].hand).toBeUndefined();
    expect(view).not.toHaveProperty("rng");
    expect(view.players[1]).not.toHaveProperty("barrier");
    expect(view.players[1]).not.toHaveProperty("deck");
    for (const id of [
      ...s.players.p2.hand,
      ...s.players.p2.barrier,
      ...s.players.p1.deck,
    ])
      expect(JSON.stringify(view)).not.toContain(`"${id}"`);
  });
  it("every generated action validates and excludes debug and non-active actions", () => {
    const h = new Harness();
    h.hand("rookie");
    const actions = legalActions(h.s, h.db, "p1");
    expect(actions.some((a) => a.type === "play")).toBe(true);
    expect(actions.some((a) => a.type === "debug")).toBe(false);
    expect(legalActions(h.s, h.db, "p2")).toEqual([]);
  });
  it("standard matches reject debug overrides", () => {
    const h = new Harness();
    h.s.mode = "standard";
    h.reject(
      { type: "debug", actor: "p1", command: { kind: "resource", value: 10 } },
      "DEBUG_DISABLED",
    );
  });
});
