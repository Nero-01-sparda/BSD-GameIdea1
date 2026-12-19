# Decisions

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §32 — Milestone 1 decision register

Record the following in docs/DECISIONS.md.

| ID | Approved decision |
|---|---|
| TX01 | Black faction named Reio Legacy |
| TX02 | Unlimited distinct attributes |
| TX03 | Unlimited distinct affiliations |
| TX04 | Unlimited distinct traits |
| TX05 | All three fields supported; values optional |
| TX06 | Match any applicable classification |
| TX07 | Neutral Supports and all Spell subtypes |
| TX08 | Neutral cards permitted in any deck |
| TX09 | No additional Neutral card limit |
| TX10 | Card-specific activation requirements |
| TX11 | Grey Neutral identity; not a faction |
| TX12 | Dual-colour support in initial alpha |
| TX13 | Maximum two colours |
| TX14 | Dual-colour cards count as both |
| TX15 | Hybrid independent; dual colours restricted to 4–5 stars |
| TX16 | Standard Reiatsu costs |
| TX17 | Reiōkyū inherits generic Black SP enhancement |
| TX18 | Royal Guard effect replaced by Sternritter effect |
| TX19 | De-evolution restores underlying main effects |
| TX20 | Black + Royal Guard or Black + Sternritter |
| TX21 | Eligibility based on colour/faction and affiliation |
| TX22 | Multiple affiliations satisfy applicable targeting |
| TX23 | Black dual-colour cards qualify |
| TX24 | Direct Wahrwelt has Sternritter effect only |
| TX25 | Affiliation-specific effects target Characters only |

Also document the approved Reiatsu, battlefield, Equip and Field decision series.

## Specification §48 — Milestone 2 decision register

Record all decisions in docs/DECISIONS.md and docs/COMBAT.md.

| ID | Approved rule |
|---|---|
| CB01 | Normal summoning restriction |
| CB02 | Evolution preserves eligibility |
| CB03 | Effect-played Characters follow normal restrictions |
| CB04 | No universal attack-count limit |
| CB05 | Player or suspended opposing Character |
| CB06 | Opposing Characters do not inherently prevent player attacks |
| CB07 | Suspend upon declaration |
| CB08 | Unsuspend during controller's Unsuspend Phase |
| CB09 | Equip and Field suspension permitted by printed effects |
| CB10 | Compare effective SP |
| CB11 | Lower SP deleted |
| CB12 | Equal SP deletes both |
| CB13 | No persistent battle damage |
| CB14 | Zero-SP rules-based deletion |
| CB15 | Delete complete stack and attached Equips |
| CB16 | Blocking ability required |
| CB17 | Suspend to block; no Reiatsu |
| CB18 | One standard block per attack |
| CB19 | Removed attacker prevents attack success |
| CB20 | Removed target prevents success unless legally redirected |
| CB21 | State changes do not inherently cancel attacks |
| CB22 | Official first-player attack eligibility |
| CB23 | Official second-player attack eligibility |
| CB24 | Sequential attack resolution |
| CB25 | Non-Reiatsu Counter costs and alternative mechanics |
| CB26 | Equip effects remain active during suspension |
| CB27 | Dynamic Field modifiers |
| CB28 | Combat-time Equip and Field changes require explicit effects |


## Foundation series and implementation decisions

Design approval and implementation are tracked separately in [the ledger](IMPLEMENTATION.md). The following are technical cross-reference labels for approved source sections, not new owner decision IDs:

- Reiatsu (§25): independent pools, personal-turn growth, cap 10, temporary carry at most 1, second-player first-turn +1, no overspending, no attack/block cost, zero does not end turns. Counter never spends or borrows Reiatsu.
- Battlefield (§26): seven Character stacks, five shared Support/Equip slots, one Field stack; no lanes; hidden decks/hands/Barriers; no automatic discard to free capacity.
- Equip EQ01–EQ10: see the exact approved table in [EQUIP_RULES.md](EQUIP_RULES.md). Attach to stable stacks; no standard transfer or Equip evolution. Independent suspension; continuous effects remain unless printed otherwise.
- Field (§29–31): independent one-stack zone, maximum two cards, base 2, advanced direct 4, evolution 2, compatible evolution mandatory, draw only on successful evolution, complete replacement discard. Standalone cost 2 is provisional. Suspended evolution inheritance is unresolved and blocked.
- Revision 13/14 supersedes the Revision 12 blanket first-player prohibition; use official normal summoning restriction plus explicit ability exception. Verified reference: [REFERENCES.md](REFERENCES.md).
- Specification correction: preserve all 33 explicitly listed affiliations; source arithmetic says 32. This changes the claimed count, not registry membership.

No unapproved production abilities, full Soul Barrier rules or later milestones were added. Technical assumptions are recorded in [KNOWN_ISSUES.md](KNOWN_ISSUES.md).
