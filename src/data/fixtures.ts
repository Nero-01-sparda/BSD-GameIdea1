import { defineDatabase } from "../engine/cards";
import { applyAction, emptyGame } from "../engine/game";
import {
  FACTIONS,
  type Card,
  type CharacterCard,
  type Colour,
  type Effect,
  type FieldCard,
  type Filter,
  type GameState,
  type PlayerId,
} from "../engine/model";

const common = (
  id: string,
  name: string,
  colours: readonly Colour[],
  cost: number | null,
) => ({
  id,
  name,
  colours,
  factions: colours.map((c) => FACTIONS[c]),
  neutral: !colours.length,
  cost,
  main: [] as readonly Effect[],
  barrier: [] as readonly Effect[],
  artwork: "geometric-placeholder",
  number: id.toUpperCase(),
  set: "SYNTHETIC",
  rarity: "Fixture",
  rules: {
    fixture: true,
    note: "Synthetic development values. Not an approved production ability.",
  },
});
export function fixtureCharacter(
  id: string,
  patch: Partial<CharacterCard> = {},
): CharacterCard {
  return {
    ...common(id, "Training Soul", ["Yellow"], 1),
    type: "Character",
    identity: "Synthetic Soul",
    form: "Training",
    stars: 1,
    sp: 2000,
    attributes: [],
    affiliations: [],
    traits: [],
    inherited: [],
    capabilities: [],
    ...patch,
  };
}
const black: Filter = { colour: "Black" };
const royal: Filter = { all: [black, { affiliation: "Royal Guard" }] };
const stern: Filter = { all: [black, { affiliation: "Sternritter" }] };
const sp = (
  id: string,
  amount: number,
  filter?: Filter,
  scope: "allies" | "self" | "attached" = "allies",
): Effect => ({ id, kind: "sp", amount, scope, filter });
function field(
  id: string,
  name: string,
  colours: readonly Colour[],
  fieldKind: FieldCard["fieldKind"],
  patch: Partial<FieldCard> = {},
): FieldCard {
  return {
    ...common(id, name, colours, fieldKind === "advanced" ? 4 : 2),
    type: "Spell",
    subtype: "Field",
    fieldKind,
    inherited: [],
    canSuspend: false,
    ...patch,
  };
}
const cards: Card[] = [
  fixtureCharacter("rookie", {
    name: "Training Soul · Rookie",
    attributes: ["Spiritual"],
    affiliations: ["Shinigami"],
    inherited: [sp("training-inherit", 500, undefined, "self")],
  }),
  fixtureCharacter("champion", {
    name: "Training Soul · Champion",
    stars: 2,
    cost: 3,
    sp: 5000,
    evolution: { cost: 2, from: { stars: 1 } },
    inherited: [sp("champion-inherit", 500, undefined, "self")],
  }),
  fixtureCharacter("mega", {
    name: "Training Soul · Mega",
    stars: 3,
    cost: 5,
    sp: 8000,
    evolution: { cost: 3, from: { stars: 2 } },
  }),
  fixtureCharacter("ultimate", {
    name: "Training Soul · Ultimate",
    stars: 4,
    cost: 7,
    sp: 12000,
    evolution: { cost: 4, from: { stars: 3 } },
  }),
  fixtureCharacter("reawakening", {
    name: "Training Soul · Reawakening",
    stars: 5,
    cost: null,
    sp: 15000,
    evolution: { cost: 6, from: { stars: 4 } },
  }),
  fixtureCharacter("hollow", {
    ...common("hollow", "Red Training Hollow", ["Red"], 1),
    attributes: ["Hollow"],
    sp: 3000,
  }),
  fixtureCharacter("quincy", {
    ...common("quincy", "Blue Training Quincy", ["Blue"], 1),
    affiliations: ["Sternritter"],
  }),
  fixtureCharacter("fullbringer", {
    ...common("fullbringer", "Green Training Fullbringer", ["Green"], 1),
    affiliations: ["Fullbringer"],
  }),
  fixtureCharacter("royal", {
    ...common("royal", "Black Training Guard", ["Black"], 1),
    affiliations: ["Royal Guard"],
  }),
  fixtureCharacter("stern", {
    ...common("stern", "Black Training Sternritter", ["Black"], 1),
    affiliations: ["Sternritter"],
  }),
  fixtureCharacter("dual", {
    ...common("dual", "Blue / Black Training Form", ["Blue", "Black"], 7),
    stars: 4,
    sp: 12000,
    affiliations: ["Sternritter"],
    evolution: { cost: 4, from: { stars: 3 } },
  }),
  fixtureCharacter("blocker", {
    name: "Interception Fixture",
    sp: 3000,
    capabilities: ["block"],
  }),
  fixtureCharacter("immediate", {
    name: "Immediate Attack Fixture",
    capabilities: ["immediateAttack"],
  }),
  fixtureCharacter("counter", {
    name: "Suspension Counter Fixture",
    main: [
      {
        id: "suspend-counter",
        kind: "counter",
        cost: { kind: "suspendSource" },
        operations: [{ kind: "temporarySP", ref: "attacker", amount: -1000 }],
      },
    ],
  }),
  {
    ...common("support", "Formation Support Fixture", [], 1),
    type: "Support",
    canSuspend: true,
    main: [sp("formation", 500)],
  },
  {
    ...common("equip", "Training Blade Fixture", [], 1),
    type: "Spell",
    subtype: "Equip",
    attachment: { any: [{ colour: "Yellow" }, { colour: "Black" }] },
    canSuspend: true,
    main: [sp("blade", 1000, undefined, "attached")],
  },
  {
    ...common("technique", "Training Technique Fixture", [], 1),
    type: "Spell",
    subtype: "Technique",
    operations: [],
    main: [],
  },
  field("reiokyu", "Reiōkyū · Parameter Fixture", ["Black"], "base", {
    main: [sp("black-main", 1000, black), sp("royal-main", 500, royal)],
    inherited: [sp("black-inherited", 1000, black)],
  }),
  field("wahrwelt", "Wahrwelt · Parameter Fixture", ["Black"], "advanced", {
    evolution: { cost: 2, from: ["reiokyu"] },
    main: [sp("stern-main", 700, stern)],
  }),
  field("silbern", "Silbern · Fixture", ["Blue"], "base"),
  field("wandenreich", "Wandenreich · Fixture", ["Blue"], "advanced", {
    evolution: { cost: 2, from: ["silbern"] },
  }),
  ...["Valley of Screams", "Garganta", "Dangai", "Hell"].map((name, i) =>
    field(`neutral-field-${i}`, name, [], "standalone"),
  ),
  field("muken", "Muken · Fixture", ["Yellow"], "standalone"),
  field("schatten", "Schatten Bereich · Fixture", ["Blue"], "standalone"),
];
export const database = defineDatabase(cards);
export const fieldRegistry = {
  approved: [
    "Valley of Screams",
    "Garganta",
    "Dangai",
    "Hell",
    "Muken",
    "Schatten Bereich",
    "Silbern → Wandenreich",
    "Reiōkyū → Wahrwelt",
  ],
  provisional: [
    "Soul Society → Seireitei",
    "Hueco Mundo → Las Noches",
    "Xcution Headquarters → Undetermined",
  ],
} as const;
export const keywordRegistry = [
  "Blocker",
  "Rush",
  "Piercing",
  "Retaliation",
  "Jamming",
  "Reboot",
  "Blitz",
  "Raid",
  "Recovery",
  "Barrier attack modifiers",
  "De-evolve",
].map(
  (name) =>
    ({ name, design: "DEFERRED", implementation: "NOT IMPLEMENTED" }) as const,
);
export const syntheticDeck = Object.keys(database)
  .slice(0, 13)
  .flatMap((id, i) => Array(i < 12 ? 4 : 2).fill(id) as string[]);
export type ScenarioName = "combat" | "fields" | "blank";
export function scenario(name: ScenarioName = "combat"): GameState {
  let s = emptyGame(14);
  const act = (
    actor: PlayerId,
    command: Parameters<typeof applyAction>[2] & { type: "debug" },
  ) => {
    const r = applyAction(s, database, { ...command, actor });
    if (!r.ok) throw new Error(r.error.message);
    s = r.state;
  };
  const insert = (
    actor: PlayerId,
    definitionId: string,
    zone: "hand" | "character" | "deck" | "barrier" | "field",
  ) =>
    act(actor, {
      type: "debug",
      actor,
      command: { kind: "insert", definitionId, zone },
    });
  if (name !== "blank") {
    for (const actor of ["p1", "p2"] as const) {
      for (let i = 0; i < 5; i++) {
        insert(actor, "rookie", "deck");
        insert(actor, "rookie", "barrier");
      }
      act(actor, {
        type: "debug",
        actor,
        command: { kind: "resource", value: 10 },
      });
      act(actor, {
        type: "debug",
        actor,
        command: { kind: "turn", personalTurn: 3 },
      });
    }
    if (name === "combat") {
      insert("p1", "champion", "character");
      insert("p1", "rookie", "character");
      insert("p2", "hollow", "character");
      insert("p2", "blocker", "character");
      insert("p2", "counter", "character");
      for (const id of [
        "rookie",
        "champion",
        "equip",
        "support",
        "reiokyu",
        "wahrwelt",
      ])
        insert("p1", id, "hand");
      for (const id of ["rookie", "equip", "champion"])
        insert("p2", id, "hand");
      const target = s.players.p2.characters[0];
      act("p2", {
        type: "debug",
        actor: "p2",
        command: { kind: "suspension", id: target.id, value: true },
      });
    } else {
      insert("p1", "royal", "character");
      insert("p1", "stern", "character");
      insert("p1", "dual", "character");
      insert("p2", "hollow", "character");
      for (const id of ["reiokyu", "wahrwelt", "neutral-field-0", "equip"])
        insert("p1", id, "hand");
    }
    // Explicit fixture setup: both sides entered on the preceding global turn.
    s.turn = 5;
    for (const p of Object.values(s.players))
      for (const stack of p.characters) stack.enteredOnTurn = 4;
  }
  s.events.push({
    id: s.events.length + 1,
    type: "debug",
    message: `DEBUG loaded ${name} scenario; synthetic fixtures only`,
    data: {},
  });
  return s;
}
