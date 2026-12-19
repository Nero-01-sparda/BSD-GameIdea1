# Architecture

Design: APPROVED engine/UI separation and deterministic state. Implementation: IMPLEMENTED (see tests and report).

`src/engine/model.ts` defines serializable state, immutable card types, typed actions, targeting expressions, declarative effects and operation types. `cards.ts` owns definition/deck validation, deep freezing and AND/OR/NOT matching. `game.ts` owns setup, seeded shuffle, resources, battlefield lifecycle, legal actions, SP, events and sequential combat. Keeping related mechanics in three cohesive modules avoids empty folders; split them along these boundaries as the engine grows.

`src/data/fixtures.ts` supplies frozen synthetic definitions, parameterized Field examples, a legal synthetic 50-card deck, a deferred keyword registry and debug scenarios. `src/stores/sandbox.ts` is a Zustand adapter; only navigation preferences persist locally. `src/app` renders engine results, never modifies legal gameplay state. CSS uses Tailwind's Vite integration and original geometric placeholder art; no remote fonts or media.

`applyAction(state, database, action)` clones the input, validates and resolves on the draft, and commits only a successful transition. Failure returns the original state reference with a structured code/message. `validateAction` and `legalActions` use this same path. No legal-action cache can become stale. Validation currently resolves a disposable draft, a deliberate correctness-first choice for a small development card pool; a large AI search will need profiling.

IDs come from a serialized monotonic counter. Gameplay RNG is seeded xorshift32/Fisher–Yates; it is for reproducible game simulation. No wall-clock time, Math.random, DOM, localStorage, React or Zustand enters the engine. Definitions contain data only; registered operation handlers execute authorized effects. A successful effect instruction may activate/evolve from hand without Reiatsu payment, explicitly a synthetic effect convention, not a universal production rule.

Sources contribute their top main or underlying inherited effects exactly once. SP is derived on demand from source identity, controller, attachment, predicates, printed conditions and temporary modifiers. No printed SP is mutated. Sources leaving the battlefield stop contributing immediately. Equips attach to stack IDs, not mutable top-card IDs.

Attack stages are recorded in attack history and the event log. Only Counter/Block decisions can pause normal Character combat. Empty windows advance automatically. Player attacks pause at `SOUL_BARRIER_HANDOFF`; only an explicitly logged sandbox dismissal can continue development without checking a Barrier. Simultaneous trigger priority and forced turn ending return deferred errors. Ordinary activations never interrupt attacks.

`playerView` is the future AI boundary: own hand, public battlefield/discard, counts for decks, Barriers and opposing hand. It excludes the RNG, full instance map and hidden card IDs. `FutureAgent` receives that view and the actor's engine-generated actions. The development sandbox intentionally permits manual inspection of both players and an explicitly labelled omniscient debug snapshot. No production AI is implemented.

Event payloads are serializable and do not expose drawn card identities. Replays require the same frozen database, initial seed and action sequence. Schema migration, online synchronization and persistence of full matches are future work.
