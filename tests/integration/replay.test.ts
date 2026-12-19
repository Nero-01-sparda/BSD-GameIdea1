import { expect, it } from "vitest";
import { database, scenario } from "../../src/data/fixtures";
import {
  applyAction,
  legalActions,
  seededShuffle,
} from "../../src/engine/game";
import type { Action, GameState } from "../../src/engine/model";

function verifyState(s: GameState) {
  const ids = Object.values(s.players).flatMap((p) => {
    expect(p.reiatsu).toBeGreaterThanOrEqual(0);
    expect(p.reiatsu).toBeLessThanOrEqual(10);
    expect(p.characters.length).toBeLessThanOrEqual(7);
    expect(p.supports.length).toBeLessThanOrEqual(5);
    expect(p.field?.cards.length || 0).toBeLessThanOrEqual(2);
    for (const id of p.supports)
      if (s.instances[id].attachedTo)
        expect(
          p.characters.some((x) => x.id === s.instances[id].attachedTo),
        ).toBe(true);
    return [
      ...p.hand,
      ...p.deck,
      ...p.barrier,
      ...p.discard,
      ...p.resolution,
      ...p.supports,
      ...p.characters.flatMap((x) => x.cards),
      ...(p.field?.cards || []),
    ];
  });
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.sort()).toEqual(Object.keys(s.instances).sort());
  expect(JSON.parse(JSON.stringify(s))).toEqual(s);
}
it.each([1, 14, 2026])(
  "replays 45 legal transitions with zone conservation (seed %i)",
  (seed) => {
    let one = scenario("combat");
    let two = structuredClone(one);
    let rng = seed;
    for (let i = 0; i < 45; i++) {
      const candidates: Action[] =
        one.attack?.stage === "SOUL_BARRIER_HANDOFF"
          ? [
              {
                type: "debug",
                actor: one.active,
                command: { kind: "finishHandoff" },
              },
            ]
          : [
              ...legalActions(one, database, "p1"),
              ...legalActions(one, database, "p2"),
            ];
      expect(candidates.length).toBeGreaterThan(0);
      const choice = seededShuffle(candidates, rng);
      rng = choice.seed;
      const action = choice.items[0];
      const before = JSON.stringify(one);
      const a = applyAction(one, database, action);
      const b = applyAction(two, database, action);
      expect(JSON.stringify(one)).toBe(before);
      expect(a.ok).toBe(true);
      expect(a).toEqual(b);
      one = a.state;
      two = b.state;
      verifyState(one);
    }
  },
);
