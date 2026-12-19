# Test Cases

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §60 — Testing strategy

Use unit tests for isolated mechanics.

Use integration tests for interactions between systems.

Use browser tests for important development interface workflows.

Tests must use deterministic fixture data.

Do not use unapproved production card abilities.

## Specification §61 — Milestone 1 acceptance tests

Verify:

### Taxonomy

- Five factions.
- Neutral is not a faction.
- Twelve attributes.
- Exact approved affiliation registry without duplicates.
- Sixteen traits.
- Empty classification fields permitted.
- Multiple classifications permitted.
- Invalid classifications rejected.
- Character classifications rejected on Supports and Spells.

### Colour identity

- Dual-colour Characters rejected below four stars.
- Dual-colour four-star Characters accepted.
- Dual-colour five-star Characters accepted.
- Three colours rejected.
- Duplicate colours rejected.
- Neutral plus faction colour rejected.
- Dual-colour cards match either colour.
- Hybrid remains independent.

### Reiatsu

- First player starts with 1.
- Second player starts with 2.
- Capacity increases each personal turn.
- Carryover capped at 1.
- Total Reiatsu capped at 10.
- No overspending.
- No negative Reiatsu.
- Zero Reiatsu does not automatically end the turn.

### Battlefield

- Seven Character slots.
- Five shared Support and Equip slots.
- One Field slot.
- Evolution does not consume another slot.
- Full-zone deployment restrictions.
- Position-independent gameplay.

### Equip

- Valid attachment requirements.
- Correct activation costs.
- Shared Support capacity.
- Multiple Equips permitted.
- Evolution retention.
- De-evolution retention.
- Character removal discards Equips.
- Equip removal leaves Character intact.
- Equip removal removes modifiers.
- Unauthorized transfer rejected.

### Field

- Neutral evolution rejected.
- Standalone evolution rejected.
- Eligible Field evolution accepted.
- Correct activation and evolution costs.
- Evolution draw.
- Mandatory compatible evolution.
- Replacement discards previous stack.
- Destruction discards entire stack.
- De-evolution restores main effects.
- Maximum two stages.

### Reio Legacy Fields

- Reiōkyū generic Black enhancement.
- Royal Guard-specific targeting.
- Direct Wahrwelt lacks generic bonus.
- Evolved Wahrwelt retains generic bonus.
- Sternritter-specific targeting.
- Black dual-colour eligibility.
- Affiliation versus trait distinction.
- No duplicate inherited modifiers.
- Field removal removes modifiers.

## Specification §62 — Milestone 2 acceptance tests

Verify:

### Attack eligibility

- Newly played Character cannot normally attack.
- Applicable immediate-attack test capability can override normal restrictions.
- Evolution preserves attack eligibility.
- Evolution preserves suspension.
- Effect-played Characters follow normal restrictions.
- Unsuspended eligible Characters may attack again.
- Suspended Characters cannot normally declare attacks.

### Attack targeting

- Opposing player is a legal standard target.
- Suspended opposing Character is legal.
- Unsuspended opposing Character is normally illegal.
- Support, Equip and Field targets are illegal.
- Opposing Characters do not inherently prevent player attacks.

### Suspension

- Attacker suspends on declaration.
- Failed attack does not automatically refund suspension.
- Eligible cards unsuspend during controller's Unsuspend Phase.
- Equip suspension is independent.
- Field suspension requires an applicable effect.
- Suspension does not inherently disable continuous modifiers.

### Battle

- Higher SP survives.
- Lower SP is deleted.
- Equal SP deletes both.
- No persistent damage.
- Current effective SP is used.
- Zero-SP rules-based deletion.
- Complete Character stack removal.
- Attached Equip removal.
- Battlefield slots released.

### Blocking

- Blocking ability required.
- Eligible blocker must be unsuspended.
- Blocking suspends the blocker.
- Blocking consumes no Reiatsu.
- Attack redirects correctly.
- Only one standard block.
- Existing target cannot block its own attack.
- Removed attacker cannot be blocked.

### Attack interruption

- Removing attacker prevents success.
- Remaining applicable attack timings are processed.
- Removing current Character target prevents success.
- No automatic redirection to player.
- Legal explicit redirection supported.
- Evolution does not inherently cancel attack.
- De-evolution does not inherently cancel attack.
- Unsuspension does not inherently cancel attack.
- Updated SP used at resolution.

### Counter

- Counter timing exists.
- Counter Reiatsu costs are prohibited.
- Suspension-based Counter fixture works.
- Counter does not deduct next-turn Reiatsu.
- No separate defensive resource.
- Deferred turn-ending behavior is explicitly identified.

### Equip and Field combat interactions

- Equip bonus remains during Character suspension.
- Equip removal updates effective SP.
- Field removal updates effective SP.
- Field evolution updates active effects.
- Ordinary Equip activation during attack is rejected.
- Ordinary Field activation during attack is rejected.
- Applicable explicit effect-driven operations are supported.

### Attack state machine

- Only one active attack.
- Invalid attack declarations do not mutate state.
- Sequential resolution.
- Correct transition through Counter and Block timing.
- Failed attacks reach appropriate completion timing.
- Player-targeted attacks hand off to deferred Soul Barrier subsystem.
- No unapproved Barrier resolution.

## Specification §63 — Integration scenarios

Create synthetic scenarios covering:

1. Character evolution followed by legal attack.
2. Newly played Character evolves but remains unable to attack.
3. Character attacks, becomes unsuspended and attacks again.
4. Equal-SP battle removes both stacks.
5. Character deletion removes multiple Equips.
6. Equip removal changes battle outcome.
7. Field removal changes battle outcome.
8. Blocker redirects a player attack.
9. Blocker redirects a Character attack.
10. Attacker removed during attack-trigger timing.
11. Target removed before battle.
12. Attacker evolves during attack.
13. Evolved Wahrwelt retains generic Black SP bonus.
14. Field de-evolution restores Royal Guard-specific effects.
15. Blue/Black Character qualifies for Black Field enhancement.
16. Suspension-based Counter without Reiatsu consumption.

Use deterministic fixture values.


## Executable coverage map

Implementation evidence is separate from design approval:

| Suite | Coverage |
|---|---|
| `tests/unit/cards.test.ts` | Exact registries, classification/colour restrictions, logical targeting, Human eligibility, frozen definitions, card costs, no Counter Reiatsu, 50-card deck/copy validation |
| `tests/unit/resources-state.test.ts` | Resource formula and invalid inputs, no overspending/automatic end, independent turn refresh, seeded setup/replay, hidden-information view, debug boundary |
| `tests/unit/lifecycle.test.ts` | Capacity, Character evolution/de-evolution, Equip lifecycle, Field cost/evolution/replacement, Reio effect matrix and affiliation-vs-trait targeting |
| `tests/unit/combat.test.ts` | Eligibility, targeting, SP/deletion, Counter and blocking, sequential timing, interruption/evolution, source changes, no artificial unusable Counter window |
| `tests/integration/scenarios.test.ts` | All 16 numbered specification scenarios, plus explicit redirection, transfer, combat Field evolution and capacity-preserving effect activation |
| `tests/integration/replay.test.ts` | 45-transition replays across three seeds; card conservation, capacity, valid resources, attachments and serialization |
| `tests/e2e/sandbox.spec.ts` | Eight browser workflows: inspection, combat/pass, Counter/block, Field evolution, deferred Barrier, filters/persistence, debug errors and viewport layouts |

The source document's claimed affiliation count is contradicted by its exact list. Tests preserve all **33 named identifiers**; no name is invented or removed. Deferred production keywords, Barrier checks, full mulligan sequencing and complex effect priority intentionally have no invented behavior to test. Unsupported boundaries are asserted as deferred errors or explicit handoffs.
