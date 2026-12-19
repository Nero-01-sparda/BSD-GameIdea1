import { matches, validateDeck } from "./cards";
import type {
  Action,
  Card,
  CharacterCard,
  Database,
  DebugCommand,
  Effect,
  GameState,
  Instance,
  Operation,
  Player,
  PlayerId,
  Ref,
  Result,
  Stack,
  Stage,
  Target,
  Timing,
} from "./model";

class RuleError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
function requireRule(ok: unknown, code: string, message: string): asserts ok {
  if (!ok) throw new RuleError(code, message);
}
export const opponent = (p: PlayerId): PlayerId => (p === "p1" ? "p2" : "p1");
const players = (s: GameState) => [s.players.p1, s.players.p2];
const uid = (s: GameState, kind: string) => `${kind}-${s.nextId++}`;
function emit(
  s: GameState,
  type: string,
  message: string,
  data: Record<string, string | number | boolean> = {},
) {
  s.events.push({ id: s.events.length + 1, type, message, data });
}
export function reiatsuForTurn(
  personalTurn: number,
  previousUnused: number,
  second: boolean,
): number {
  requireRule(
    Number.isSafeInteger(personalTurn) &&
      personalTurn > 0 &&
      Number.isSafeInteger(previousUnused) &&
      previousUnused >= 0,
    "RESOURCE",
    "Invalid resource inputs",
  );
  return Math.min(
    Math.min(personalTurn, 10) +
      Math.min(previousUnused, 1) +
      (second && personalTurn === 1 ? 1 : 0),
    10,
  );
}
export function seededShuffle<T>(
  items: readonly T[],
  seed: number,
): { items: T[]; seed: number } {
  const copy = [...items];
  let rng = seed >>> 0 || 1;
  for (let i = copy.length - 1; i > 0; i--) {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    rng >>>= 0;
    const j = Math.floor((rng / 4294967296) * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return { items: copy, seed: rng };
}
export function emptyGame(
  seed = 14,
  mode: GameState["mode"] = "sandbox",
): GameState {
  const player = (id: PlayerId): Player => ({
    id,
    personalTurn: id === "p1" ? 1 : 0,
    reiatsu: id === "p1" ? 1 : 0,
    deck: [],
    hand: [],
    barrier: [],
    discard: [],
    characters: [],
    supports: [],
    field: null,
    resolution: [],
  });
  return {
    version: "Alpha v0.01.1",
    revision: 14,
    mode,
    rng: seed >>> 0,
    nextId: 1,
    turn: 1,
    active: "p1",
    first: "p1",
    players: { p1: player("p1"), p2: player("p2") },
    instances: {},
    attack: null,
    lastAttack: null,
    temporary: [],
    events: [],
  };
}
export function createGame(
  db: Database,
  decks: Record<PlayerId, readonly string[]>,
  seed = 14,
): GameState {
  for (const id of ["p1", "p2"] as const)
    requireRule(
      validateDeck(decks[id], db).length === 0,
      "DECK",
      validateDeck(decks[id], db).join("; "),
    );
  const s = emptyGame(seed, "standard");
  for (const p of players(s)) {
    const result = seededShuffle(decks[p.id], s.rng);
    s.rng = result.seed;
    p.deck = result.items.map((def) => instantiate(s, db, p.id, def));
    p.barrier = p.deck.splice(0, 5);
    p.hand = p.deck.splice(0, 5);
  }
  emit(
    s,
    "setup",
    "Seeded setup: five face-down Barriers and five-card hands. Mulligan procedure deferred.",
  );
  return s;
}
function instantiate(
  s: GameState,
  db: Database,
  owner: PlayerId,
  definitionId: string,
): string {
  requireRule(db[definitionId], "CARD", "Unknown card definition");
  const id = uid(s, "card");
  s.instances[id] = { id, definitionId, owner, suspended: false };
  return id;
}
export function definition(s: GameState, db: Database, id: string): Card {
  const instance = s.instances[id];
  requireRule(
    instance && db[instance.definitionId],
    "CARD",
    "Card instance not found",
  );
  return db[instance.definitionId];
}
export function findStack(s: GameState, id: string): Stack | undefined {
  return players(s)
    .flatMap((p) => [...p.characters, ...(p.field ? [p.field] : [])])
    .find((x) => x.id === id);
}
export function top(s: GameState, db: Database, stack: Stack): Card {
  return definition(s, db, stack.cards[stack.cards.length - 1]);
}
function character(
  s: GameState,
  db: Database,
  id: string,
): { stack: Stack; card: CharacterCard } {
  const stack = findStack(s, id);
  requireRule(stack, "STACK", "Character stack not found");
  const card = top(s, db, stack);
  requireRule(
    card.type === "Character",
    "TARGET",
    "Target must be a Character",
  );
  return { stack, card };
}
function spend(p: Player, amount: number) {
  requireRule(
    Number.isSafeInteger(amount) && amount >= 0 && p.reiatsu >= amount,
    "REIATSU",
    "Insufficient Reiatsu",
  );
  p.reiatsu -= amount;
}
function draw(s: GameState, p: Player) {
  const id = p.deck.shift();
  if (id) p.hand.push(id);
  emit(
    s,
    "draw",
    id
      ? `${p.id} drew one card`
      : `${p.id}: draw unavailable; deck-out victory timing deferred`,
    { count: id ? 1 : 0 },
  );
}
function newStack(s: GameState, controller: PlayerId, id: string): Stack {
  return {
    id: uid(s, "stack"),
    controller,
    cards: [id],
    suspended: false,
    enteredOnTurn: s.turn,
  };
}

interface Source {
  id: string;
  controller: PlayerId;
  effects: readonly Effect[];
  stack?: string;
  attached?: string;
  suspended: boolean;
  canSuspend: boolean;
}
function sources(s: GameState, db: Database): Source[] {
  const out: Source[] = [];
  for (const p of players(s)) {
    for (const stack of [...p.characters, ...(p.field ? [p.field] : [])]) {
      stack.cards.forEach((id, i) => {
        const card = definition(s, db, id);
        const isTop = i === stack.cards.length - 1;
        out.push({
          id,
          controller: p.id,
          effects: isTop
            ? card.main
            : "inherited" in card
              ? card.inherited
              : [],
          stack: stack.id,
          suspended: stack.suspended,
          canSuspend:
            card.type === "Character"
              ? !card.capabilities.includes("cannotSuspend")
              : "canSuspend" in card && card.canSuspend,
        });
      });
    }
    for (const id of p.supports) {
      const card = definition(s, db, id);
      const inst = s.instances[id];
      out.push({
        id,
        controller: p.id,
        effects: card.main,
        attached: inst.attachedTo,
        suspended: inst.suspended,
        canSuspend: "canSuspend" in card && card.canSuspend,
      });
    }
  }
  return out;
}
export function spBreakdown(
  s: GameState,
  db: Database,
  stackId: string,
): {
  printed: number;
  total: number;
  modifiers: { source: string; effect: string; amount: number }[];
} {
  const { stack, card } = character(s, db, stackId);
  const modifiers: { source: string; effect: string; amount: number }[] = [];
  for (const source of sources(s, db))
    for (const effect of source.effects) {
      if (
        effect.kind !== "sp" ||
        (effect.requiresUnsuspended && source.suspended) ||
        !matches(card, effect.filter)
      )
        continue;
      const applies =
        effect.scope === "self"
          ? source.stack === stackId
          : effect.scope === "attached"
            ? source.attached === stackId
            : effect.scope === "allies"
              ? source.controller === stack.controller
              : source.controller !== stack.controller;
      if (applies)
        modifiers.push({
          source: source.id,
          effect: effect.id,
          amount: effect.amount,
        });
    }
  for (const m of s.temporary)
    if (
      m.target === stackId &&
      (m.source === "debug" ||
        sources(s, db).some((x) => x.id === m.source) ||
        players(s).some((p) => p.resolution.includes(m.source)))
    )
      modifiers.push({
        source: m.source,
        effect: "temporary",
        amount: m.amount,
      });
  return {
    printed: card.sp,
    total: card.sp + modifiers.reduce((sum, m) => sum + m.amount, 0),
    modifiers,
  };
}
export const effectiveSP = (s: GameState, db: Database, stackId: string) =>
  spBreakdown(s, db, stackId).total;

function remove(
  s: GameState,
  db: Database,
  id: string,
  reason: "battle" | "effect" | "rules" | "movement" | "replacement",
  destination: "discard" | "hand" = "discard",
) {
  const stack = findStack(s, id);
  const triggerSources = sources(s, db).filter(
    (x) => stack?.cards.includes(x.id) || x.id === id,
  );
  if (stack) {
    const p = s.players[stack.controller];
    const isCharacter = p.characters.some((x) => x.id === id);
    if (isCharacter) p.characters = p.characters.filter((x) => x.id !== id);
    else p.field = null;
    // On non-deletion movement only the top card moves; sources and Equips go to discard.
    const topId = stack.cards[stack.cards.length - 1];
    for (const cid of stack.cards)
      s.players[s.instances[cid].owner][
        cid === topId ? destination : "discard"
      ].push(cid);
    for (const eid of [...p.supports])
      if (s.instances[eid].attachedTo === id) remove(s, db, eid, "movement");
    emit(
      s,
      reason === "movement" || reason === "replacement"
        ? "zoneMovement"
        : "deletion",
      `${id} removed (${reason}); complete stack and attachments released`,
      { stackId: id, reason },
    );
  } else {
    const p = players(s).find((p) => p.supports.includes(id));
    requireRule(p, "SOURCE", "Persistent card not found");
    p.supports = p.supports.filter((cid) => cid !== id);
    delete s.instances[id].attachedTo;
    s.players[s.instances[id].owner][destination].push(id);
    emit(
      s,
      reason === "movement" || reason === "replacement"
        ? "zoneMovement"
        : "deletion",
      `${id} removed (${reason})`,
      { instanceId: id, reason },
    );
  }
  if (reason === "battle" || reason === "effect" || reason === "rules")
    trigger(s, db, "deletion", triggerSources);
}
function stateChecks(s: GameState, db: Database) {
  // A simple state-based batch. Complex chain ordering remains deferred.
  for (let n = 0; n < 100; n++) {
    const dead = players(s)
      .flatMap((p) => p.characters)
      .filter((x) => effectiveSP(s, db, x.id) <= 0)
      .map((x) => x.id);
    if (!dead.length) return;
    for (const id of dead) if (findStack(s, id)) remove(s, db, id, "rules");
  }
  throw new RuleError(
    "DEFERRED_CHAIN",
    "State check requires unapproved complex chain handling",
  );
}
function evolveCharacter(
  s: GameState,
  db: Database,
  actor: PlayerId,
  instanceId: string,
  stackId: string,
  pay = true,
) {
  const p = s.players[actor];
  const { stack, card: previous } = character(s, db, stackId);
  const card = definition(s, db, instanceId);
  requireRule(
    p.hand.includes(instanceId) &&
      stack.controller === actor &&
      card.type === "Character",
    "EVOLUTION",
    "Use a Character in hand and an allied stack",
  );
  requireRule(
    card.evolution && matches(previous, card.evolution.from),
    "EVOLUTION",
    "Evolution requirements not satisfied",
  );
  if (pay) spend(p, card.evolution.cost);
  p.hand = p.hand.filter((id) => id !== instanceId);
  stack.cards.push(instanceId);
  draw(s, p);
  emit(s, "evolution", `${stackId} evolved into ${card.name}`, { stackId });
  trigger(
    s,
    db,
    "evolution",
    sources(s, db).filter((x) => x.stack === stackId),
  );
}
function devolve(s: GameState, db: Database, stackId: string) {
  const stack = findStack(s, stackId);
  requireRule(
    stack && stack.cards.length > 1,
    "DEVOLUTION",
    "No underlying evolution source",
  );
  const id = stack.cards.pop()!;
  s.players[s.instances[id].owner].discard.push(id);
  emit(s, "deEvolution", `${stackId} exposes its underlying card`, { stackId });
  // Suspension and stable identity persist; Field evolution while suspended is blocked separately.
  void db;
}
function play(
  s: GameState,
  db: Database,
  actor: PlayerId,
  instanceId: string,
  target?: string,
  pay = true,
) {
  const p = s.players[actor];
  requireRule(
    p.hand.includes(instanceId),
    "HAND",
    "Choose a card in your hand",
  );
  const card = definition(s, db, instanceId);
  requireRule(
    !target || (card.type === "Spell" && card.subtype === "Equip"),
    "TARGET",
    "Only Equip activation accepts an attachment target",
  );
  if (card.type === "Character") {
    requireRule(
      card.stars !== 5 && card.cost !== null,
      "FIVE_STAR",
      "Five-star Characters cannot be directly played",
    );
    requireRule(p.characters.length < 7, "CAPACITY", "Character Zone is full");
    if (pay) spend(p, card.cost);
    p.characters.push(newStack(s, actor, instanceId));
  } else if (card.type === "Support" || card.subtype === "Equip") {
    requireRule(
      p.supports.length < 5,
      "CAPACITY",
      "Support and Equip capacity is five combined",
    );
    if (card.type === "Spell" && card.subtype === "Equip") {
      const found = character(s, db, target || "");
      requireRule(
        found.stack.controller === actor &&
          matches(found.card, card.attachment),
        "ATTACHMENT",
        "Equip attachment requirements not satisfied",
      );
      s.instances[instanceId].attachedTo = found.stack.id;
    }
    if (pay) spend(p, card.cost!);
    p.supports.push(instanceId);
  } else if (card.subtype === "Field") {
    const old = p.field;
    const previous = old ? top(s, db, old) : null;
    const compatible = Boolean(
      old &&
      old.cards.length === 1 &&
      previous?.type === "Spell" &&
      previous.subtype === "Field" &&
      previous.fieldKind === "base" &&
      !previous.neutral &&
      !card.neutral &&
      card.evolution?.from.includes(previous.id),
    );
    if (compatible && old) {
      requireRule(
        !old.suspended,
        "DEFERRED_FIELD_SUSPENSION",
        "Field evolution suspension inheritance needs owner approval",
      );
      if (pay) spend(p, card.evolution!.cost);
      old.cards.push(instanceId);
      draw(s, p);
      emit(
        s,
        "fieldEvolution",
        `${card.name} evolved; inherited effects recalculated`,
        { stackId: old.id },
      );
    } else {
      if (pay) spend(p, card.cost!);
      if (old) remove(s, db, old.id, "replacement");
      p.field = newStack(s, actor, instanceId);
    }
  } else {
    if (pay) spend(p, card.cost!);
    p.resolution.push(instanceId);
    operations(
      s,
      db,
      {
        id: instanceId,
        controller: actor,
        effects: [],
        suspended: false,
        canSuspend: false,
      },
      card.operations,
    );
    p.resolution = p.resolution.filter((id) => id !== instanceId);
    p.discard.push(instanceId);
  }
  p.hand = p.hand.filter((id) => id !== instanceId);
  emit(s, "play", `${actor} played ${card.name}`, {
    instanceId,
    definitionId: card.id,
  });
}
function resolveRef(
  s: GameState,
  source: Source,
  ref: Ref,
): string | undefined {
  if (ref === "source") return source.stack || source.id;
  if (ref === "ownField") return s.players[source.controller].field?.id;
  if (ref === "opposingField")
    return s.players[opponent(source.controller)].field?.id;
  if (ref === "attacker") return s.attack?.attacker;
  return s.attack?.target.kind === "character"
    ? s.attack.target.stackId
    : undefined;
}
type OperationHandler = (
  s: GameState,
  db: Database,
  source: Source,
  op: Operation,
) => void;
const operationHandlers: Record<Operation["kind"], OperationHandler> = {
  remove(s, db, source, op) {
    if (op.kind !== "remove") return;
    const id = resolveRef(s, source, op.ref);
    if (id && (findStack(s, id) || sources(s, db).some((x) => x.id === id)))
      remove(s, db, id, op.reason, op.destination);
  },
  suspend(s, db, source, op) {
    if (op.kind !== "suspend") return;
    const id = resolveRef(s, source, op.ref);
    if (!id) return;
    const stack = findStack(s, id);
    const src = sources(s, db).find((x) => x.stack === id || x.id === id);
    if (!src) return;
    requireRule(
      !op.value || src.canSuspend,
      "SUSPENSION",
      "Card cannot suspend through this effect",
    );
    if (stack) stack.suspended = op.value;
    else s.instances[id].suspended = op.value;
  },
  devolve(s, db, source, op) {
    if (op.kind !== "devolve") return;
    const id = resolveRef(s, source, op.ref);
    if (id && findStack(s, id)) devolve(s, db, id);
  },
  evolve(s, db, source, op) {
    if (op.kind !== "evolve") return;
    const id = resolveRef(s, source, op.ref);
    const stack = id ? findStack(s, id) : undefined;
    if (!stack) return;
    const cid = s.players[stack.controller].hand.find(
      (i) => s.instances[i].definitionId === op.definitionId,
    );
    requireRule(
      cid,
      "HAND",
      "Effect evolution requires the specified card in hand",
    );
    evolveCharacter(s, db, stack.controller, cid, stack.id, false);
  },
  activate(s, db, source, op) {
    if (op.kind !== "activate") return;
    const id = s.players[source.controller].hand.find(
      (i) => s.instances[i].definitionId === op.definitionId,
    );
    requireRule(
      id,
      "HAND",
      "Effect activation requires the specified card in hand",
    );
    play(
      s,
      db,
      source.controller,
      id,
      op.target ? resolveRef(s, source, op.target) : undefined,
      false,
    );
  },
  transfer(s, db, source, op) {
    if (op.kind !== "transfer") return;
    const p = s.players[source.controller];
    const id = p.supports.find(
      (i) => s.instances[i].definitionId === op.equipDefinitionId,
    );
    requireRule(id, "EQUIP", "Equip to transfer not found");
    const equip = definition(s, db, id);
    const dest = character(s, db, resolveRef(s, source, op.target) || "");
    requireRule(
      equip.type === "Spell" &&
        equip.subtype === "Equip" &&
        dest.stack.controller === p.id &&
        matches(dest.card, equip.attachment),
      "ATTACHMENT",
      "Transfer requirements not met",
    );
    s.instances[id].attachedTo = dest.stack.id;
    emit(s, "equipTransfer", "Explicit effect transferred Equip", {
      instanceId: id,
      stackId: dest.stack.id,
    });
  },
  redirect(s, db, source, op) {
    if (op.kind !== "redirect" || !s.attack) return;
    const id = resolveRef(s, source, op.target);
    requireRule(
      findStack(s, s.attack.attacker),
      "ATTACKER_REMOVED",
      "An attack cannot be redirected after its attacker leaves",
    );
    const dest = character(s, db, id || "");
    requireRule(
      dest.stack.controller === opponent(s.attack.controller),
      "TARGET",
      "Redirection requires defending Character",
    );
    s.attack.target = { kind: "character", stackId: dest.stack.id };
    emit(s, "redirect", "Explicit effect redirected attack", {
      stackId: dest.stack.id,
    });
  },
  temporarySP(s, db, source, op) {
    if (op.kind !== "temporarySP") return;
    const id = resolveRef(s, source, op.ref);
    if (id && findStack(s, id))
      s.temporary.push({
        source: source.id,
        target: id,
        amount: op.amount,
        attackId: s.attack?.id || null,
      });
    void db;
  },
  endTurn() {
    throw new RuleError(
      "DEFERRED_TURN_END",
      "Forced turn-ending timing requires M04 and M06 approval",
    );
  },
};
function operations(
  s: GameState,
  db: Database,
  source: Source,
  ops: readonly Operation[],
) {
  for (const op of ops) operationHandlers[op.kind](s, db, source, op);
}
function trigger(
  s: GameState,
  db: Database,
  timing: Timing,
  pool = sources(s, db),
) {
  const applicable = pool.flatMap((source) =>
    source.effects
      .filter((e) => e.kind === "trigger" && e.timing === timing)
      .map((effect) => ({ source, effect })),
  );
  requireRule(
    applicable.length <= 1,
    "DEFERRED_TRIGGER_PRIORITY",
    "Multiple simultaneous triggers require M06 priority rules",
  );
  for (const { source, effect } of applicable)
    if (effect.kind === "trigger") {
      emit(s, "effect", `${timing} effect ${effect.id}`, { source: source.id });
      operations(s, db, source, effect.operations);
    }
}
function rawCounterChoices(
  s: GameState,
  db: Database,
): { source: Source; effect: Extract<Effect, { kind: "counter" }> }[] {
  const a = s.attack;
  if (!a || a.stage !== "COUNTER_TIMING" || a.counterUsed) return [];
  return sources(s, db)
    .filter((x) => x.controller === opponent(a.controller))
    .flatMap((source) =>
      source.effects.flatMap((effect) => {
        if (effect.kind !== "counter") return [];
        if (
          effect.cost.kind === "suspendSource" &&
          (source.suspended || !source.canSuspend)
        )
          return [];
        const attacker = findStack(s, a.attacker);
        if (
          effect.filter &&
          (!attacker || !matches(top(s, db, attacker), effect.filter))
        )
          return [];
        return [{ source, effect }];
      }),
    );
}
function counterChoices(s: GameState, db: Database) {
  // Test the whole response on a disposable draft. Counter execution uses the raw
  // candidates below, so this cannot recursively validate the same Counter.
  return rawCounterChoices(s, db).filter(
    ({ source, effect }) =>
      applyAction(s, db, {
        type: "counter",
        actor: source.controller,
        sourceId: source.id,
        effectId: effect.id,
      }).ok,
  );
}
export function blockers(s: GameState, db: Database): Stack[] {
  const a = s.attack;
  if (
    !a ||
    a.stage !== "BLOCK_TIMING" ||
    a.blocked ||
    !findStack(s, a.attacker)
  )
    return [];
  return s.players[opponent(a.controller)].characters.filter((stack) => {
    const card = top(s, db, stack);
    return (
      card.type === "Character" &&
      card.capabilities.includes("block") &&
      !card.capabilities.includes("cannotSuspend") &&
      !stack.suspended &&
      !(a.target.kind === "character" && a.target.stackId === stack.id)
    );
  });
}
function stage(s: GameState, next: Stage, db: Database) {
  const a = s.attack!;
  a.stage = next;
  a.history.push(next);
  emit(s, "attackStage", next, { attackId: a.id });
  if (next === "COUNTER_TIMING" || next === "BLOCK_TIMING") {
    trigger(s, db, next === "COUNTER_TIMING" ? "counterTiming" : "blockTiming");
    stateChecks(s, db);
  }
}
function complete(s: GameState, db: Database) {
  stage(s, "END_OF_ATTACK_TIMING", db);
  trigger(s, db, "endAttack");
  stateChecks(s, db);
  stage(s, "ATTACK_COMPLETION", db);
  const a = s.attack!;
  s.temporary = s.temporary.filter((m) => m.attackId !== a.id);
  s.lastAttack = structuredClone(a);
  s.attack = null;
  emit(s, "attackComplete", "Attack completed");
  stateChecks(s, db);
}
function progressAttack(s: GameState, db: Database) {
  const a = s.attack;
  if (!a) return;
  if (a.stage === "ATTACK_DECLARATION") {
    stage(s, "ATTACK_TRIGGER_TIMING", db);
    trigger(s, db, "attack");
    stateChecks(s, db);
    stage(s, "COUNTER_TIMING", db);
  }
  if (a.stage === "COUNTER_TIMING") {
    if (counterChoices(s, db).length) return;
    stage(s, "BLOCK_TIMING", db);
  }
  if (a.stage === "BLOCK_TIMING") {
    if (blockers(s, db).length) return;
    stage(s, "ATTACK_SUCCESS_CHECK", db);
  }
  if (a.stage === "ATTACK_SUCCESS_CHECK") {
    const attacker = findStack(s, a.attacker);
    const defender =
      a.target.kind === "character" ? findStack(s, a.target.stackId) : null;
    if (!attacker || (a.target.kind === "character" && !defender)) {
      a.success = false;
      emit(
        s,
        "attackFailed",
        "Attacker or Character target left the battlefield",
      );
      complete(s, db);
      return;
    }
    if (a.target.kind === "player") {
      stage(s, "SOUL_BARRIER_HANDOFF", db);
      emit(
        s,
        "deferred",
        "Soul Barrier handoff: no check, card movement or victory resolved",
      );
      return;
    }
    a.success = true;
    stage(s, "CHARACTER_BATTLE", db);
    const attackSP = effectiveSP(s, db, a.attacker);
    const defenseSP = effectiveSP(s, db, defender!.id);
    emit(s, "battle", `${attackSP} SP vs ${defenseSP} SP`, {
      attackSP,
      defenseSP,
    });
    // Compute both results before applying either deletion. Complex simultaneous triggers are deferred.
    const deleted = [
      ...(attackSP <= defenseSP ? [a.attacker] : []),
      ...(defenseSP <= attackSP ? [defender!.id] : []),
    ];
    if (deleted.length === 2) {
      const triggered = sources(s, db)
        .filter((src) => deleted.includes(src.stack || ""))
        .flatMap((src) =>
          src.effects.filter(
            (e) => e.kind === "trigger" && e.timing === "deletion",
          ),
        );
      requireRule(
        triggered.length === 0,
        "DEFERRED_TRIGGER_PRIORITY",
        "Simultaneous deletion effects require M06 priority rules",
      );
    }
    for (const id of deleted) if (findStack(s, id)) remove(s, db, id, "battle");
    complete(s, db);
  }
}
function validateAttack(
  s: GameState,
  db: Database,
  actor: PlayerId,
  stackId: string,
  target: Target,
) {
  const { stack, card } = character(s, db, stackId);
  requireRule(
    stack.controller === actor &&
      !stack.suspended &&
      !card.capabilities.includes("cannotSuspend"),
    "ATTACKER",
    "Attacker must be an eligible unsuspended allied Character",
  );
  requireRule(
    stack.enteredOnTurn < s.turn ||
      card.capabilities.includes("immediateAttack"),
    "NEW_CHARACTER",
    "Newly played Characters cannot normally attack this turn",
  );
  if (target.kind === "player")
    requireRule(
      target.player === opponent(actor),
      "TARGET",
      "Attack the opposing player",
    );
  else {
    const defender = character(s, db, target.stackId);
    requireRule(
      defender.stack.controller === opponent(actor) && defender.stack.suspended,
      "TARGET",
      "Standard Character targets must be opposing and suspended",
    );
  }
}
function endTurn(s: GameState, db: Database) {
  s.active = opponent(s.active);
  s.turn++;
  const p = s.players[s.active];
  p.personalTurn++;
  p.reiatsu = reiatsuForTurn(p.personalTurn, p.reiatsu, p.id !== s.first);
  for (const stack of [...p.characters, ...(p.field ? [p.field] : [])])
    stack.suspended = false;
  for (const id of p.supports) s.instances[id].suspended = false;
  draw(s, p);
  emit(
    s,
    "turn",
    `${p.id}: personal turn ${p.personalTurn}, ${p.reiatsu} Reiatsu. Baseline sequencing is provisional.`,
  );
  void db;
}
function debug(s: GameState, db: Database, actor: PlayerId, cmd: DebugCommand) {
  requireRule(
    s.mode === "sandbox",
    "DEBUG_DISABLED",
    "Debug overrides are available only in sandbox mode",
  );
  const p = s.players[actor];
  emit(s, "debug", `DEBUG ${actor}: ${cmd.kind}`);
  switch (cmd.kind) {
    case "resource":
      requireRule(
        Number.isInteger(cmd.value) && cmd.value >= 0 && cmd.value <= 10,
        "RESOURCE",
        "Debug Reiatsu must be 0–10",
      );
      p.reiatsu = cmd.value;
      break;
    case "turn":
      requireRule(
        Number.isInteger(cmd.personalTurn) && cmd.personalTurn > 0,
        "TURN",
        "Personal turn must be positive",
      );
      p.personalTurn = cmd.personalTurn;
      if (cmd.active) s.active = cmd.active;
      break;
    case "suspension": {
      const stack = findStack(s, cmd.id);
      const src = sources(s, db).find((x) => x.id === cmd.id);
      requireRule(stack || src, "SOURCE", "Persistent card not found");
      if (stack) stack.suspended = cmd.value;
      else s.instances[cmd.id].suspended = cmd.value;
      break;
    }
    case "remove":
      remove(s, db, cmd.id, "movement", cmd.destination || "discard");
      break;
    case "devolve":
      devolve(s, db, cmd.stackId);
      break;
    case "modifier":
      requireRule(
        Number.isSafeInteger(cmd.amount),
        "SP",
        "Modifier must be an integer",
      );
      character(s, db, cmd.stackId);
      s.temporary.push({
        source: "debug",
        target: cmd.stackId,
        amount: cmd.amount,
        attackId: s.attack?.id || null,
      });
      break;
    case "finishHandoff":
      requireRule(
        s.attack?.stage === "SOUL_BARRIER_HANDOFF",
        "HANDOFF",
        "No deferred handoff pending",
      );
      emit(s, "deferred", "DEBUG handoff dismissed without Barrier resolution");
      complete(s, db);
      break;
    case "insert": {
      const card = db[cmd.definitionId];
      requireRule(card, "CARD", "Unknown fixture");
      const id = instantiate(s, db, actor, card.id);
      if (cmd.zone === "hand" || cmd.zone === "deck" || cmd.zone === "barrier")
        p[cmd.zone].push(id);
      else if (cmd.zone === "character") {
        requireRule(
          card.type === "Character",
          "ZONE",
          "Only Characters enter Character Zone",
        );
        p.characters.push(newStack(s, actor, id));
      } else if (cmd.zone === "field") {
        requireRule(
          card.type === "Spell" && card.subtype === "Field",
          "ZONE",
          "Field required",
        );
        if (p.field) remove(s, db, p.field.id, "replacement");
        p.field = newStack(s, actor, id);
      } else {
        requireRule(
          card.type === "Support" ||
            (card.type === "Spell" && card.subtype === "Equip"),
          "ZONE",
          "Support or Equip required",
        );
        if (card.type === "Spell") {
          const dest = character(s, db, cmd.target || "");
          requireRule(
            dest.stack.controller === actor,
            "TARGET",
            "Debug Equip needs allied Character",
          );
          s.instances[id].attachedTo = dest.stack.id;
        }
        p.supports.push(id);
      }
      break;
    }
  }
}
function execute(s: GameState, db: Database, action: Action) {
  requireRule(
    action.actor === "p1" || action.actor === "p2",
    "ACTOR",
    "Unknown player",
  );
  if (action.type === "debug") {
    debug(s, db, action.actor, action.command);
    stateChecks(s, db);
    if (s.attack && s.attack.stage !== "SOUL_BARRIER_HANDOFF")
      progressAttack(s, db);
    return;
  }
  if (
    action.type === "counter" ||
    action.type === "block" ||
    action.type === "pass"
  ) {
    const a = s.attack;
    requireRule(
      a && action.actor === opponent(a.controller),
      "RESPONSE",
      "Only defending player may respond to an active attack",
    );
    if (action.type === "counter") {
      const choice = rawCounterChoices(s, db).find(
        (x) =>
          x.source.id === action.sourceId && x.effect.id === action.effectId,
      );
      requireRule(choice, "COUNTER", "Counter is not currently applicable");
      if (choice.effect.cost.kind === "suspendSource") {
        const stack = choice.source.stack
          ? findStack(s, choice.source.stack)
          : undefined;
        if (stack) stack.suspended = true;
        else s.instances[choice.source.id].suspended = true;
      }
      a.counterUsed = true;
      operations(s, db, choice.source, choice.effect.operations);
      emit(s, "counter", "Counter resolved without Reiatsu cost", {
        source: choice.source.id,
      });
      stateChecks(s, db);
      stage(s, "BLOCK_TIMING", db);
    } else if (action.type === "block") {
      const blocker = blockers(s, db).find((x) => x.id === action.stackId);
      requireRule(blocker, "BLOCK", "Blocker is not currently eligible");
      blocker.suspended = true;
      a.blocked = true;
      a.target = { kind: "character", stackId: blocker.id };
      emit(s, "block", "Block redirected attack without Reiatsu cost", {
        stackId: blocker.id,
      });
      stage(s, "ATTACK_SUCCESS_CHECK", db);
    } else {
      requireRule(
        a.stage === "COUNTER_TIMING" || a.stage === "BLOCK_TIMING",
        "RESPONSE",
        "No optional response to pass",
      );
      stage(
        s,
        a.stage === "COUNTER_TIMING" ? "BLOCK_TIMING" : "ATTACK_SUCCESS_CHECK",
        db,
      );
    }
    progressAttack(s, db);
    return;
  }
  requireRule(
    action.actor === s.active,
    "ACTIVE_PLAYER",
    "Only the active player can take main actions",
  );
  requireRule(
    !s.attack,
    "ATTACK_ACTIVE",
    "Finish the current attack before taking main actions",
  );
  switch (action.type) {
    case "play":
      play(s, db, action.actor, action.instanceId, action.target);
      break;
    case "evolve":
      evolveCharacter(s, db, action.actor, action.instanceId, action.stackId);
      break;
    case "endTurn":
      endTurn(s, db);
      break;
    case "attack": {
      validateAttack(s, db, action.actor, action.stackId, action.target);
      const stack = findStack(s, action.stackId)!;
      stack.suspended = true;
      s.attack = {
        id: uid(s, "attack"),
        attacker: stack.id,
        controller: action.actor,
        originalTarget: structuredClone(action.target),
        target: structuredClone(action.target),
        stage: "ATTACK_DECLARATION",
        blocked: false,
        counterUsed: false,
        success: null,
        history: ["ATTACK_DECLARATION"],
      };
      emit(s, "attackDeclared", `${stack.id} declared an attack`, {
        stackId: stack.id,
      });
      progressAttack(s, db);
      break;
    }
  }
  stateChecks(s, db);
}
export function applyAction(
  state: GameState,
  db: Database,
  action: Action,
): Result {
  const draft = structuredClone(state);
  try {
    execute(draft, db, action);
    return { ok: true, state: draft };
  } catch (error) {
    if (error instanceof RuleError)
      return {
        ok: false,
        state,
        error: { code: error.code, message: error.message },
      };
    throw error;
  }
}
export function validateAction(state: GameState, db: Database, action: Action) {
  const result = applyAction(state, db, action);
  return result.ok ? null : result.error;
}
export function legalActions(
  s: GameState,
  db: Database,
  actor: PlayerId,
): Action[] {
  const candidates: Action[] = [];
  if (s.attack) {
    if (actor !== opponent(s.attack.controller)) return [];
    candidates.push(
      ...counterChoices(s, db).map(({ source, effect }) => ({
        type: "counter" as const,
        actor,
        sourceId: source.id,
        effectId: effect.id,
      })),
      ...blockers(s, db).map((stack) => ({
        type: "block" as const,
        actor,
        stackId: stack.id,
      })),
      { type: "pass", actor },
    );
  } else if (s.active === actor) {
    const p = s.players[actor];
    candidates.push({ type: "endTurn", actor });
    for (const id of p.hand) {
      candidates.push({ type: "play", actor, instanceId: id });
      for (const stack of p.characters)
        candidates.push(
          { type: "play", actor, instanceId: id, target: stack.id },
          { type: "evolve", actor, instanceId: id, stackId: stack.id },
        );
    }
    for (const stack of p.characters) {
      candidates.push({
        type: "attack",
        actor,
        stackId: stack.id,
        target: { kind: "player", player: opponent(actor) },
      });
      for (const target of s.players[opponent(actor)].characters)
        candidates.push({
          type: "attack",
          actor,
          stackId: stack.id,
          target: { kind: "character", stackId: target.id },
        });
    }
  }
  const seen = new Set<string>();
  return candidates.filter((action) => {
    const key = JSON.stringify(action);
    if (seen.has(key)) return false;
    seen.add(key);
    return validateAction(s, db, action) === null;
  });
}

/** Public AI boundary: never hand the omniscient engine state to an AI. */
export function playerView(s: GameState, viewer: PlayerId) {
  const visibleIds = new Set<string>();
  const views = players(s).map((p) => {
    const publicIds = [
      ...p.discard,
      ...p.supports,
      ...p.characters.flatMap((x) => x.cards),
      ...(p.field?.cards || []),
      ...p.resolution,
    ];
    publicIds.forEach((id) => visibleIds.add(id));
    if (p.id === viewer) p.hand.forEach((id) => visibleIds.add(id));
    return {
      id: p.id,
      personalTurn: p.personalTurn,
      reiatsu: p.reiatsu,
      deckCount: p.deck.length,
      handCount: p.hand.length,
      barrierCount: p.barrier.length,
      hand: p.id === viewer ? [...p.hand] : undefined,
      discard: [...p.discard],
      characters: structuredClone(p.characters),
      supports: [...p.supports],
      field: structuredClone(p.field),
    };
  });
  const instances: Record<string, Instance> = {};
  for (const id of visibleIds) instances[id] = structuredClone(s.instances[id]);
  return {
    active: s.active,
    turn: s.turn,
    players: views,
    instances,
    attack: structuredClone(s.attack),
    events: structuredClone(s.events),
  };
}
export interface FutureAgent {
  chooseAction(
    view: ReturnType<typeof playerView>,
    actions: readonly Action[],
  ): Action | null;
}
