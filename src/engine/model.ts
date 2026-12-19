export const FACTIONS = {
  Yellow: "Shinigami",
  Red: "Hollow / Arrancar",
  Blue: "Quincy",
  Green: "Fullbringer",
  Black: "Reio Legacy",
} as const;
export type Colour = keyof typeof FACTIONS;
export const ATTRIBUTES = [
  "Human",
  "Spiritual",
  "Shinigami",
  "Hollow",
  "Arrancar",
  "Quincy",
  "Fullbring",
  "Hybrid",
  "Artificial Soul",
  "Beast",
  "Primordial",
  "Divine",
] as const;
export const AFFILIATIONS = [
  "Shinigami",
  "Gotei 13",
  ...Array.from({ length: 13 }, (_, i) => `Squad ${i + 1}`),
  "Onmitsukidō",
  "Kidō Corps",
  "Royal Guard",
  "Visored",
  "Urahara Shop",
  "Substitute Shinigami",
  "Hollow",
  "Arrancar",
  "Espada",
  "Fracción",
  "Privaron Espada",
  "Quincy",
  "Sternritter",
  "Schutzstaffel",
  "Fullbringer",
  "Xcution",
  "Soul King",
  "Soul King Fragments",
] as const;
export const TRAITS = [
  "Captain",
  "Lieutenant",
  "Seated Officer",
  "Former Captain",
  "Menos",
  "Gillian",
  "Adjuchas",
  "Vasto Lorde",
  "Espada",
  "Former Espada",
  "Fracción",
  "Sternritter",
  "Grand Master",
  "Royal Guard",
  "Soul King Fragment",
  "Soul King Candidate",
] as const;
export const STAR_NAMES = [
  "Rookie",
  "Champion",
  "Mega",
  "Ultimate",
  "Reawakening",
] as const;
export type PlayerId = "p1" | "p2";
export type Filter =
  | { all: readonly Filter[] }
  | { any: readonly Filter[] }
  | { not: Filter }
  | { colour: Colour }
  | { attribute: string }
  | { affiliation: string }
  | { trait: string }
  | { identity: string }
  | { stars: number }
  | { definition: string };
export type Timing =
  | "attack"
  | "counterTiming"
  | "blockTiming"
  | "endAttack"
  | "evolution"
  | "deletion";
export type Ref =
  | "source"
  | "attacker"
  | "target"
  | "ownField"
  | "opposingField";
export type Operation =
  | {
      kind: "remove";
      ref: Ref;
      destination: "discard" | "hand";
      reason: "effect" | "movement";
    }
  | { kind: "suspend"; ref: Ref; value: boolean }
  | { kind: "devolve"; ref: Ref }
  | { kind: "evolve"; ref: Ref; definitionId: string }
  | { kind: "activate"; definitionId: string; target?: Ref }
  | { kind: "transfer"; equipDefinitionId: string; target: Ref }
  | { kind: "redirect"; target: Ref }
  | { kind: "temporarySP"; ref: Ref; amount: number }
  | { kind: "endTurn" };
export type Effect =
  | {
      id: string;
      kind: "sp";
      amount: number;
      scope: "self" | "allies" | "enemies" | "attached";
      filter?: Filter;
      requiresUnsuspended?: boolean;
    }
  | {
      id: string;
      kind: "trigger";
      timing: Timing;
      operations: readonly Operation[];
    }
  | {
      id: string;
      kind: "counter";
      cost: { kind: "suspendSource" | "none" };
      operations: readonly Operation[];
      filter?: Filter;
    };
interface CommonCard {
  readonly id: string;
  readonly name: string;
  readonly colours: readonly Colour[];
  readonly factions: readonly (typeof FACTIONS)[Colour][];
  readonly neutral: boolean;
  readonly cost: number | null;
  readonly main: readonly Effect[];
  readonly barrier: readonly Effect[];
  readonly artwork: string;
  readonly number: string;
  readonly set: string;
  readonly rarity: string;
  readonly rules: Readonly<{ fixture: boolean; note: string }>;
}
export interface CharacterCard extends CommonCard {
  readonly type: "Character";
  readonly identity: string;
  readonly form: string;
  readonly stars: 1 | 2 | 3 | 4 | 5;
  readonly sp: number;
  readonly attributes: readonly string[];
  readonly affiliations: readonly string[];
  readonly traits: readonly string[];
  readonly evolution?: Readonly<{ cost: number; from: Filter }>;
  readonly inherited: readonly Effect[];
  readonly capabilities: readonly (
    | "immediateAttack"
    | "block"
    | "cannotSuspend"
  )[];
}
export interface SupportCard extends CommonCard {
  readonly type: "Support";
  readonly canSuspend: boolean;
}
export interface TechniqueCard extends CommonCard {
  readonly type: "Spell";
  readonly subtype: "Technique";
  readonly operations: readonly Operation[];
}
export interface EquipCard extends CommonCard {
  readonly type: "Spell";
  readonly subtype: "Equip";
  readonly attachment: Filter;
  readonly canSuspend: boolean;
}
export interface FieldCard extends CommonCard {
  readonly type: "Spell";
  readonly subtype: "Field";
  readonly fieldKind: "standalone" | "base" | "advanced";
  readonly evolution?: Readonly<{ cost: 2; from: readonly string[] }>;
  readonly inherited: readonly Effect[];
  readonly canSuspend: boolean;
}
export type Card =
  | CharacterCard
  | SupportCard
  | TechniqueCard
  | EquipCard
  | FieldCard;
export type Database = Readonly<Record<string, Card>>;
export interface Instance {
  id: string;
  definitionId: string;
  owner: PlayerId;
  suspended: boolean;
  attachedTo?: string;
}
export interface Stack {
  id: string;
  controller: PlayerId;
  cards: string[];
  suspended: boolean;
  enteredOnTurn: number;
}
export interface Player {
  id: PlayerId;
  personalTurn: number;
  reiatsu: number;
  deck: string[];
  hand: string[];
  barrier: string[];
  discard: string[];
  characters: Stack[];
  supports: string[];
  field: Stack | null;
  resolution: string[];
}
export type Target =
  | { kind: "player"; player: PlayerId }
  | { kind: "character"; stackId: string };
export type Stage =
  | "ATTACK_DECLARATION"
  | "ATTACK_TRIGGER_TIMING"
  | "COUNTER_TIMING"
  | "BLOCK_TIMING"
  | "ATTACK_SUCCESS_CHECK"
  | "CHARACTER_BATTLE"
  | "SOUL_BARRIER_HANDOFF"
  | "END_OF_ATTACK_TIMING"
  | "ATTACK_COMPLETION";
export interface Attack {
  id: string;
  attacker: string;
  controller: PlayerId;
  originalTarget: Target;
  target: Target;
  stage: Stage;
  blocked: boolean;
  counterUsed: boolean;
  success: boolean | null;
  history: Stage[];
}
export interface GameEvent {
  id: number;
  type: string;
  message: string;
  data: Record<string, string | number | boolean>;
}
export interface GameState {
  version: "Alpha v0.01.1";
  revision: 14;
  mode: "sandbox" | "standard";
  rng: number;
  nextId: number;
  turn: number;
  active: PlayerId;
  first: PlayerId;
  players: Record<PlayerId, Player>;
  instances: Record<string, Instance>;
  attack: Attack | null;
  lastAttack: Attack | null;
  temporary: {
    source: string;
    target: string;
    amount: number;
    attackId: string | null;
  }[];
  events: GameEvent[];
}
export type DebugCommand =
  | {
      kind: "insert";
      definitionId: string;
      zone: "hand" | "deck" | "barrier" | "character" | "support" | "field";
      target?: string;
    }
  | { kind: "resource"; value: number }
  | { kind: "turn"; personalTurn: number; active?: PlayerId }
  | { kind: "suspension"; id: string; value: boolean }
  | { kind: "remove"; id: string; destination?: "hand" | "discard" }
  | { kind: "devolve"; stackId: string }
  | { kind: "modifier"; stackId: string; amount: number }
  | { kind: "finishHandoff" };
export type Action =
  | { type: "play"; actor: PlayerId; instanceId: string; target?: string }
  | { type: "evolve"; actor: PlayerId; instanceId: string; stackId: string }
  | { type: "attack"; actor: PlayerId; stackId: string; target: Target }
  | { type: "counter"; actor: PlayerId; sourceId: string; effectId: string }
  | { type: "block"; actor: PlayerId; stackId: string }
  | { type: "pass"; actor: PlayerId }
  | { type: "endTurn"; actor: PlayerId }
  | { type: "debug"; actor: PlayerId; command: DebugCommand };
export interface ValidationError {
  code: string;
  message: string;
}
export type Result =
  | { ok: true; state: GameState }
  | { ok: false; state: GameState; error: ValidationError };
