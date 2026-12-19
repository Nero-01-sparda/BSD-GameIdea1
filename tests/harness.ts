import { expect } from "vitest";
import { database } from "../src/data/fixtures";
import { defineDatabase } from "../src/engine/cards";
import { applyAction, emptyGame } from "../src/engine/game";
import type {
  Action,
  Card,
  Database,
  DebugCommand,
  GameState,
  PlayerId,
} from "../src/engine/model";
export class Harness {
  s: GameState = emptyGame(14);
  db: Database;
  constructor(extra: Card[] = []) {
    this.db = defineDatabase([...Object.values(database), ...extra]);
    this.s.players.p1.reiatsu = this.s.players.p2.reiatsu = 10;
    this.s.players.p1.personalTurn = this.s.players.p2.personalTurn = 3;
  }
  action(action: Action) {
    const r = applyAction(this.s, this.db, action);
    if (!r.ok) throw new Error(`${r.error.code}: ${r.error.message}`);
    this.s = r.state;
    return this;
  }
  reject(action: Action, code?: string) {
    const before = JSON.stringify(this.s);
    const r = applyAction(this.s, this.db, action);
    expect(r.ok).toBe(false);
    expect(r.state).toBe(this.s);
    expect(JSON.stringify(this.s)).toBe(before);
    if (!r.ok && code) expect(r.error.code).toBe(code);
    return this;
  }
  debug(command: DebugCommand, actor: PlayerId = "p1") {
    return this.action({ type: "debug", actor, command });
  }
  insert(
    definitionId: string,
    zone: Extract<DebugCommand, { kind: "insert" }>["zone"] = "hand",
    actor: PlayerId = "p1",
    target?: string,
  ): string {
    const old = new Set(Object.keys(this.s.instances));
    this.debug({ kind: "insert", definitionId, zone, target }, actor);
    return Object.keys(this.s.instances).find((id) => !old.has(id))!;
  }
  char(def = "rookie", actor: PlayerId = "p1"): string {
    this.insert(def, "character", actor);
    return this.s.players[actor].characters.at(-1)!.id;
  }
  hand(def: string, actor: PlayerId = "p1") {
    return this.insert(def, "hand", actor);
  }
  play(def: string, target?: string, actor: PlayerId = "p1") {
    const id = this.hand(def, actor);
    this.action({ type: "play", actor, instanceId: id, target });
    return id;
  }
  ready() {
    this.s.turn++;
    return this;
  }
  attack(stackId: string, target?: string, actor: PlayerId = "p1") {
    return this.action({
      type: "attack",
      actor,
      stackId,
      target: target
        ? { kind: "character", stackId: target }
        : { kind: "player", player: actor === "p1" ? "p2" : "p1" },
    });
  }
  pass(actor: PlayerId = "p2") {
    return this.action({ type: "pass", actor });
  }
}
