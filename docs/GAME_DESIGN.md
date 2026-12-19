# Game Design

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §2 — Project identity

Project name: BLEACH TCG

Current version: Alpha v0.01.1

Latest approved rules revision: 14

Game category: Digital trading card game

Platform: Web browser

Initial target platform: Desktop browser, with architecture suitable for future mobile adaptation.

Development status: Early functional alpha.

Primary gameplay reference: Digimon Alysion.

Secondary gameplay reference: Official Digimon Trading Card Game.

Thematic reference: BLEACH.

This is a private fan-game development prototype. Do not imply official affiliation with BLEACH, its rights holders, Bandai or Digimon.

Use placeholder artwork and original interface assets during development. Do not automatically download or redistribute copyrighted card artwork or other protected assets.

## Specification §3 — Game concept

BLEACH TCG is a two-player digital trading card game featuring Characters, Supports and Spells inspired by the BLEACH universe.

Players construct 50-card decks, deploy Characters, evolve them into stronger forms, activate Support Cards, equip Characters with persistent Equip Spells, establish Field Spells and attack opposing Characters or the opposing player.

The game combines Digimon-inspired combat, evolution and Security mechanics with original systems including:

- Independent Reiatsu resources.
- Five thematic factions.
- Star-based Character progression.
- Dedicated battlefield capacities.
- Persistent Equip Spells.
- Evolving Field Spells.
- Dual-colour high-star Characters.
- Character-specific attributes, affiliations and traits.
- Soul Barrier mechanics.
- Alternative Counter costs.

The game should initially prioritize mechanical fidelity and functionality over presentation quality.

## Specification §4 — Gameplay design hierarchy

Use the following order of authority:

1. Explicitly approved BLEACH TCG design decisions.
2. Digimon Alysion mechanics where compatible.
3. Official Digimon TCG comprehensive rules where Alysion documentation is insufficient.
4. Documented technical implementation assumptions.
5. Future project-owner approval for unresolved gameplay decisions.

BLEACH-specific approved mechanics always override conflicting Digimon mechanics.

Do not introduce Digimon mechanics that have been explicitly removed from this project.

Where exact Alysion behavior cannot be verified, document the uncertainty.

Do not fabricate official references or claim that an unverified mechanic is confirmed.

Reference documentation:

- https://www.digimon-alysion.com/en/system/
- https://www.digimon-alysion.com/en/faq/02.php
- https://world.digimoncard.com/rule/

Record the version or retrieval date of any external rules reference actually consulted.

## Specification §13 — Initial game modes

The intended initial alpha will eventually support:

### Player versus AI

- Human player against a computer-controlled opponent.
- AI uses the same legal-action system as the human player.
- AI receives only information it is legally permitted to inspect.
- AI must not inspect hidden opponent cards.

### Sandbox mode

- Manual control of both players.
- Standard gameplay actions.
- Explicit unrestricted debugging tools.
- State inspection.
- Card insertion and removal for testing.
- Resource manipulation for testing.
- Combat scenario testing.

### Deck builder

- Create, edit and save decks.
- Filter cards by faction, colour, card type, star rating and classification.
- Validate deck size and copy restrictions.
- Inspect main, inherited and Soul Barrier effects.
- Support local persistence.

Complete AI and deck-builder implementation is outside the current milestone.

A minimal sandbox development interface may be implemented to verify approved rules.

## Specification §14 — Starter deck concept

The original alpha plan includes four starter decks inspired by official Digimon starter deck structures.

| Deck | Faction | Colour |
|---|---|---|
| ST-01 | Shinigami | Yellow |
| ST-02 | Hollow / Arrancar | Red |
| ST-03 | Quincy | Blue |
| ST-04 | Fullbringer | Green |

A fifth Reio Legacy starter deck is a possible future addition.

ST-05 is not yet approved.

Do not create complete production starter decks during this task.

Use synthetic test decks and clearly marked fixture cards.

## Specification §15 — Match foundation

Support the following baseline:

- Two players.
- Exactly 50 cards per standard deck.
- Initial hand of 5 cards.
- Initial Soul Barrier stack of 5 cards.
- Maximum four copies of the same card definition ID unless explicitly overridden.
- Full-hand mulligan baseline.
- First-player draw restriction baseline.
- No Origin Cards.
- No Digi-Egg Cards.
- No separate Origin deck.
- No breeding, raising, preparation or hatching mechanics.

Exact mulligan procedure, complete turn timing, Soul Barrier resolution and victory timing remain assigned to later milestones.

Do not introduce unapproved faction-purity restrictions.
