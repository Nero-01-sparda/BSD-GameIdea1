# Alpha v0.01.1 — Rules Revision 14 development report

## A. Repository assessment

The initial repository contained only a two-line README, no source, tests, package configuration or AGENTS.md. Git status was clean. There was no existing gameplay implementation or unrelated work to migrate. The repository and its existing Git history were retained.

## B. Project foundation

Established React, strict TypeScript, Vite, Zustand, Tailwind integration, Vitest, Playwright and ESLint. Added locked dependencies and reproducible scripts. The engine is independent of React, the browser and Zustand.

Root AGENTS.md now instructs future sessions to read GAME.md, rules, decisions, roadmap and milestone documentation, preserve approved rules, test gameplay regressions and stop at the authorized milestone boundary. GAME.md provides continuing project context. All requested topical and milestone Markdown documents exist, with approval/implementation tracked independently. SPECIFICATION_R14.md preserves the supplied source verbatim.

## C. Milestone 1 implementation

Implemented factions; exact named taxonomy; card/deck/colour validation; deeply frozen definitions and separate instances; reusable AND/OR/NOT filters; seeded setup; independent Reiatsu; capacities; Character evolution/de-evolution; persistent Equips; effect-only transfer; Field activation/evolution/replacement/de-evolution; source-tracked SP; and the parameterized Reio Legacy Field matrix.

The exact affiliation names yield **33 unique entries**, not the specification's claimed 32. No listed name was removed or invented. This arithmetic discrepancy is documented in TAXONOMY.md and KNOWN_ISSUES.md.

Suspended Field evolution remains blocked with an explicit deferred-rule error. Full mulligan procedure is not exposed. Production SP values, chains and card abilities remain unapproved; fixtures are marked synthetic.

## D. Milestone 2 implementation

Implemented normal play-turn attack restrictions and explicit immediate-attack fixture capability; suspension; legal player/suspended-Character targets; stable attack references; sequential Counter/Block timing; optional responses with automatic empty-window progression; dynamic SP comparison; complete-stack/Equip deletion; simple zero-SP checks; ability-based blocking; non-Reiatsu Counter costs; interruption; explicit redirection; combat-time effect operations; and a persistent unresolved Soul Barrier handoff.

No HP, persistent damage, universal blocking, standard attack cost or blanket first-player prohibition was introduced. Official Digimon comprehensive rules v4.4 were consulted and cited. Full keywords, simultaneous effect priority, complex Counter chains and forced turn-ending timing remain deferred.

## E. Modified files

See [the complete file manifest](MODIFIED_FILES.md). README.md was replaced with project/setup instructions. Configuration, engine, synthetic data, store, UI, automated tests, root context and documentation files were added. No tracked files were removed.

Significant architectural choices: three cohesive engine modules rather than empty directories; atomic draft transactions for both validation and execution; on-demand source-derived SP; an explicit development-only Barrier handoff; and a separate labelled debug action namespace.

## F. Verification results

Final verification completed successfully on 2026-12-19 against the final engine and UI changes.

| Command | Actual result |
|---|---|
| `npm run typecheck` | Passed — strict TypeScript |
| `npm run lint` | Passed — zero warnings/errors |
| `npm run test` | Passed — **145 tests** in six files: **122 unit**, **23 integration** |
| `npm run build` | Passed — Vite production build |
| `npm run test:e2e` | Passed — **8 Chromium browser tests**, 37.0 seconds |
| Local documentation links | Passed — no broken local Markdown links |
| Source specification integrity | Passed — byte-for-byte preserved |

Final failed tests: **0**. Skipped tests: **0**. All 16 numbered interaction scenarios are included in the integration suite. The three replay tests add 135 tested transitions.

Browser coverage includes both battlefields/inspector, Character combat and passing, Counter/blocking, Field evolution and inherited modifiers, unresolved Barrier handoff, database filtering/navigation persistence, explicit debug errors, and 1440/1024/768/390-pixel viewport checks. The desktop screenshot was inspected. Three seeded integration replays exercise 45 transitions each while asserting zone conservation, capacity, valid resources, stable attachments and serialization.

The first browser run had one test-selector mismatch (navigation accessibility spacing); the selector and explicit navigation labels were corrected. An initial taxonomy assertion exposed the source's 32/33 arithmetic discrepancy; the exact listed membership was preserved and the assertion corrected. Final results supersede those earlier failures. Dependency installation used a writable workspace npm cache because the default home cache was unavailable. A project .npmrc now selects .cache/npm (ignored by Git), so the documented setup commands use a writable cache automatically.

## G. Design deviations

No new production gameplay rule was approved or finalized. The derived affiliation count is corrected to 33 while preserving every source identifier. Suspended Field evolution and unresolved multi-trigger/turn-ending behavior reject with explicit deferred statuses rather than inventing timing. Synthetic SP numbers and capabilities are test parameters, not production decisions. Alysion fidelity is not asserted.

## H. Technical assumptions

See [KNOWN_ISSUES.md](KNOWN_ISSUES.md) for the complete list. Key assumptions: seeded Barrier-then-hand setup; provisional refresh/unsuspend/draw sequencing; top-only return-to-hand movement with source/Equip discard; one synthetic Counter per attack; effect-authorized free activations/evolutions from hand retaining compatibility/capacity checks; source-tracked attack-duration modifiers; and standalone Field cost 2. The typed card API trusts compiled fixture input and does not claim an untrusted import boundary. Navigation preferences, rather than full matches, persist locally. npm's valid semver string is 0.1.1-alpha while the displayed project version stays Alpha v0.01.1.

## I. Outstanding blockers

No environment or build blocker remains. Gameplay decisions still needed: M03 Barrier mechanics and victory; M04 exact turn/mulligan order and forced transitions; M05 comprehensive keywords; M06 effect/Counter/deletion priority; suspended Field evolution inheritance; and production card balance/abilities. The existing explicit names can remain usable while the owner acknowledges the affiliation-count correction.

## J. Milestone status

| Item | Status |
|---|---|
| Project foundation | Complete |
| Milestone 1 design | Complete — approved, with documented affiliation-count discrepancy |
| Milestone 1 implementation | Complete for approved resolved interactions; suspended Field interaction Deferred |
| Milestone 2 design | Complete — approved |
| Milestone 2 implementation | Complete for approved combat infrastructure and resolved interactions |
| M03–M07 design/implementation | Deferred; approved baseline/extension interfaces only |

This is a functional development alpha, not a complete playable match or final rulebook. No version bump to Alpha v0.01.2.

## K. Next task

**Milestone 3 — Soul Barrier Mechanics** is the next design milestone. Await owner approval before implementation. The current authorized work stops here.
