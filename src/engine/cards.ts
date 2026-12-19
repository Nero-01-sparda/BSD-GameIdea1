import {
  AFFILIATIONS,
  ATTRIBUTES,
  FACTIONS,
  TRAITS,
  type Card,
  type CharacterCard,
  type Database,
  type Effect,
  type Filter,
} from "./model";

export function matches(card: Card, filter?: Filter): boolean {
  if (!filter) return true;
  if ("all" in filter) return filter.all.every((f) => matches(card, f));
  if ("any" in filter) return filter.any.some((f) => matches(card, f));
  if ("not" in filter) return !matches(card, filter.not);
  if ("colour" in filter) return card.colours.includes(filter.colour);
  if ("definition" in filter) return card.id === filter.definition;
  if (card.type !== "Character") return false;
  if ("attribute" in filter) return card.attributes.includes(filter.attribute);
  if ("affiliation" in filter)
    return card.affiliations.includes(filter.affiliation);
  if ("trait" in filter) return card.traits.includes(filter.trait);
  if ("identity" in filter) return card.identity === filter.identity;
  return card.stars === filter.stars;
}
const unique = (xs: readonly unknown[]) => new Set(xs).size === xs.length;
const integer = (x: unknown) =>
  typeof x === "number" && Number.isSafeInteger(x) && x >= 0;
export function validateCard(card: Card): string[] {
  const errors: string[] = [];
  const check = (ok: boolean, message: string) => {
    if (!ok) errors.push(message);
  };
  check(Boolean(card.id && card.name), "Identity required");
  check(
    ["Character", "Support", "Spell"].includes(card.type),
    "Unknown primary type",
  );
  check(
    unique(card.colours) &&
      card.colours.length <= 2 &&
      card.colours.every((c) => c in FACTIONS),
    "Invalid or duplicate colours",
  );
  check(
    card.neutral
      ? card.colours.length === 0 && card.factions.length === 0
      : card.colours.length > 0,
    "Neutral cannot mix with faction colours",
  );
  check(
    unique(card.factions) &&
      card.factions.length === card.colours.length &&
      card.colours.every((c) => card.factions.includes(FACTIONS[c])),
    "Factions must match colours",
  );
  check(
    card.cost === null
      ? card.type === "Character" && card.stars === 5
      : integer(card.cost),
    "Invalid cost",
  );
  if (card.type === "Character") {
    check(!card.neutral, "Neutral Characters prohibited");
    check(
      Number.isInteger(card.stars) && card.stars >= 1 && card.stars <= 5,
      "Invalid stars",
    );
    check(
      card.colours.length < 2 || card.stars >= 4,
      "Dual colours require four or five stars",
    );
    const ranges = [
      [1, 1],
      [3, 4],
      [5, 6],
      [7, 8],
    ];
    if (card.stars === 5)
      check(card.cost === null, "Five-star direct play prohibited");
    else {
      const range = ranges[card.stars - 1];
      check(
        Boolean(range) &&
          card.cost !== null &&
          card.cost >= range[0] &&
          card.cost <= range[1],
        "Character play cost outside approved range",
      );
    }
    check(integer(card.sp), "Invalid printed SP");
    for (const [key, registry] of [
      ["attributes", ATTRIBUTES],
      ["affiliations", AFFILIATIONS],
      ["traits", TRAITS],
    ] as const) {
      const values = card[key];
      check(
        unique(values) &&
          values.every((v) => (registry as readonly string[]).includes(v)),
        `Invalid ${key}`,
      );
    }
    if (card.attributes.includes("Human"))
      check(
        [
          "Ichigo Kurosaki",
          "Yasutora Sado",
          "Orihime Inoue",
          "Uryū Ishida",
        ].includes(card.identity) || card.affiliations.includes("Fullbringer"),
        "Ineligible Human identity",
      );
    check(
      ![
        "Tatsuki",
        "Tatsuki Arisawa",
        "Keigo",
        "Keigo Asano",
        "Mizuiro",
        "Mizuiro Kojima",
      ].includes(card.identity),
      "Ordinary Human identity prohibited",
    );
    if (card.evolution) {
      const range = [
        [0, 0],
        [2, 3],
        [3, 4],
        [4, 5],
        [6, 7],
      ][card.stars - 1];
      check(
        card.stars !== 1 &&
          integer(card.evolution.cost) &&
          Boolean(range) &&
          card.evolution.cost >= range[0] &&
          card.evolution.cost <= range[1],
        "Invalid evolution cost",
      );
    }
  } else {
    check(card.colours.length <= 1, "Only Characters may be dual-colour");
    for (const key of [
      "attributes",
      "affiliations",
      "traits",
      "stars",
      "sp",
      "capabilities",
    ])
      check(!(key in card), `Non-Character cannot possess ${key}`);
    if (card.type === "Spell") {
      check(
        ["Technique", "Equip", "Field"].includes(card.subtype),
        "Invalid Spell subtype",
      );
      if (card.subtype === "Equip")
        check(
          card.cost !== null && card.cost >= 1 && card.cost <= 4,
          "Equip cost must be 1–4",
        );
      if (card.subtype === "Field") {
        check(
          ["standalone", "base", "advanced"].includes(card.fieldKind),
          "Invalid Field kind",
        );
        check(
          card.cost === (card.fieldKind === "advanced" ? 4 : 2),
          "Invalid Field activation cost (standalone default 2)",
        );
        check(
          !card.neutral || card.fieldKind === "standalone",
          "Neutral Fields cannot evolve",
        );
        check(
          !card.evolution ||
            (!card.neutral &&
              card.fieldKind === "advanced" &&
              card.evolution.cost === 2 &&
              card.evolution.from.length > 0),
          "Invalid Field evolution",
        );
      }
    }
  }
  const effects = [
    ...card.main,
    ...card.barrier,
    ...("inherited" in card ? card.inherited : []),
  ];
  check(
    unique(effects.map((e) => e.id)),
    "Effect identifiers must be distinct within a definition",
  );
  for (const effect of effects) {
    if (effect.kind === "sp")
      check(Number.isSafeInteger(effect.amount), "Invalid SP modifier");
    if (effect.kind === "counter")
      check(
        ["none", "suspendSource"].includes(effect.cost.kind) &&
          Object.keys(effect.cost).every((k) => k === "kind"),
        "Counter Reiatsu and extra costs prohibited",
      );
  }
  return errors;
}
function deepFreeze<T>(value: T): T {
  if (value && typeof value === "object") {
    Object.freeze(value);
    Object.values(value).forEach(deepFreeze);
  }
  return value;
}
export function defineDatabase(cards: readonly Card[]): Database {
  if (!unique(cards.map((c) => c.id)))
    throw new Error("Duplicate card definition ID");
  for (const card of cards) {
    const errors = validateCard(card);
    if (errors.length) throw new Error(`${card.id}: ${errors.join("; ")}`);
  }
  const db = Object.fromEntries(cards.map((c) => [c.id, structuredClone(c)]));
  for (const card of cards)
    if (card.type === "Spell" && card.subtype === "Field" && card.evolution) {
      for (const sourceId of card.evolution.from) {
        const source = db[sourceId];
        if (
          !source ||
          source.type !== "Spell" ||
          source.subtype !== "Field" ||
          source.fieldKind !== "base" ||
          source.neutral ||
          !source.colours.some((c) => card.colours.includes(c))
        )
          throw new Error("Invalid Field evolution source");
      }
    }
  return deepFreeze(db);
}
export function validateDeck(
  ids: readonly string[],
  db: Database,
  copyLimits: Readonly<Record<string, number>> = {},
): string[] {
  const errors: string[] = [];
  if (ids.length !== 50)
    errors.push("A standard deck must contain exactly 50 cards");
  const counts: Record<string, number> = {};
  for (const id of ids) {
    if (!db[id]) errors.push(`Unknown definition: ${id}`);
    counts[id] = (counts[id] || 0) + 1;
  }
  for (const [id, count] of Object.entries(counts))
    if (count > (copyLimits[id] ?? 4))
      errors.push(`Copy limit exceeded: ${id}`);
  return errors;
}
export const characterEffects = (card: CharacterCard): readonly Effect[] =>
  card.main;
