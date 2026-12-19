# Known issues, assumptions and boundaries

## Specification arithmetic

APPROVED: preserve the exact named affiliation list. IMPLEMENTED: **33 distinct entries**, derived from that list. The specification says 32 and labels the Shinigami group 20, while that group lists 21 (Shinigami, Gotei 13, 13 squads, and six further affiliations). No affiliation was added or removed. The immutable source specification retains its original wording; TAXONOMY.md records the correction. Owner acknowledgement of the arithmetic is welcome; it does not block preserving the names.

## Explicitly deferred interactions

- M03: actual Barrier checks, effect timing, post-check destinations, recovery and direct-attack victory. A player attack remains unresolved at a development handoff; debug dismissal is not a gameplay rule.
- M04: exact start/refresh/draw ordering, full-hand mulligan procedure, reactive activation and forced turn transitions. Setup and the manual End Turn baseline are development scaffolding. No opening draw for the starting player; the second player's first turn draws normally. Empty-deck draws log a deferred status and do not invent a victory.
- M05: comprehensive keywords. `block`, `immediateAttack` and `cannotSuspend` are synthetic capabilities, not production keyword definitions.
- M06: multiple simultaneous trigger priority, simultaneous deletion triggers, complex zero-SP ordering, prevention and forced turn-ending effects. Unsupported interactions return structured deferred errors atomically. An internal iteration guard is a technical error guard, not a finalized infinite-loop rule.
- Suspended Field evolution is blocked with `DEFERRED_FIELD_SUSPENSION` until suspension inheritance is approved. Unsuspended compatible Field evolution works.
- One synthetic optional Counter may resolve per attack; complex Counter chains/priority are deferred. This is a fixture limitation, not a universal production Counter rule.
- Non-deletion movement sends the top card to its owner's hand and underlying sources/attached Equips to discard. This development destination convention is PROVISIONAL; no production movement abilities use it.

## Technical assumptions

- Initial seeded setup takes five Barriers, then five hand cards. Exact mulligan/setup sequencing is provisional; no mulligan action is exposed.
- Basic End Turn refreshes the next player's independent Reiatsu, unsuspends persistent cards, then draws. Ordering is explicitly provisional pending M04.
- Character evolution requirements are configurable filters on the previous top, never an invented universal production chain. A standard evolution draws once. De-evolution exists as explicit effect/debug infrastructure, not a universal free action.
- Successful synthetic effect activation/evolution from hand is free of Reiatsu and retains normal capacity, attachment and evolution restrictions. Effects only use the operations printed in the synthetic data. No universal reactive spells.
- Temporary fixture SP modifiers remain source-tracked and expire at attack completion when created during an attack. Broader duration semantics need card-specific approval.
- Standalone Field cost 2 remains a PROVISIONAL default. Reio bonuses (1000/500/700 SP) are synthetic parameters, never approved production values. Other named Fields have no finalized abilities.
- npm's semver package version is `0.1.1-alpha` because `0.01.1` contains an invalid leading-zero component; displayed project version remains **Alpha v0.01.1**.
- Local storage persists navigation preferences only. There is no complete deck builder, AI, production deck or full match UI. The functional sandbox is intentionally manual/hotseat.
- Card definitions enter through a strict typed API and trusted fixture database, not an untrusted JSON import. No network/multiplayer input boundary is claimed.

## External reference limits

Official Digimon comprehensive rules were consulted for attack eligibility. Alysion behavior and visuals were not independently verified. Do not claim pixel-perfect fidelity or import removed Digimon mechanics.
