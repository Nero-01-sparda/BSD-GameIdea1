import { useMemo, useState } from "react";
import { database, keywordRegistry, type ScenarioName } from "../data/fixtures";
import {
  definition,
  effectiveSP,
  findStack,
  legalActions,
  spBreakdown,
  top,
} from "../engine/game";
import {
  AFFILIATIONS,
  ATTRIBUTES,
  FACTIONS,
  STAR_NAMES,
  TRAITS,
  type Action,
  type Card,
  type Colour,
  type PlayerId,
  type Stack,
} from "../engine/model";
import { useSandbox } from "../stores/sandbox";

const number = (n: number) => n.toLocaleString("en-US");
const colourHex: Record<Colour, string> = {
  Yellow: "#eab308",
  Red: "#f06462",
  Blue: "#5f9aff",
  Green: "#52c291",
  Black: "#b298dc",
};
const typeLabel = (card: Card) =>
  card.type === "Spell" ? `${card.subtype} Spell` : card.type;
function actionLabel(
  action: Action,
  game: ReturnType<typeof useSandbox.getState>["game"],
): string {
  const name = (id: string) => {
    const stack = findStack(game, id);
    return stack
      ? top(game, database, stack).name
      : game.instances[id]
        ? definition(game, database, id).name
        : id;
  };
  switch (action.type) {
    case "play":
      return `Play${action.target ? ` → ${name(action.target)}` : ""}`;
    case "evolve":
      return `Evolve ${name(action.stackId)}`;
    case "attack":
      return `Attack ${action.target.kind === "player" ? action.target.player.toUpperCase() : name(action.target.stackId)}`;
    case "block":
      return `Block with ${name(action.stackId)}`;
    case "counter":
      return `Counter · ${name(action.sourceId)}`;
    case "pass":
      return "Pass response";
    case "endTurn":
      return "End turn";
    default:
      return "Debug";
  }
}
function Artwork({ card }: { card: Card }) {
  return (
    <div
      className={`artwork art-${card.type.toLowerCase()}`}
      style={
        {
          "--card-colour": card.colours.length
            ? colourHex[card.colours[0]]
            : "#9ca7b7",
        } as React.CSSProperties
      }
      aria-hidden="true"
    >
      <span className="orbit" />
      <span className="blade" />
      <span className="sigil">
        {card.type === "Character"
          ? "魂"
          : card.type === "Support"
            ? "援"
            : card.subtype === "Field"
              ? "界"
              : card.subtype === "Equip"
                ? "刃"
                : "術"}
      </span>
      <span className="art-caption">SYNTHETIC / {card.number}</span>
    </div>
  );
}
function GameCard({
  card,
  id,
  stack,
  compact = false,
  attackEligible,
  onAttack,
  isTarget,
  onTarget,
}: {
  card: Card;
  id: string;
  stack?: Stack;
  compact?: boolean;
  attackEligible?: boolean;
  onAttack?: () => void;
  isTarget?: boolean;
  onTarget?: () => void;
}) {
  const { game, selected, select } = useSandbox();
  const attached = stack
    ? game.players[stack.controller].supports.filter(
        (i) => game.instances[i].attachedTo === stack.id,
      )
    : [];
  const suspended = stack?.suspended ?? game.instances[id]?.suspended;
  return (
    <article
      className={`game-card ${compact ? "compact" : ""} ${selected === id || selected === stack?.id ? "selected" : ""} ${suspended ? "suspended" : ""} ${isTarget ? "targetable" : ""}`}
      data-testid={stack ? `stack-${stack.id}` : `card-${id}`}
    >
      <button
        className="card-face"
        onClick={() => select(stack?.id || id)}
        aria-label={`Inspect ${card.name}`}
      >
        <div className="card-top">
          <span className="colour-dots">
            {card.colours.length ? (
              card.colours.map((c) => (
                <i key={c} style={{ background: colourHex[c] }} title={c} />
              ))
            ) : (
              <i style={{ background: "#94a3b8" }} />
            )}
          </span>
          <span>{card.cost ?? "EVOLVE"}</span>
        </div>
        <Artwork card={card} />
        <strong>{card.name}</strong>
        <div className="card-meta">
          <span>
            {card.type === "Character"
              ? "★".repeat(card.stars)
              : typeLabel(card)}
          </span>
          {card.type === "Character" && (
            <b>
              {number(stack ? effectiveSP(game, database, stack.id) : card.sp)}{" "}
              <small>SP</small>
            </b>
          )}
        </div>
        {suspended && <span className="suspend-label">SUSPENDED</span>}
      </button>
      {stack && (
        <div className="stack-meta">
          <span>{stack.cards.length - 1} sources</span>
          <span>{attached.length} equips</span>
        </div>
      )}
      {attackEligible && (
        <button className="card-action" onClick={onAttack}>
          Declare attack ↗
        </button>
      )}
      {isTarget && (
        <button className="card-action target-action" onClick={onTarget}>
          Select target
        </button>
      )}
    </article>
  );
}
function Inspector() {
  const { game, selected, act } = useSandbox();
  const stack = selected ? findStack(game, selected) : undefined;
  const card = stack
    ? top(game, database, stack)
    : selected && game.instances[selected]
      ? definition(game, database, selected)
      : selected
        ? database[selected]
        : undefined;
  if (!card)
    return (
      <aside className="inspector">
        <div className="eyebrow">CARD INSPECTOR</div>
        <div className="empty-inspector">
          <span>◈</span>
          <h3>Every soul has a story.</h3>
          <p>
            Select a card to inspect its costs, classifications, effects and
            evolution sources.
          </p>
        </div>
        <div className="notice">
          All cards are synthetic fixtures. Artwork uses original geometric
          placeholders.
        </div>
      </aside>
    );
  const instanceId = stack?.cards.at(-1) || selected!;
  const actions = [
    ...legalActions(game, database, "p1"),
    ...legalActions(game, database, "p2"),
  ].filter(
    (a) =>
      (a.type === "play" || a.type === "evolve") && a.instanceId === instanceId,
  );
  const breakdown =
    stack && card.type === "Character"
      ? spBreakdown(game, database, stack.id)
      : null;
  const renderEffects = (effects: Card["main"]) =>
    effects.length ? (
      effects.map((e) => (
        <div className="effect" key={e.id}>
          <b>
            {e.kind} · {e.id}
          </b>
          <code>{JSON.stringify(e, null, 2)}</code>
        </div>
      ))
    ) : (
      <span className="muted">None assigned</span>
    );
  return (
    <aside className="inspector">
      <div className="eyebrow">
        CARD INSPECTOR <span className="live-dot" />
      </div>
      <Artwork card={card} />
      <div className="inspector-title">
        <span className="eyebrow">{typeLabel(card)}</span>
        <h2>{card.name}</h2>
        <span className="tag">
          {card.number} · {card.set}
        </span>
      </div>
      <div className="stat-grid">
        <div>
          <small>PLAY COST</small>
          <b>{card.cost ?? "Prohibited"}</b>
        </div>
        <div>
          <small>COLOUR</small>
          <b>{card.neutral ? "Neutral" : card.colours.join(" / ")}</b>
        </div>
        {card.type === "Character" && (
          <>
            <div>
              <small>PRINTED SP</small>
              <b>{number(card.sp)}</b>
            </div>
            <div>
              <small>EFFECTIVE SP</small>
              <b className="accent">{number(breakdown?.total ?? card.sp)}</b>
            </div>
          </>
        )}
      </div>
      <dl>
        <dt>Faction</dt>
        <dd>{card.factions.join(" / ") || "None (Neutral)"}</dd>
        {card.type === "Character" && (
          <>
            <dt>Progression</dt>
            <dd>
              {card.stars}★ · {STAR_NAMES[card.stars - 1]}
            </dd>
            <dt>Identity / form</dt>
            <dd>
              {card.identity} / {card.form}
            </dd>
            <dt>Attributes</dt>
            <dd>{card.attributes.join(", ") || "None"}</dd>
            <dt>Affiliations</dt>
            <dd>{card.affiliations.join(", ") || "None"}</dd>
            <dt>Traits</dt>
            <dd>{card.traits.join(", ") || "None"}</dd>
            <dt>Test capabilities</dt>
            <dd>{card.capabilities.join(", ") || "None"}</dd>
          </>
        )}
        {"evolution" in card && card.evolution && (
          <>
            <dt>Evolution</dt>
            <dd>
              {card.evolution.cost} Reiatsu ·{" "}
              <code>{JSON.stringify(card.evolution.from)}</code>
            </dd>
          </>
        )}
        {card.type === "Spell" && card.subtype === "Equip" && (
          <>
            <dt>Attachment</dt>
            <dd>
              <code>{JSON.stringify(card.attachment)}</code>
            </dd>
          </>
        )}
        <dt>Rarity</dt>
        <dd>{card.rarity}</dd>
        <dt>Artwork</dt>
        <dd>{card.artwork}</dd>
      </dl>
      {actions.length > 0 && (
        <div className="inspector-actions">
          {actions.map((a, i) => (
            <button key={i} className="primary" onClick={() => act(a)}>
              {actionLabel(a, game)}
            </button>
          ))}
        </div>
      )}
      <details open>
        <summary>Main effects</summary>
        {renderEffects(card.main)}
      </details>
      {"inherited" in card && (
        <details>
          <summary>Inherited effects</summary>
          {renderEffects(card.inherited)}
        </details>
      )}
      <details>
        <summary>Soul Barrier metadata · deferred</summary>
        {renderEffects(card.barrier)}
      </details>
      {stack && (
        <details open>
          <summary>Stack & attachments</summary>
          <p className="mono">
            {stack.id} · {stack.suspended ? "Suspended" : "Active"}
          </p>
          {stack.cards.map((id, i) => (
            <p key={id}>
              {i === stack.cards.length - 1 ? "↑ Top: " : "↳ Source: "}
              {definition(game, database, id).name}
            </p>
          ))}
          {game.players[stack.controller].supports
            .filter((id) => game.instances[id].attachedTo === stack.id)
            .map((id) => (
              <p key={id}>◇ {definition(game, database, id).name}</p>
            ))}
        </details>
      )}
      {breakdown && (
        <details open>
          <summary>Active modifier sources</summary>
          {breakdown.modifiers.length ? (
            breakdown.modifiers.map((m, i) => (
              <p className="mono" key={i}>
                {m.source} / {m.effect}: {m.amount > 0 ? "+" : ""}
                {m.amount}
              </p>
            ))
          ) : (
            <p>No active modifiers</p>
          )}
        </details>
      )}
      <p className="notice">{card.rules.note}</p>
    </aside>
  );
}
function DebugTools() {
  const { game, selected, act, reset } = useSandbox();
  const [actor, setActor] = useState<PlayerId>("p1");
  const [fixture, setFixture] = useState("rookie");
  const [zone, setZone] = useState<
    "hand" | "character" | "support" | "field" | "deck" | "barrier"
  >("hand");
  const [resource, setResource] = useState(10);
  const selectedStack = selected ? findStack(game, selected) : undefined;
  const debug = (command: Extract<Action, { type: "debug" }>["command"]) =>
    act({ type: "debug", actor, command });
  return (
    <details className="debug-tools">
      <summary>
        <span>⌘ Debug controls</span>
        <span className="tag">EXPLICIT OVERRIDES</span>
      </summary>
      <p>
        These tools bypass standard rules and are logged as DEBUG. Normal
        actions always use engine validation.
      </p>
      <div className="debug-grid">
        <label>
          Player
          <select
            aria-label="Debug player"
            value={actor}
            onChange={(e) => setActor(e.target.value as PlayerId)}
          >
            <option value="p1">Player 1</option>
            <option value="p2">Player 2</option>
          </select>
        </label>
        <label>
          Fixture
          <select
            aria-label="Debug fixture"
            value={fixture}
            onChange={(e) => setFixture(e.target.value)}
          >
            {Object.values(database).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Destination
          <select
            aria-label="Debug destination"
            value={zone}
            onChange={(e) => setZone(e.target.value as typeof zone)}
          >
            {["hand", "character", "support", "field", "deck", "barrier"].map(
              (x) => (
                <option key={x}>{x}</option>
              ),
            )}
          </select>
        </label>
        <button
          onClick={() =>
            debug({
              kind: "insert",
              definitionId: fixture,
              zone,
              target: selectedStack?.id,
            })
          }
        >
          Insert fixture
        </button>
        <label>
          Reiatsu
          <input
            aria-label="Debug Reiatsu"
            type="number"
            min="0"
            max="10"
            value={resource}
            onChange={(e) => setResource(Number(e.target.value))}
          />
        </label>
        <button onClick={() => debug({ kind: "resource", value: resource })}>
          Set Reiatsu
        </button>
        <button
          disabled={!selected || !(selectedStack || game.instances[selected])}
          onClick={() =>
            selected &&
            debug({
              kind: "suspension",
              id: selected,
              value: !(
                selectedStack?.suspended ?? game.instances[selected]?.suspended
              ),
            })
          }
        >
          Toggle suspension
        </button>
        <button
          disabled={!selected}
          onClick={() => selected && debug({ kind: "remove", id: selected })}
        >
          Remove selected
        </button>
        <button
          disabled={!selectedStack || selectedStack.cards.length < 2}
          onClick={() =>
            selectedStack &&
            debug({ kind: "devolve", stackId: selectedStack.id })
          }
        >
          De-evolve selected
        </button>
        <button
          disabled={
            !selectedStack ||
            top(game, database, selectedStack).type !== "Character"
          }
          onClick={() =>
            selectedStack &&
            debug({
              kind: "modifier",
              stackId: selectedStack.id,
              amount: -1000,
            })
          }
        >
          Selected SP −1,000
        </button>
        <button
          onClick={() =>
            debug({
              kind: "turn",
              personalTurn: game.players[actor].personalTurn || 1,
              active: actor,
            })
          }
        >
          Set current player
        </button>
        <label>
          Personal turn
          <input
            type="number"
            min="1"
            aria-label="Debug personal turn"
            defaultValue={3}
            onBlur={(e) =>
              debug({ kind: "turn", personalTurn: Number(e.target.value) })
            }
          />
        </label>
        <button onClick={() => reset("blank")}>Reset empty sandbox</button>
      </div>
      <details>
        <summary>Omniscient sandbox state</summary>
        <pre>{JSON.stringify(game, null, 2)}</pre>
      </details>
    </details>
  );
}
function Battlefield() {
  const { game, act, reset, select } = useSandbox();
  const [attackFrom, setAttackFrom] = useState<string | null>(null);
  const [handPlayer, setHandPlayer] = useState<PlayerId>("p1");
  const [showDebugLog, setShowDebugLog] = useState(false);
  const actions = useMemo(
    () => [
      ...legalActions(game, database, "p1"),
      ...legalActions(game, database, "p2"),
    ],
    [game],
  );
  const attackActions = actions.filter(
    (a): a is Extract<Action, { type: "attack" }> => a.type === "attack",
  );
  const chosenAttacks = attackActions.filter((a) => a.stackId === attackFrom);
  const take = (a: Action) => {
    act(a);
    setAttackFrom(null);
  };
  function board(id: PlayerId) {
    const p = game.players[id];
    const label = id === "p1" ? "PLAYER 01" : "PLAYER 02";
    const playerAttack = chosenAttacks.find(
      (a) => a.target.kind === "player" && a.target.player === id,
    );
    return (
      <section
        className={`player-board ${game.active === id ? "active-board" : ""}`}
        aria-label={`${id} battlefield`}
        key={id}
      >
        <div className="player-heading">
          <div className={`avatar ${id}`}>{id === "p1" ? "一" : "二"}</div>
          <div>
            <span className="eyebrow">
              {label} <span className="muted">/ MANUAL</span>
            </span>
            <h3>
              {id === "p1" ? "Soul Society" : "Opposing realm"}
              {game.active === id && (
                <span className="turn-badge">YOUR TURN</span>
              )}
            </h3>
          </div>
          <div className="zone-counts">
            <span>
              Deck <b>{p.deck.length}</b>
            </span>
            <span>
              Hand <b>{p.hand.length}</b>
            </span>
            <span>
              Barrier <b>{p.barrier.length}</b>
            </span>
          </div>
          <div className="reiatsu">
            <small>REIATSU</small>
            <strong>
              {p.reiatsu}
              <span>/10</span>
            </strong>
            <div className="resource-dots">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} className={i < p.reiatsu ? "filled" : ""} />
              ))}
            </div>
          </div>
        </div>
        {playerAttack && (
          <button
            className="primary target-player"
            onClick={() => take(playerAttack)}
          >
            Attack {id.toUpperCase()} · Soul Barrier handoff
          </button>
        )}
        <div className="board-zones">
          <div className="character-zone">
            <div className="zone-label">
              CHARACTER ZONE <span>{p.characters.length} / 7</span>
            </div>
            <div className="character-slots">
              {p.characters.map((stack) => {
                const card = top(game, database, stack);
                const target = chosenAttacks.find(
                  (a) =>
                    a.target.kind === "character" &&
                    a.target.stackId === stack.id,
                );
                return (
                  <GameCard
                    key={stack.id}
                    id={stack.cards.at(-1)!}
                    card={card}
                    stack={stack}
                    attackEligible={
                      !attackFrom &&
                      attackActions.some((a) => a.stackId === stack.id)
                    }
                    onAttack={() => {
                      setAttackFrom(stack.id);
                      select(stack.id);
                    }}
                    isTarget={!!target}
                    onTarget={() => target && take(target)}
                  />
                );
              })}
              {Array.from(
                { length: Math.max(0, 7 - p.characters.length) },
                (_, i) => (
                  <div className="empty-slot" key={i}>
                    <span>＋</span>
                    <small>
                      {String(p.characters.length + i + 1).padStart(2, "0")}
                    </small>
                  </div>
                ),
              )}
            </div>
          </div>
          <div className="field-zone">
            <div className="zone-label">
              FIELD <span>{p.field ? 1 : 0} / 1</span>
            </div>
            {p.field ? (
              <GameCard
                card={top(game, database, p.field)}
                id={p.field.cards.at(-1)!}
                stack={p.field}
                compact
              />
            ) : (
              <div className="empty-slot field-empty">
                <span>◇</span>
                <small>NO ACTIVE FIELD</small>
              </div>
            )}
          </div>
        </div>
        <div className="support-row">
          <div className="zone-label">
            SUPPORTS & EQUIPS <span>{p.supports.length} / 5</span>
          </div>
          <div className="support-slots">
            {p.supports.map((i) => (
              <button
                key={i}
                className="support-chip"
                onClick={() => select(i)}
              >
                <span>◇</span>
                {definition(game, database, i).name}
                <small>
                  {game.instances[i].suspended
                    ? "SUSPENDED"
                    : game.instances[i].attachedTo
                      ? `→ ${game.instances[i].attachedTo}`
                      : "ACTIVE"}
                </small>
              </button>
            ))}
            {Array.from(
              { length: Math.max(0, 5 - p.supports.length) },
              (_, i) => (
                <span className="support-placeholder" key={i}>
                  —
                </span>
              ),
            )}
          </div>
          <details className="discard">
            <summary>Discard · {p.discard.length}</summary>
            {p.discard.map((i) => (
              <button key={i} onClick={() => select(i)}>
                {definition(game, database, i).name}
              </button>
            ))}
          </details>
        </div>
      </section>
    );
  }
  return (
    <>
      <div className="workspace-heading">
        <div>
          <div className="eyebrow accent">DEVELOPMENT ENVIRONMENT</div>
          <h1>
            Battlefield sandbox<span className="title-dot">.</span>
          </h1>
          <p>Build a scenario. Test an interaction. Follow the soul.</p>
        </div>
        <label className="scenario-picker">
          SCENARIO
          <select
            aria-label="Load scenario"
            defaultValue="combat"
            onChange={(e) => {
              reset(e.target.value as ScenarioName);
              setAttackFrom(null);
            }}
          >
            <option value="combat">Combat fundamentals</option>
            <option value="fields">Reio Legacy Fields</option>
            <option value="blank">Empty sandbox</option>
          </select>
        </label>
      </div>
      <div className="sandbox-banner">
        <span className="live-dot" /> M01 + M02 mechanics{" "}
        <span className="divider">/</span> Synthetic cards{" "}
        <span className="divider">/</span> No Barrier resolution or victory
      </div>
      {board("p2")}
      <div className="combat-strip">
        <div>
          <span className="eyebrow">
            {game.attack ? "ATTACK IN PROGRESS" : "MAIN PHASE"}
          </span>
          <strong>
            {game.attack
              ? game.attack.stage.replaceAll("_", " ")
              : `${game.active.toUpperCase()} · Personal turn ${game.players[game.active].personalTurn}`}
          </strong>
          {game.attack && (
            <small>
              Attacker {game.attack.attacker} →{" "}
              {game.attack.target.kind === "player"
                ? game.attack.target.player
                : game.attack.target.stackId}
            </small>
          )}
        </div>
        <div className="response-actions">
          {actions
            .filter((a) => ["counter", "block", "pass"].includes(a.type))
            .map((a, i) => (
              <button key={i} onClick={() => take(a)}>
                {actionLabel(a, game)}
              </button>
            ))}
          {game.attack?.stage === "SOUL_BARRIER_HANDOFF" && (
            <>
              <span className="deferred-label">M03 DEFERRED</span>
              <button
                onClick={() =>
                  act({
                    type: "debug",
                    actor: game.active,
                    command: { kind: "finishHandoff" },
                  })
                }
              >
                DEBUG dismiss handoff
              </button>
            </>
          )}
          {!game.attack && (
            <button
              className="primary"
              onClick={() => take({ type: "endTurn", actor: game.active })}
            >
              End turn →
            </button>
          )}
          {attackFrom && (
            <button onClick={() => setAttackFrom(null)}>
              Cancel targeting
            </button>
          )}
        </div>
      </div>
      {board("p1")}
      <section className="hand-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">
              HAND · {game.players[handPlayer].hand.length} CARDS
            </span>
            <h3>Choose your next move</h3>
          </div>
          <select
            aria-label="Inspect hand as player"
            value={handPlayer}
            onChange={(e) => setHandPlayer(e.target.value as PlayerId)}
          >
            <option value="p1">Manual view: Player 1</option>
            <option value="p2">Manual view: Player 2</option>
          </select>
        </div>
        <div className="hand-cards">
          {game.players[handPlayer].hand.map((id) => (
            <GameCard
              key={id}
              card={definition(game, database, id)}
              id={id}
              compact
            />
          ))}
          {game.players[handPlayer].hand.length === 0 && (
            <p className="muted">
              No cards in hand. Use debug controls to insert synthetic fixtures.
            </p>
          )}
        </div>
      </section>
      <section className="log-section">
        <div className="section-heading">
          <h3>
            Event log <span className="tag">DETERMINISTIC</span>
          </h3>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={showDebugLog}
              onChange={(e) => setShowDebugLog(e.target.checked)}
            />
            Show debug events
          </label>
        </div>
        <div className="event-log" role="log" aria-label="Combat log">
          {game.events
            .filter((e) => showDebugLog || e.type !== "debug")
            .slice(-35)
            .reverse()
            .map((e) => (
              <div key={e.id}>
                <span>{String(e.id).padStart(3, "0")}</span>
                <b className={e.type === "deferred" ? "accent" : ""}>
                  {e.type}
                </b>
                <p>{e.message}</p>
              </div>
            ))}
        </div>
      </section>
      <DebugTools />
    </>
  );
}
function CardDatabase() {
  const [query, setQuery] = useState("");
  const [colour, setColour] = useState("all");
  const [type, setType] = useState("all");
  const [stars, setStars] = useState("all");
  const [classification, setClassification] = useState("all");
  const cards = Object.values(database).filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) &&
      (colour === "all" ||
        (colour === "Neutral"
          ? c.neutral
          : c.colours.includes(colour as Colour))) &&
      (type === "all" ||
        c.type === type ||
        (c.type === "Spell" && c.subtype === type)) &&
      (stars === "all" ||
        (c.type === "Character" && c.stars === Number(stars))) &&
      (classification === "all" ||
        (c.type === "Character" &&
          [...c.attributes, ...c.affiliations, ...c.traits].includes(
            classification,
          ))),
  );
  return (
    <>
      <div className="workspace-heading">
        <div>
          <span className="eyebrow accent">DEVELOPMENT LIBRARY</span>
          <h1>
            Card database<span className="title-dot">.</span>
          </h1>
          <p>
            Synthetic definitions. Transparent effects. No production balance
            claims.
          </p>
        </div>
      </div>
      <div className="filters">
        <input
          aria-label="Search cards"
          placeholder="Search fixture cards…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Filter colour"
          value={colour}
          onChange={(e) => setColour(e.target.value)}
        >
          <option value="all">All factions</option>
          {Object.entries(FACTIONS).map(([c, f]) => (
            <option key={c} value={c}>
              {f} · {c}
            </option>
          ))}
          <option>Neutral</option>
        </select>
        <select
          aria-label="Filter type"
          value={type}
          onChange={(e) => setType(e.target.value)}
        >
          <option value="all">All card types</option>
          {["Character", "Support", "Technique", "Equip", "Field"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select
          aria-label="Filter stars"
          value={stars}
          onChange={(e) => setStars(e.target.value)}
        >
          <option value="all">All stars</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n}★ {STAR_NAMES[n - 1]}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter classification"
          value={classification}
          onChange={(e) => setClassification(e.target.value)}
        >
          <option value="all">All classifications</option>
          {Array.from(new Set([...ATTRIBUTES, ...AFFILIATIONS, ...TRAITS])).map(
            (x) => (
              <option key={x}>{x}</option>
            ),
          )}
        </select>
      </div>
      <p className="muted">{cards.length} fixture definitions</p>
      <div className="database-grid">
        {cards.map((c) => (
          <GameCard key={c.id} card={c} id={c.id} />
        ))}
      </div>
      {!cards.length && <p>No matching fixtures.</p>}
    </>
  );
}
function RulesView() {
  return (
    <div className="rules-view">
      <span className="eyebrow accent">AUTHORITATIVE SCOPE</span>
      <h1>
        Rules & development status<span className="title-dot">.</span>
      </h1>
      <p>Alpha v0.01.1 · Approved Rules Revision 14</p>
      <div className="rule-grid">
        {[
          [
            "01",
            "Foundations",
            "APPROVED",
            "Factions, taxonomy, dual colours, Reiatsu, seven Character slots, five shared Support/Equip slots, one Field, stable evolution and source-tracked modifiers.",
          ],
          [
            "02",
            "Combat",
            "APPROVED",
            "Sequential attacks, current SP battles, stack deletion, optional Counters with no Reiatsu costs, ability-based blocking and explicit Barrier handoff.",
          ],
          [
            "03–07",
            "Future milestones",
            "DEFERRED",
            "Soul Barrier resolution, exact turn ordering, full keyword definitions, complex effect priority and the final rulebook need owner approval.",
          ],
        ].map(([id, title, status, text]) => (
          <article className="rule-panel" key={id}>
            <span className="rule-number">{id}</span>
            <span className="tag">{status}</span>
            <h2>{title}</h2>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <h2>Rules in this sandbox</h2>
      <ul>
        <li>
          Newly played Characters cannot normally attack. Evolution preserves
          that restriction and suspension.
        </li>
        <li>
          Standard attacks target the opposing player or a suspended opposing
          Character.
        </li>
        <li>
          Attacks and blocks cost no Reiatsu. A Character needs an applicable
          test capability to block.
        </li>
        <li>
          Equal SP deletes both complete stacks and their Equips. Battle damage
          never persists.
        </li>
        <li>
          Player attacks pause at a Soul Barrier handoff. No Barrier card is
          checked and no victory is declared.
        </li>
        <li>
          Ordinary main actions cannot interrupt an attack. Synthetic effects
          can make explicitly defined changes.
        </li>
        <li>
          Multiple simultaneous triggers and suspended Field evolution return an
          explicit deferred-rule error.
        </li>
      </ul>
      <h2>Future modes</h2>
      <div className="future-modes">
        <div>
          Player vs AI <span className="tag">UNAVAILABLE</span>
        </div>
        <div>
          Deck builder <span className="tag">UNAVAILABLE</span>
        </div>
        <div>
          Production starter decks <span className="tag">DEFERRED</span>
        </div>
      </div>
      <h2>Deferred keyword registry</h2>
      <p>{keywordRegistry.map((k) => k.name).join(" · ")}</p>
      <p className="notice">
        Documentation is maintained in GAME.md and docs/*.md in the repository.
        This private prototype has no official affiliation with BLEACH, Bandai
        or Digimon. Alysion is a functional reference; visual fidelity is not
        claimed.
      </p>
    </div>
  );
}
export function App() {
  const { tab, setTab, error, game } = useSandbox();
  return (
    <div className="app-shell">
      <nav className="sidebar" aria-label="Main navigation">
        <div className="brand">
          <span className="brand-mark">斬</span>
          <div>
            <strong>
              BLEACH<span>TCG</span>
            </strong>
            <small>DEVELOPMENT ALPHA</small>
          </div>
        </div>
        <span className="nav-label">WORKSPACE</span>
        {(
          [
            ["sandbox", "◈", "Sandbox"],
            ["database", "▤", "Card database"],
            ["rules", "☷", "Rules & status"],
          ] as const
        ).map(([id, icon, title]) => (
          <button
            key={id}
            aria-label={title}
            className={tab === id ? "nav-item active" : "nav-item"}
            onClick={() => setTab(id)}
          >
            <span>{icon}</span>
            {title}
            {tab === id && <i />}
          </button>
        ))}
        <div className="nav-bottom">
          <div className="version-badge">
            <span className="live-dot" /> Alpha v0.01.1
          </div>
          <p>
            Rules Revision 14
            <br />
            M01 + M02 development
          </p>
          <div className="tiny">
            PRIVATE FAN PROTOTYPE
            <br />
            NO OFFICIAL AFFILIATION
          </div>
        </div>
      </nav>
      <div className="main-shell">
        <header className="topbar">
          <span>
            PROJECT BLEACH <span className="muted">/ {tab.toUpperCase()}</span>
          </span>
          <div>
            <span className="status-pill">
              <span className="live-dot" /> ENGINE READY
            </span>
            <span className="revision-pill">R14</span>
            <span className="seed">SEED {game.rng}</span>
          </div>
        </header>
        <div className="content-layout">
          <main>
            {error && (
              <div className="error-banner" role="alert">
                {error}
              </div>
            )}
            {tab === "sandbox" ? (
              <Battlefield />
            ) : tab === "database" ? (
              <CardDatabase />
            ) : (
              <RulesView />
            )}
            <footer>
              BLEACH TCG · Alpha v0.01.1{" "}
              <span>Original placeholder assets · Synthetic fixtures only</span>
            </footer>
          </main>
          {tab !== "rules" && <Inspector />}
        </div>
      </div>
    </div>
  );
}
