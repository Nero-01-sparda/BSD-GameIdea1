import { create } from "zustand";
import { persist } from "zustand/middleware";
import { database, scenario, type ScenarioName } from "../data/fixtures";
import { applyAction } from "../engine/game";
import type { Action, GameState } from "../engine/model";

interface SandboxStore {
  game: GameState;
  error: string | null;
  selected: string | null;
  tab: "sandbox" | "database" | "rules";
  act: (action: Action) => void;
  reset: (name: ScenarioName) => void;
  select: (id: string | null) => void;
  setTab: (tab: SandboxStore["tab"]) => void;
}
export const useSandbox = create<SandboxStore>()(
  persist(
    (set, get) => ({
      game: scenario(),
      error: null,
      selected: null,
      tab: "sandbox",
      act: (action) => {
        const r = applyAction(get().game, database, action);
        if (r.ok) set({ game: r.state, error: null });
        else set({ error: `${r.error.code}: ${r.error.message}` });
      },
      reset: (name) =>
        set({ game: scenario(name), error: null, selected: null }),
      select: (selected) => set({ selected }),
      setTab: (tab) => set({ tab }),
    }),
    {
      name: "bleach-tcg-preferences-r14",
      partialize: (state) => ({ tab: state.tab }),
    },
  ),
);
