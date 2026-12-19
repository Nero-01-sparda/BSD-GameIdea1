import { describe, expect, it } from "vitest";
import {
  database,
  fixtureCharacter,
  syntheticDeck,
} from "../../src/data/fixtures";
import {
  defineDatabase,
  matches,
  validateCard,
  validateDeck,
} from "../../src/engine/cards";
import {
  AFFILIATIONS,
  ATTRIBUTES,
  FACTIONS,
  TRAITS,
  type Card,
  type CharacterCard,
  type Effect,
} from "../../src/engine/model";

describe("taxonomy and immutable schema", () => {
  it("registers exactly five factions, 12 attributes, 33 explicitly listed affiliations and 16 traits", () => {
    expect(Object.values(FACTIONS)).toHaveLength(5);
    expect(Object.values(FACTIONS)).not.toContain("Neutral");
    expect(ATTRIBUTES).toHaveLength(12);
    expect(AFFILIATIONS).toHaveLength(33);
    expect(new Set(AFFILIATIONS).size).toBe(33);
    expect(TRAITS).toHaveLength(16);
    expect(ATTRIBUTES).not.toContain("Soul");
    expect(ATTRIBUTES).not.toContain("Zanpakutō Spirit");
    expect(AFFILIATIONS).not.toContain("Royal Palace");
  });
  it("accepts empty and multiple explicitly assigned classifications", () => {
    expect(validateCard(fixtureCharacter("a"))).toEqual([]);
    expect(
      validateCard(
        fixtureCharacter("a", {
          attributes: ["Hybrid", "Hollow", "Shinigami"],
          affiliations: ["Visored", "Gotei 13"],
          traits: ["Captain", "Former Captain"],
        }),
      ),
    ).toEqual([]);
  });
  it.each(["attributes", "affiliations", "traits"] as const)(
    "rejects unknown and duplicate %s",
    (key) => {
      expect(
        validateCard(fixtureCharacter("a", { [key]: ["Unknown"] })),
      ).not.toEqual([]);
      const value =
        key === "attributes"
          ? "Human"
          : key === "affiliations"
            ? "Quincy"
            : "Captain";
      expect(
        validateCard(fixtureCharacter("a", { [key]: [value, value] })),
      ).not.toEqual([]);
    },
  );
  it.each(["support", "equip", "technique", "reiokyu"])(
    "rejects Character classifications and SP on %s",
    (id) => {
      for (const key of ["attributes", "affiliations", "traits", "sp"])
        expect(
          validateCard({
            ...database[id],
            [key]: key === "sp" ? 2000 : [],
          } as Card),
        ).not.toEqual([]);
    },
  );
  it.each(["Tatsuki Arisawa", "Keigo Asano", "Mizuiro Kojima", "Random Human"])(
    "rejects ineligible Human identity %s",
    (identity) =>
      expect(
        validateCard(
          fixtureCharacter("h", { identity, attributes: ["Human"] }),
        ),
      ).not.toEqual([]),
  );
  it.each(["Ichigo Kurosaki", "Yasutora Sado", "Orihime Inoue", "Uryū Ishida"])(
    "accepts eligible Human identity %s",
    (identity) =>
      expect(
        validateCard(
          fixtureCharacter("h", { identity, attributes: ["Human"] }),
        ),
      ).toEqual([]),
  );
  it("accepts a Human Fullbringer without inferring taxonomy from faction", () => {
    expect(
      validateCard(
        fixtureCharacter("h", {
          identity: "Fixture Fullbringer",
          attributes: ["Human"],
          affiliations: ["Fullbringer"],
        }),
      ),
    ).toEqual([]);
    expect(matches(database.rookie, { affiliation: "Royal Guard" })).toBe(
      false,
    );
  });
  it("freezes definitions recursively and rejects duplicate IDs", () => {
    expect(Object.isFrozen(database.rookie.main)).toBe(true);
    expect(() => defineDatabase([database.rookie, database.rookie])).toThrow(
      "Duplicate",
    );
  });
  it("does not apply provisional SP ranges as hard schema limits", () =>
    expect(validateCard(fixtureCharacter("a", { sp: 90000 }))).toEqual([]));
  it.each([1, 2, 3])("rejects dual colours at %i stars", (stars) =>
    expect(
      validateCard({ ...database.dual, stars } as CharacterCard),
    ).not.toEqual([]),
  );
  it.each(["dual", "reawakening"])("supports eligible dual-colour %s", (id) => {
    const card = {
      ...database[id],
      colours: ["Blue", "Black"],
      factions: ["Quincy", "Reio Legacy"],
    } as Card;
    expect(validateCard(card)).toEqual([]);
    expect(matches(card, { colour: "Blue" })).toBe(true);
    expect(matches(card, { colour: "Black" })).toBe(true);
    expect(matches(card, { attribute: "Hybrid" })).toBe(false);
  });
  it("rejects three colours, duplicate colours, Neutral mixes and Neutral Characters", () => {
    for (const patch of [
      { colours: ["Yellow", "Red", "Blue"] },
      { colours: ["Yellow", "Yellow"] },
      { neutral: true },
      { neutral: true, colours: [], factions: [] },
    ])
      expect(
        validateCard({ ...database.ultimate, ...patch } as Card),
      ).not.toEqual([]);
  });
  it.each(["support", "technique", "equip", "neutral-field-0"])(
    "allows Neutral %s in any deck",
    (id) => expect(validateCard(database[id])).toEqual([]),
  );
  it("uses AND, OR and NOT across distinct classification namespaces", () => {
    expect(
      matches(database.dual, {
        all: [
          { colour: "Black" },
          { any: [{ affiliation: "Sternritter" }, { trait: "Royal Guard" }] },
          { not: { colour: "Red" } },
        ],
      }),
    ).toBe(true);
    expect(matches(database.stern, { trait: "Sternritter" })).toBe(false);
    expect(matches(database.support, { affiliation: "Sternritter" })).toBe(
      false,
    );
  });
  it("rejects invalid costs and five-star direct costs", () => {
    expect(validateCard({ ...database.rookie, cost: 4 } as Card)).not.toEqual(
      [],
    );
    expect(
      validateCard({ ...database.reawakening, cost: 7 } as Card),
    ).not.toEqual([]);
    expect(validateCard({ ...database.equip, cost: 0 } as Card)).not.toEqual(
      [],
    );
  });
  it("rejects Neutral and standalone evolution definitions", () => {
    const evolved = {
      ...database["neutral-field-0"],
      evolution: { cost: 2, from: ["reiokyu"] },
    } as Card;
    expect(validateCard(evolved)).not.toEqual([]);
    expect(() =>
      defineDatabase([
        database.wahrwelt,
        { ...database.reiokyu, fieldKind: "standalone" } as Card,
      ]),
    ).toThrow();
  });
  it("rejects Counter Reiatsu, borrowing or extra costs in card data", () => {
    const effect = {
      id: "bad",
      kind: "counter",
      cost: { kind: "reiatsu", amount: 1 },
      operations: [],
    } as unknown as Effect;
    expect(
      validateCard(fixtureCharacter("bad", { main: [effect] })),
    ).not.toEqual([]);
    expect(
      validateCard(
        fixtureCharacter("bad", {
          main: [
            {
              ...effect,
              cost: { kind: "suspendSource", reiatsu: 1 },
            } as unknown as Effect,
          ],
        }),
      ),
    ).not.toEqual([]);
  });
});
describe("deck validation", () => {
  it("accepts 50 cards, four-copy limits and mixed factions", () =>
    expect(validateDeck(syntheticDeck, database)).toEqual([]));
  it("rejects wrong size, unknown definitions and more than four copies", () => {
    expect(validateDeck([], database)).not.toEqual([]);
    expect(validateDeck(Array(50).fill("unknown"), database)).not.toEqual([]);
    expect(validateDeck(Array(50).fill("rookie"), database)).not.toEqual([]);
  });
  it("supports explicit copy overrides without Neutral-specific limits", () =>
    expect(
      validateDeck(Array(50).fill("support"), database, { support: 50 }),
    ).toEqual([]));
});
