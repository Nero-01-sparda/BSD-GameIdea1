# Approval and implementation ledger

Project: Alpha v0.01.1 / Rules Revision 14. Code and tests, rather than approval alone, determine implementation status. Final verification counts are in [DEVELOPMENT_REPORT.md](DEVELOPMENT_REPORT.md).

| System | Design status | Implementation status | Evidence |
|---|---|---|---|
| Repository foundation, AGENTS and context | APPROVED | IMPLEMENTED | Configuration, GAME.md, documentation and src/ boundaries |
| Five factions, taxonomy, card/deck validation | APPROVED | IMPLEMENTED | cards.test.ts; exact names retained, actual affiliations 33 |
| Dual colours and Neutral eligibility | APPROVED | IMPLEMENTED | cards.test.ts |
| Independent Reiatsu and capacity constraints | APPROVED | IMPLEMENTED | resources-state.test.ts, lifecycle.test.ts |
| Character evolution, inherited effects, stable IDs | APPROVED | IMPLEMENTED | lifecycle.test.ts and integration scenarios |
| Equip attachment, retention, removal, effect-only transfer | APPROVED | IMPLEMENTED | lifecycle.test.ts and operation integration contracts |
| Field activation, mandatory compatible evolution, replacement, de-evolution | APPROVED | IMPLEMENTED for resolved interactions | lifecycle.test.ts; suspended evolution remains explicitly blocked |
| Parameterized Reiōkyū/Wahrwelt effect matrix | APPROVED targeting; values PROVISIONAL | IMPLEMENTED synthetic fixtures | matrix and integration tests; no production values |
| Attack eligibility/targets/suspension/sequential resolution | APPROVED | IMPLEMENTED | combat.test.ts |
| SP comparison, full-stack deletion and simple zero-SP checks | APPROVED | IMPLEMENTED for simple resolution | combat.test.ts and equal-SP integration |
| Blocking infrastructure | APPROVED | IMPLEMENTED | combat.test.ts; synthetic capability only |
| Counter infrastructure, no Reiatsu costs | APPROVED | IMPLEMENTED | schema/runtime tests; alternative suspension cost |
| Interruption, explicit redirection, dynamic Equip/Field effects | APPROVED | IMPLEMENTED | combat tests and integration contracts |
| Declarative effects, source tracking, registered handlers | APPROVED infrastructure | IMPLEMENTED | engine and operation tests |
| Source-free complex trigger ordering / forced turn ending | DEFERRED M04/M06 | NOT IMPLEMENTED | Structured deferred errors |
| Functional sandbox, card inspector, event log and debug tools | APPROVED | IMPLEMENTED | Browser tests |
| AI hidden-information boundary | APPROVED infrastructure | IMPLEMENTED interface only | playerView regression tests |
| Full AI, deck builder, production starters | DEFERRED | NOT IMPLEMENTED | Disabled/unavailable UI labels; no production data |
| Five-card Barrier baseline | APPROVED | IMPLEMENTED counts/hidden zones only | setup tests |
| Barrier checks and victory | DEFERRED M03 | NOT IMPLEMENTED | Explicit handoff test |
| Turn baseline | APPROVED baseline / PROVISIONAL sequence | IMPLEMENTED scaffolding only | End Turn tests; see assumptions |
| Full-hand mulligan | APPROVED baseline / exact procedure DEFERRED | NOT IMPLEMENTED | No action exposed |
| Complete keywords / priority / consolidated rulebook | DEFERRED M05–M07 | NOT IMPLEMENTED | Documentation and extensible registry |

M01 and M02 are implemented through their approved, resolved interactions. This does not assert full rules completeness for M03–M07. The next owner design task is M03 Soul Barrier Mechanics.
