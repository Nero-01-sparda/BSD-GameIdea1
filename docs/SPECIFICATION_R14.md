# BLEACH TCG
## Alpha v0.01.1 — Master Development Specification
### Project Foundation + Milestone 1 + Milestone 2
### Approved Rules Revision 14

---

# PART A — PROJECT FOUNDATION

## 1. Role and development objective

Act as the lead software architect, game systems developer, trading card game rules engineer, frontend developer and quality assurance engineer for the BLEACH TCG project.

Your task is to establish or update the complete development repository for a browser-based BLEACH-inspired trading card game.

Implement the approved game concept, foundational systems and combat mechanics through Rules Revision 14.

The current development scope includes:

- Project architecture and repository setup.
- Permanent Markdown documentation.
- Game rules engine.
- Card data architecture.
- Milestone 1: Foundational Rules, Factions and Taxonomy.
- Milestone 2: Combat and Attack Mechanics.
- Functional development interface.
- Automated testing.
- Infrastructure for future milestones.

Do not prematurely implement unapproved gameplay rules.

The project owner will approve subsequent gameplay specifications milestone by milestone.

---

## 2. Project identity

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

---

## 3. Game concept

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

---

## 4. Gameplay design hierarchy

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

---

## 5. Repository inspection

Before implementation:

1. Inspect the current repository.
2. Identify whether it is empty or already contains development work.
3. Read existing AGENTS.md and Markdown documentation.
4. Inspect package configuration, source files, tests and Git status.
5. Identify conflicts with this specification.
6. Preserve compatible existing functionality.
7. Prepare a concise implementation plan.
8. Proceed with implementation unless a genuine blocker requires clarification.

Do not unnecessarily recreate the repository.

Do not overwrite unrelated user changes.

Do not remove existing features solely because they are outside the current milestone.

Where an existing mechanic conflicts with an approved decision, update it and document the migration.

---

## 6. Technology stack

Preferred technology stack:

- React.
- TypeScript with strict type checking.
- Vite.
- Zustand for appropriate application state management.
- Tailwind CSS.
- Vitest.
- Playwright.
- Local storage for appropriate local persistence.

Use the existing technology stack if it already satisfies the project requirements.

Avoid unnecessary dependencies.

Maintain a framework-independent game engine.

The game engine must not depend on React components or browser-specific UI state.

---

## 7. Architectural principles

Implement the following architectural principles:

- Deterministic gameplay state transitions.
- Serializable game states.
- Seeded random-number generation.
- Stable card definition identifiers.
- Unique runtime card instance identifiers.
- Stable battlefield stack identifiers.
- Immutable card definitions.
- Separate mutable runtime state.
- Typed game actions.
- Centralized legal-action validation.
- Modular effect handlers.
- Explicit action-resolution stages.
- Reusable targeting predicates.
- Event-driven gameplay logging.
- Clear separation of engine, UI and data.
- Testable resource calculations.
- Explicit hidden-information boundaries.
- Extensible future AI interfaces.

The game engine is the authoritative source of gameplay legality.

The UI must never independently override normal game rules.

---

# PART B — REPOSITORY AND GAME FILES

## 8. Recommended repository structure

Create or adapt the repository toward the following structure.

Preserve existing conventions where appropriate.

```text
bleach-tcg/
├── AGENTS.md
├── README.md
├── GAME.md
├── CHANGELOG.md
├── package.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
│
├── docs/
│   ├── GAME_DESIGN.md
│   ├── RULES.md
│   ├── ARCHITECTURE.md
│   ├── CARD_SCHEMA.md
│   ├── FACTIONS.md
│   ├── TAXONOMY.md
│   ├── REIATSU.md
│   ├── BATTLEFIELD.md
│   ├── EVOLUTION.md
│   ├── EQUIP_RULES.md
│   ├── FIELD_RULES.md
│   ├── COMBAT.md
│   ├── SOUL_BARRIER.md
│   ├── TURN_STRUCTURE.md
│   ├── KEYWORDS.md
│   ├── EFFECT_RESOLUTION.md
│   ├── CARD_MAPPING.md
│   ├── UI_DESIGN.md
│   ├── DECISIONS.md
│   ├── ROADMAP.md
│   ├── TEST_CASES.md
│   ├── KNOWN_ISSUES.md
│   ├── REFERENCES.md
│   │
│   └── milestones/
│       ├── M01_FOUNDATIONS.md
│       ├── M02_COMBAT.md
│       ├── M03_SOUL_BARRIER.md
│       ├── M04_TURN_STRUCTURE.md
│       ├── M05_KEYWORDS.md
│       ├── M06_EFFECT_RESOLUTION.md
│       └── M07_RULEBOOK.md
│
├── src/
│   ├── app/
│   ├── engine/
│   │   ├── core/
│   │   ├── actions/
│   │   ├── validation/
│   │   ├── state/
│   │   ├── resources/
│   │   ├── zones/
│   │   ├── cards/
│   │   ├── taxonomy/
│   │   ├── evolution/
│   │   ├── equipment/
│   │   ├── fields/
│   │   ├── combat/
│   │   ├── effects/
│   │   ├── turns/
│   │   ├── barriers/
│   │   ├── targeting/
│   │   ├── events/
│   │   └── rng/
│   │
│   ├── data/
│   │   ├── factions/
│   │   ├── taxonomy/
│   │   ├── cards/
│   │   ├── fields/
│   │   ├── decks/
│   │   └── fixtures/
│   │
│   ├── features/
│   │   ├── battlefield/
│   │   ├── card-inspector/
│   │   ├── sandbox/
│   │   ├── deck-builder/
│   │   └── match/
│   │
│   ├── components/
│   ├── stores/
│   ├── types/
│   ├── utils/
│   └── assets/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── fixtures/
│   └── e2e/
│
└── public/
    └── assets/
        └── placeholders/
```

This is a recommended organization, not a requirement to create unnecessary empty modules.

Future features may be represented through documentation and explicit extension interfaces until their milestones are approved.

---

# PART C — PERMANENT MARKDOWN DOCUMENTATION

## 9. Documentation system

Establish a permanent documentation system that remains authoritative throughout development.

Every gameplay document must distinguish between:

- APPROVED: Finalized gameplay decisions.
- PROVISIONAL: Working assumptions awaiting approval.
- DEFERRED: Mechanics assigned to future milestones.
- IMPLEMENTED: Verified repository functionality.
- NOT IMPLEMENTED: Approved or planned functionality not yet present.

Design approval and implementation status must be tracked separately.

Do not mark an approved design as implemented without verifying actual code.

Avoid maintaining contradictory copies of rules across multiple documents.

Use a canonical rules location for each mechanic and cross-reference it elsewhere.

---

## 10. AGENTS.md

Create a permanent root-level AGENTS.md containing instructions for all future Codex sessions.

It must require future agents to:

1. Read GAME.md.
2. Read docs/RULES.md.
3. Read docs/DECISIONS.md.
4. Read docs/ROADMAP.md.
5. Read the relevant milestone documentation.
6. Inspect existing code before making changes.
7. Preserve approved rules.
8. Avoid unapproved gameplay decisions.
9. Implement gameplay logic in the engine rather than the UI.
10. Maintain deterministic state transitions.
11. Add regression tests for gameplay changes.
12. Update documentation when behavior changes.
13. Report actual test results.
14. Disclose blockers and implementation assumptions.
15. Never advance to another milestone without approval.

AGENTS.md must also establish that a later explicitly approved decision supersedes an earlier conflicting proposal.

---

## 11. GAME.md

Create GAME.md as the central project context document.

It must contain:

- Project identity.
- Game concept.
- Target platform.
- Design philosophy.
- Gameplay references.
- Current version.
- Latest rules revision.
- Approved milestone status.
- Current implementation status.
- Core game systems.
- Faction overview.
- Card-type overview.
- Development priorities.
- Links to detailed Markdown documentation.
- Deferred features.
- Instructions for continuing development.

GAME.md should allow a future Codex session to understand the project without requiring the entire historical conversation.

---

## 12. Documentation responsibilities

Create or update the following files.

| File | Responsibility |
|---|---|
| README.md | Installation, development commands and project overview |
| GAME_DESIGN.md | Overall game design and long-term vision |
| RULES.md | Consolidated approved gameplay rules |
| ARCHITECTURE.md | Software architecture and engine boundaries |
| CARD_SCHEMA.md | Card definitions and runtime card structures |
| FACTIONS.md | Factions and colour identity |
| TAXONOMY.md | Attributes, affiliations and traits |
| REIATSU.md | Resource calculations |
| BATTLEFIELD.md | Zones, capacities and visibility |
| EVOLUTION.md | Character and Field evolution |
| EQUIP_RULES.md | Equip attachment lifecycle |
| FIELD_RULES.md | Field activation, replacement and evolution |
| COMBAT.md | Approved CB01–CB28 decisions |
| SOUL_BARRIER.md | Approved baseline and deferred Milestone 3 rules |
| TURN_STRUCTURE.md | Approved baseline and deferred Milestone 4 rules |
| KEYWORDS.md | Future keyword registry and status |
| EFFECT_RESOLUTION.md | Effect infrastructure and unresolved timing |
| CARD_MAPPING.md | Future Digimon-to-BLEACH adaptation methodology |
| UI_DESIGN.md | Alysion-inspired functional interface |
| DECISIONS.md | Permanent design decision register |
| ROADMAP.md | Version and milestone tracking |
| TEST_CASES.md | Gameplay acceptance criteria |
| KNOWN_ISSUES.md | Blockers, assumptions and unresolved interactions |
| REFERENCES.md | Verified external references |
| CHANGELOG.md | Versioned implementation history |

Do not invent approved content for deferred milestones.

---

# PART D — CORE GAME CONCEPT

## 13. Initial game modes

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

---

## 14. Starter deck concept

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

---

## 15. Match foundation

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

---

# PART E — MILESTONE 1: FOUNDATIONAL RULES

## 16. Factions

Implement exactly five primary factions.

| Faction | Colour |
|---|---|
| Shinigami | Yellow |
| Hollow / Arrancar | Red |
| Quincy | Blue |
| Fullbringer | Green |
| Reio Legacy | Black |

Neutral uses grey and is not a sixth faction.

Suggested interface colours:

- Yellow: #EAB308
- Red: #DC2626
- Blue: #2563EB
- Green: #16A34A
- Black: #18181B
- Neutral grey: #94A3B8

The exact interface palette is a technical presentation choice and may be adjusted for accessibility.

---

## 17. Card types

Implement exactly three primary card types:

- Character.
- Support.
- Spell.

Spell subtypes:

- Technique.
- Equip.
- Field.

Technique is not a separate primary card type.

Neutral Character Cards are not permitted in the initial alpha.

Neutral Supports and all three Neutral Spell subtypes are permitted.

Neutral cards may be included in any deck without additional Neutral-specific copy limits.

---

## 18. Card data model

Separate immutable card definitions from mutable runtime card instances.

Common card properties should support:

- Definition ID.
- Runtime instance ID.
- Name.
- Card type.
- Spell subtype.
- Colour identities.
- Faction identities.
- Neutral status.
- Play or activation cost.
- Main effects.
- Soul Barrier effects.
- Artwork reference.
- Card number.
- Set identifier.
- Rarity.
- Rules metadata.

Character-specific properties:

- Character identity.
- Form.
- Star rating.
- Printed SP.
- Attributes.
- Affiliations.
- Traits.
- Evolution requirements.
- Evolution cost.
- Inherited effects.
- Applicable abilities.

Equip-specific properties:

- Attachment requirements.
- Attachment target.
- Persistent effects.
- Suspension capability where specified.
- Attachment lifecycle.

Field-specific properties:

- Evolution stage.
- Evolution compatibility.
- Evolution cost.
- Inherited effects.
- Suspension capability where specified.

Support and Spell Cards may reference Character classifications through their effects but cannot possess Character classifications themselves.

---

## 19. Character progression

Implement the approved star system.

| Stars | Classification | Direct play cost | Evolution cost |
|---|---|---|---|
| 1 | Rookie | 1 | None |
| 2 | Champion | 3–4 | 2–3 |
| 3 | Mega | 5–6 | 3–4 |
| 4 | Ultimate | 7–8 | 4–5 |
| 5 | Reawakening | Prohibited | 6–7 |

Mega preceding Ultimate is intentional.

Five-star Characters cannot be directly played through standard play actions.

Future explicit special summoning effects remain deferred.

### Provisional SP balancing guidelines

| Stars | SP range | Reference SP |
|---|---|---|
| 1 | 1,000–3,000 | 2,000 |
| 2 | 4,000–6,000 | 5,000 |
| 3 | 6,000–9,000 | 8,000 |
| 4 | 10,000–13,000 | 12,000 |
| 5 | 13,000–16,000 | 15,000 |

These are provisional balancing guidelines, not hard validation limits.

---

## 20. Attributes

Implement exactly twelve approved attributes.

1. Human
2. Spiritual
3. Shinigami
4. Hollow
5. Arrancar
6. Quincy
7. Fullbring
8. Hybrid
9. Artificial Soul
10. Beast
11. Primordial
12. Divine

Do not retain Soul or Zanpakutō Spirit as attributes.

### Human restrictions

The Human attribute may be assigned to eligible forms of:

- Ichigo Kurosaki.
- Yasutora Sado.
- Orihime Inoue.
- Uryū Ishida.
- Fullbringer characters.

Do not introduce ordinary human Characters such as Tatsuki, Keigo or Mizuiro.

Human is not a separate faction or dedicated deck archetype.

---

## 21. Affiliations

Implement the following approved affiliations.

### Shinigami

- Shinigami
- Gotei 13
- Squad 1
- Squad 2
- Squad 3
- Squad 4
- Squad 5
- Squad 6
- Squad 7
- Squad 8
- Squad 9
- Squad 10
- Squad 11
- Squad 12
- Squad 13
- Onmitsukidō
- Kidō Corps
- Royal Guard
- Visored
- Urahara Shop
- Substitute Shinigami

### Hollow / Arrancar

- Hollow
- Arrancar
- Espada
- Fracción
- Privaron Espada

### Quincy

- Quincy
- Sternritter
- Schutzstaffel

### Fullbringer

- Fullbringer
- Xcution

### Additional Reio Legacy affiliations

- Soul King
- Soul King Fragments

Royal Guard and Schutzstaffel are shared affiliation identifiers and must not be duplicated.

### Registry count

The approved list contains 32 unique affiliations:

- Shinigami group: 20.
- Hollow / Arrancar group: 5.
- Quincy group: 3.
- Fullbringer group: 2.
- Additional Reio Legacy group: 2.

Derive the registry count from the actual approved list.

Do not add an affiliation merely to satisfy a previously incorrect count.

Removed affiliations must not remain active taxonomy entries.

These include Central 46, Noble Houses, noble clans, Exequias, Las Noches, Aizen's Army, Tres Bestias, Wandenreich, Soldat, Jagdarmee, Ishida Family, Lichtreich, Yhwach's Followers, Ichigo's Allies, Kurosaki Family, Karakura Town, Shinigami affiliated, Quincy affiliated and Royal Palace.

Removal from the affiliation registry does not prohibit these names from appearing as card names or lore.

---

## 22. Traits

Implement exactly sixteen traits.

1. Captain
2. Lieutenant
3. Seated Officer
4. Former Captain
5. Menos
6. Gillian
7. Adjuchas
8. Vasto Lorde
9. Espada
10. Former Espada
11. Fracción
12. Sternritter
13. Grand Master
14. Royal Guard
15. Soul King Fragment
16. Soul King Candidate

Do not introduce transformation, elemental or combat-ability trait categories.

Represent Shikai, Bankai, Resurrección, Segunda Etapa, Vollständig and other forms through card identity and evolution metadata.

Attributes, affiliations and traits are distinct namespaces.

---

## 23. Classification rules

Approved taxonomy behavior:

- Character Cards may possess unlimited distinct attributes.
- Character Cards may possess unlimited distinct affiliations.
- Character Cards may possess unlimited distinct traits.
- All three classification fields are supported.
- Values are optional.
- Empty classification arrays are valid.
- Duplicate identifiers are invalid.
- Unknown identifiers are invalid.
- Effects match any applicable classification.
- Classification values must be explicitly assigned.
- Do not automatically infer classifications from faction.
- Support and Spell Cards do not possess Character classifications.

Implement reusable targeting predicates supporting logical AND, OR and NOT.

---

## 24. Dual-colour cards

Only four-star and five-star Character Cards may possess two colours.

Rules:

- Maximum two distinct colours.
- One-star through three-star Characters are single-colour.
- Four-star and five-star Characters may be single-colour or dual-colour.
- Dual-colour cards count as both colours.
- Standard Reiatsu costs apply.
- No additional universal colour activation requirement.
- Hybrid attribute and dual-colour identity are independent.
- Support and Spell Cards are single-colour or Neutral.
- Neutral cannot be combined with a faction colour.

Cross-faction archetypes:

- Visored: Yellow/Red.
- Soul King: Black/Blue.
- Royal Guard: Black/Yellow.
- Ichigo: Case-by-case.
- Schutzstaffel: Case-by-case.

Gerard and Pernida may receive eligible Blue/Black variants.

Lille, Uryū and Askin remain Blue.

Do not automatically assign dual colours to all members of an archetype.

---

## 25. Reiatsu resource system

Implement independent Reiatsu resources for each player.

Do not implement a shared Memory Gauge.

Rules:

- Base capacity starts at 1.
- Base capacity increases by 1 each personal turn.
- Maximum base capacity is 10.
- Reiatsu refreshes at the beginning of the player's turn.
- Maximum unused carryover is 1.
- Carryover is temporary and non-cumulative.
- Total available Reiatsu cannot exceed 10.
- Second player receives 1 additional Reiatsu on their first personal turn only.
- No Coin card.
- No negative Reiatsu.
- No overspending.
- No resource transfer between players.
- Zero Reiatsu does not automatically end the turn.
- Standard attacks consume no Reiatsu.
- Standard blocking consumes no Reiatsu.
- Players manually end their turns unless an applicable card effect ends the turn.

Formula:

```text
baseCapacity = min(personalTurnNumber, 10)

carryover = min(previousUnusedReiatsu, 1)

firstTurnBonus =
    1 if second player and first personal turn
    0 otherwise

availableReiatsu =
    min(baseCapacity + carryover + firstTurnBonus, 10)
```

Counter effects must not consume Reiatsu.

Exact turn-phase ordering remains deferred.

---

## 26. Battlefield

Each player has:

| Zone | Capacity |
|---|---|
| Character Zone | 7 Character stacks |
| Support Zone | 5 combined Supports and Equips |
| Field Zone | 1 Field stack |

Total dedicated battlefield slots: 13 per player.

Additional zones:

- Deck.
- Hand.
- Soul Barrier.
- Discard Pile.
- Temporary Resolution Zone.

Rules:

- Character positioning has no mechanical significance.
- No lanes or adjacency.
- Evolution stacks occupy one slot.
- Equips occupy Support slots.
- Full Character Zone prevents additional deployment but not evolution.
- Full Support Zone prevents additional standard Support or Equip deployment.
- Do not automatically discard existing cards to free slots.
- No fixed hand-size limit.
- No fixed Character evolution-source limit.
- Deck, Hand and face-down Soul Barrier information is hidden from the opponent.

---

## 27. Character evolution

Implement stable Character evolution stacks.

Rules:

- New Character becomes the top card.
- Underlying Characters become evolution sources.
- Successful standard evolution draws one card.
- Top card provides main effects.
- Underlying cards provide applicable inherited effects.
- Evolution retains stable stack identity.
- Evolution retains suspension state.
- Evolution retains existing attack eligibility.
- Evolution retains attached Equips.
- Evolution does not occupy an additional Character slot.
- De-evolution exposes the underlying Character.
- De-evolution retains attached Equips.

Support configurable evolution requirements.

Exact production evolution chains and special summoning methods remain deferred.

---

## 28. Equip Spell rules

Implement EQ01–EQ10.

| Decision | Rule |
|---|---|
| EQ01 | No individual Equip limit beyond shared Support capacity |
| EQ02 | Card-specific attachment compatibility |
| EQ03 | Discard attached Equips when their Character leaves the battlefield |
| EQ04 | Transfer only through applicable card effects |
| EQ05 | Retain during Character de-evolution |
| EQ06 | Variable activation cost of 1–4 Reiatsu |
| EQ07 | Retain during Character evolution |
| EQ08 | Equips cannot evolve |
| EQ09 | Equips occupy Support slots |
| EQ10 | Destroying an Equip leaves its Character intact |

Additional approved combat interactions:

- Equips have independent suspension state when required by their printed effects.
- Character suspension does not automatically suspend attached Equips.
- Equip effects remain active during Character suspension unless otherwise specified.
- Equip suspension does not inherently disable continuous effects.
- Equip removal immediately removes its applicable modifiers.
- Equips do not possess SP.
- Equips are not standard attack targets.

Attach Equips to stable Character stack identities.

Controller-change interactions remain deferred.

---

## 29. Field Spell rules

Each player controls one independent Field stack.

Field classifications:

- Neutral standalone Field.
- Faction standalone Field.
- Faction base evolvable Field.
- Faction advanced Field.

Rules:

- Neutral Fields cannot evolve.
- Standalone Fields cannot evolve.
- Maximum Field evolution depth is two cards.
- Base Field activation cost: 2 Reiatsu.
- Advanced Field direct activation cost: 4 Reiatsu.
- Field evolution cost: 2 Reiatsu.
- Standalone activation cost of 2 is a working default.
- Successful Field evolution draws one card.
- Field activation and evolution may occur multiple times in a turn if legal.
- No universal matching-colour Character requirement.
- If compatible evolution is available, use evolution instead of replacement.
- Otherwise, a new Field replaces the existing Field.
- Replacement discards the complete previous Field stack.
- Replacement does not grant an evolution draw.
- Replacement is not automatically destruction.
- Field deletion discards the complete stack.
- Field de-evolution restores the underlying Field's main effects.
- Field de-evolution does not grant an evolution draw.
- Field Cards may suspend when specified by their printed effects.
- Field suspension does not inherently disable continuous effects.

Suspension-state inheritance during Field evolution remains unresolved.

Do not silently finalize that interaction.

---

## 30. Field registry

### Approved Neutral Fields

- Valley of Screams.
- Garganta.
- Dangai.
- Hell.

### Approved standalone faction Fields

- Muken — Shinigami.
- Schatten Bereich — Quincy.

### Approved evolution paths

- Silbern → Wandenreich.
- Reiōkyū → Wahrwelt.

### Provisional evolution concepts

- Soul Society → Seireitei.
- Hueco Mundo → Las Noches.
- Xcution Headquarters → Undetermined.

Do not invent the advanced Fullbringer Field.

Do not create final production abilities for these Fields.

---

## 31. Reiōkyū and Wahrwelt

### Reiōkyū

Faction: Reio Legacy.

Colour: Black.

Direct activation cost: 2.

Main effects:

- Generic SP enhancement for eligible Black Characters.
- Specialized effect for Black Characters with Royal Guard affiliation.

Inherited effect:

- Generic Black SP enhancement only.

### Wahrwelt

Faction: Reio Legacy.

Colour: Black.

Direct activation cost: 4.

Evolution cost: 2.

Evolution source: Reiōkyū.

Main effect:

- Specialized effect for Black Characters with Sternritter affiliation.

### Effect matrix

| Effect | Reiōkyū | Direct Wahrwelt | Evolved Wahrwelt |
|---|---|---|---|
| Generic Black SP bonus | Yes | No | Yes |
| Royal Guard effect | Yes | No | No |
| Sternritter effect | No | Yes | Yes |
| Evolution draw | No | No | Yes |

Rules:

- Black dual-colour Characters qualify as Black.
- Affiliation-specific effects target Characters only.
- Use affiliation identifiers rather than similarly named traits.
- Blue-only Sternritter do not qualify for Black Sternritter effects.
- Yellow-only Royal Guard do not qualify for Black Royal Guard effects.
- Characters possessing multiple affiliations satisfy applicable requirements.
- De-evolution restores Reiōkyū's main effects.
- Prevent duplicated inherited SP modifiers.
- Recalculate all modifiers when Field state changes.

Exact SP values and specialized abilities are not approved.

Use parameterized effects and synthetic test fixtures.

---

## 32. Milestone 1 decision register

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

---

# PART F — MILESTONE 2: COMBAT AND ATTACK MECHANICS

## 33. Combat philosophy

Implement Digimon Alysion-inspired combat using official Digimon TCG rules for detailed interactions.

SP is the sole standard combat comparison statistic.

Do not introduce:

- Health pools.
- Persistent battle damage.
- Separate attack and defence values.
- Faction-based damage multipliers.
- Universal blocking.
- Standard attack Reiatsu costs.
- Lane-based combat.

---

## 34. Attack eligibility

Implement CB01–CB06.

### CB01 — Newly played Characters

Characters cannot normally attack during the turn they are played.

Explicit applicable abilities may override this restriction.

### CB02 — Evolution

Evolution preserves existing attack eligibility and suspension state.

Evolution does not automatically remove summoning restrictions.

### CB03 — Effect-played Characters

Characters played through card effects follow normal summoning restrictions unless an applicable effect overrides them.

### CB04 — Attack frequency

No universal once-per-turn attack limit.

An eligible Character may attack again after becoming unsuspended.

### CB05 — Legal targets

Standard attack targets:

- Opposing player.
- Suspended opposing Character.

Unsuspended opposing Characters are not standard legal targets.

Supports, Equips and Fields are not standard legal attack targets.

### CB06 — Player attacks

Opposing Characters do not inherently prevent attacks against their controller.

Defensive interception requires an applicable ability.

---

## 35. Suspension

Implement CB07–CB09.

### CB07 — Attack suspension

Suspend the attacker immediately upon legal attack declaration.

Do not automatically refund suspension if the attack fails.

### CB08 — Unsuspension

Eligible persistent cards normally unsuspend during their controller's Unsuspend Phase.

Exact ordering with other turn operations remains deferred.

### CB09 — Persistent card suspension

| Card type | Suspension |
|---|---|
| Character | Standard combat and applicable effects |
| Support | Applicable effects |
| Equip | When specified by card effects |
| Field | When specified by card effects |
| Technique | Not applicable |

Equip suspension is independent of attached Character suspension.

Suspension does not inherently disable continuous effects.

Do not allow unrestricted manual suspension of cards without a legal action or applicable effect.

---

## 36. SP calculation

Implement CB10.

Combat compares current effective SP.

Effective SP must be derived from:

```text
Printed SP
+ Applicable Character modifiers
+ Applicable Support modifiers
+ Applicable Equip modifiers
+ Applicable Field modifiers
+ Applicable inherited modifiers
+ Applicable temporary modifiers
- Applicable SP reductions
```

Support continuous recalculation.

Do not permanently modify printed SP.

Do not lock SP at attack declaration.

Removing an effect source removes its contribution.

Avoid duplicated modifiers and stale cached values.

---

## 37. Character battle resolution

Implement CB11–CB15.

### CB11 — Unequal SP

The lower-SP Character is deleted.

The higher-SP Character survives.

### CB12 — Equal SP

Both Characters are deleted simultaneously.

### CB13 — Persistent damage

No persistent battle damage.

A surviving Character does not lose SP merely because it participated in battle.

### CB14 — Zero-SP deletion

Characters reaching zero or negative effective SP are subject to rules-based deletion.

Implement a state-based deletion mechanism.

The exact ordering of checks within complex effect chains remains deferred to Milestone 6.

### CB15 — Character stack deletion

Deleting a Character removes the complete Character evolution stack.

Discard all underlying evolution sources.

Discard attached Equips according to approved Equip rules.

Release the occupied Character and Support slots.

Distinguish:

- Battle deletion.
- Effect deletion.
- Rules-based deletion.
- Non-deletion zone movement.
- De-evolution.

Do not treat all battlefield removal as deletion.

---

## 38. Blocking

Implement CB16–CB18.

### CB16 — Blocking availability

Only Characters with an applicable blocking ability may block.

### CB17 — Blocking cost

Standard blocking requires an eligible unsuspended Character to suspend.

No standard Reiatsu cost.

### CB18 — Blocking targets

One standard block per attack.

Blocking may redirect:

- Attacks against the defending player.
- Attacks against a defending Character.

The blocking Character becomes the current attack target.

Additional standard restrictions:

- A Character unable to suspend cannot perform a standard block.
- The existing Character target cannot block its own incoming attack.
- A second standard block cannot occur during the same attack.
- Standard blocking cannot occur after the attacker leaves the battlefield.

Implement the blocking infrastructure.

The comprehensive Blocker keyword definition remains assigned to Milestone 5.

---

## 39. Attack interruption

Implement CB19–CB21.

### CB19 — Attacker removed

If the attacking Character leaves the battlefield, the attack cannot succeed.

Do not automatically skip all remaining attack timings.

Process applicable remaining timing events before completing the attack.

### CB20 — Character target removed

If the current Character target leaves the battlefield, the attack cannot succeed against that target.

An applicable legal redirection effect may change the target.

Do not automatically redirect the attack to the opposing player.

### CB21 — State changes

An attack does not inherently fail because:

- The attacker evolves.
- The attacker de-evolves.
- The defender evolves.
- The defender de-evolves.
- The attacker becomes unsuspended.
- The defender becomes unsuspended.
- SP changes.
- An Equip is removed.
- A Field changes.

Reference stable Character stack identities.

Use current effective SP when battle resolves.

A Character that leaves and later re-enters the battlefield must not automatically inherit the identity of its previous stack.

---

## 40. Initial-turn attack restrictions

Implement CB22 and CB23 using official Digimon TCG attack eligibility.

Normal summoning restrictions apply.

Applicable explicit immediate-attack abilities may permit attacks where allowed by the official baseline.

Do not introduce a blanket first-player first-turn attack prohibition merely because it was proposed in Revision 12.

Revision 13 superseded that proposal with the official Digimon rules baseline.

Record the exact verified reference used.

If the applicable official rule cannot be verified, document the unresolved implementation detail rather than inventing a restriction.

---

## 41. Sequential attack resolution

Implement CB24.

Only one attack may be processed at a time.

Ordinary main-phase actions cannot interrupt an ongoing attack.

Explicit applicable card effects may perform legal operations during attack resolution.

Do not allow multiple independent attack declarations to resolve simultaneously.

---

## 42. Counter mechanics

Implement CB25.

Counter effects must not consume Reiatsu.

Do not:

- Spend unused defending-player Reiatsu.
- Borrow Reiatsu from the next turn.
- Introduce a separate defensive resource.
- Transfer Reiatsu between players.

Support infrastructure for alternative Counter mechanics:

- Suspension-based activation costs.
- Attack-suspension effects.
- Attack interruption.
- Applicable turn-ending effects.
- Other explicitly approved card-specific alternative costs.

Do not treat these as interchangeable.

Suspending a Character does not inherently cancel its existing attack.

A forced turn-ending effect is not automatically equivalent to attack cancellation.

When adapting Digimon Memory-based Counter cards, use appropriate card-specific alternatives rather than a universal Memory-to-Reiatsu conversion.

Exact individual Counter abilities remain deferred.

Forced turn-transition timing remains deferred to Milestones 4 and 6.

Implement extension points and synthetic fixtures without finalizing those unresolved interactions.

---

## 43. Equip effects during combat

Implement CB26.

- Attached Equip effects remain active when the Character suspends.
- Equip effects remain active when the Character blocks.
- Equip effects remain active during evolution and de-evolution.
- Printed conditions may specify exceptions.
- Equip suspension is independent.
- Removing an Equip removes its applicable modifiers.
- Character removal discards attached Equips.

---

## 44. Field effects during combat

Implement CB27.

Recalculate applicable Field modifiers whenever relevant game state changes.

Examples:

- Field activation.
- Field replacement.
- Field deletion.
- Field evolution.
- Field de-evolution.
- Character classification changes through evolution.
- Applicable effect-condition changes.

Do not lock Field bonuses at attack declaration.

---

## 45. Field and Equip actions during attacks

Implement CB28.

Ordinary Equip and Field activation actions are unavailable during an ongoing attack.

Applicable explicit effects may perform:

- Equip activation.
- Equip removal.
- Equip transfer.
- Field activation.
- Field replacement.
- Field evolution.
- Field de-evolution.
- Equip or Field suspension.

Existing capacity, compatibility and evolution requirements continue to apply unless a legally applicable effect overrides them.

Do not introduce unrestricted reactive Spell activation.

---

## 46. Combat resolution state machine

Implement a deterministic combat state machine.

Recommended stages:

```text
IDLE
ATTACK_DECLARATION
ATTACK_TRIGGER_TIMING
COUNTER_TIMING
BLOCK_TIMING
ATTACK_SUCCESS_CHECK
CHARACTER_BATTLE
SOUL_BARRIER_HANDOFF
END_OF_ATTACK_TIMING
ATTACK_COMPLETION
```

Expected sequence:

```text
Main Phase
    ↓
Validate attacker and target
    ↓
Declare attack
    ↓
Suspend attacker
    ↓
Process applicable attack-triggered effects
    ↓
Counter timing
    ↓
Block timing
    ↓
Determine attack success
    ├── Character target
    │      Compare effective SP
    │      Resolve battle deletion
    │
    ├── Opposing player
    │      Hand off to Soul Barrier subsystem
    │
    └── Unsuccessful attack
           No battle or Barrier check
    ↓
End-of-attack timing
    ↓
Process remaining applicable effects
    ↓
Complete attack
```

Do not finalize detailed trigger priority or simultaneous effect ordering.

Soul Barrier resolution is a deferred subsystem.

Provide an explicit development handoff or unresolved-feature status for player-targeted attacks.

Do not silently treat a player-targeted attack as a successful Barrier check or victory.

---

## 47. Combat runtime state

Support the following information:

- Active attack ID.
- Attacker stack ID.
- Attacker controller ID.
- Original attack target.
- Current attack target.
- Current attack stage.
- Attack success status.
- Blocking-used status.
- Applicable pending effects.
- Relevant interruption events.
- Deletion reason.
- Suspension state.
- Battlefield entry turn.
- Effective SP.
- Attack restrictions.

Use explicit state transitions rather than uncontrolled nested UI callbacks.

Maintain serializable attack state.

---

## 48. Milestone 2 decision register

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

---

# PART G — EFFECT ENGINE FOUNDATION

## 49. Effect architecture

Implement declarative effect definitions and registered effect handlers.

Support infrastructure for:

- Main effects.
- Inherited effects.
- Soul Barrier effects.
- Continuous modifiers.
- Conditional modifiers.
- Temporary modifiers.
- Target filters.
- Suspension costs.
- Attachment effects.
- Field effects.
- Evolution effects.
- Attack-triggered effects.
- Counter timing.
- Block timing.
- End-of-attack timing.
- Deletion events.
- Future turn-ending effects.

Do not embed arbitrary executable code inside card definitions.

Maintain explicit source tracking.

Every continuous modifier must identify its source.

Removing a source must remove its applicable modifier.

Comprehensive effect priority remains deferred.

---

## 50. Legal action system

Provide centralized legal-action generation and validation.

Potential action categories:

- Play Character.
- Play Support.
- Activate Technique.
- Activate Equip.
- Activate Field.
- Evolve Character.
- Evolve Field.
- Declare attack.
- Select attack target.
- Select applicable Counter.
- Declare block.
- Pass optional response.
- Resolve pending effect.
- End turn.
- Explicit sandbox debug action.

Only expose actions that are legal in the current state.

Unimplemented action categories must not be presented as functional.

Invalid actions must not partially mutate the game state.

Return structured validation errors suitable for UI presentation.

---

# PART H — FUNCTIONAL GAME INTERFACE

## 51. Interface philosophy

Use Digimon Alysion as the primary functional and visual reference.

Prioritize:

- Readable cards.
- Clear battlefield organization.
- Legal-action highlighting.
- Fast card inspection.
- Visible effective SP.
- Visible Reiatsu.
- Understandable suspension state.
- Clear evolution stacks.
- Clear Equip attachments.
- Clear combat targets.
- Automatic mandatory operations.
- Optional decision prompts.

Do not claim pixel-perfect Alysion fidelity.

---

## 52. Development screens

Provide a minimal functional interface suitable for verifying Milestones 1 and 2.

Recommended screens:

### Main menu

- Development Sandbox.
- Card Database or Card Inspector.
- Rules and development status.
- Future game modes clearly marked unavailable.

### Development Sandbox

- Player 1 battlefield.
- Player 2 battlefield.
- Hand areas.
- Deck counts.
- Soul Barrier counts.
- Discard Piles.
- Reiatsu indicators.
- Character slots.
- Support slots.
- Field slots.
- End Turn button.
- Active attack display.
- Combat log.
- Card inspector.
- Explicit debug controls.

### Card Inspector

Display:

- Card name.
- Card type.
- Spell subtype.
- Colour identity.
- Star rating.
- Costs.
- Printed SP.
- Effective SP.
- Classifications.
- Main effects.
- Inherited effects.
- Soul Barrier effect metadata.
- Evolution sources.
- Attached Equips.
- Active modifier sources.

Do not display Character classifications on Support or Spell Cards.

---

## 53. Combat interface

Support:

- Highlight eligible attackers.
- Highlight legal attack targets.
- Prevent illegal target selection.
- Display active attacker and current target.
- Display suspension visually.
- Display current effective SP.
- Display applicable Counter choices.
- Display eligible blocking Characters.
- Allow passing optional defensive responses.
- Display battle outcomes.
- Remove deleted stacks automatically.
- Update released battlefield slots.
- Maintain a readable combat log.

Automatically continue when no applicable optional decision exists.

Do not create an artificial response window requiring unnecessary player input.

---

## 54. Sandbox rules

Separate standard actions from debug overrides.

Standard sandbox actions must use the authoritative engine.

Debug actions may explicitly bypass restrictions for testing.

Possible debug controls:

- Insert fixture card.
- Set Reiatsu.
- Set suspension state.
- Set current player.
- Set personal turn number.
- Create evolution stack.
- Attach Equip.
- Activate Field.
- Apply synthetic SP modifier.
- Remove card.
- Inspect game state.
- Reset scenario.

Mark debug actions clearly in the interface and event log.

Do not weaken normal gameplay validation to support sandbox testing.

---

# PART I — FUTURE MILESTONES

## 55. Milestone 3 — Soul Barrier

Document the approved baseline:

- Five initial Soul Barrier Cards.
- Soul Barrier Cards are initially face-down.
- All primary card types may support Soul Barrier effects.
- Support and Spell Cards have dedicated Soul Barrier effect metadata.

Defer:

- Character Barrier battle resolution.
- Barrier effect activation timing.
- Multiple checks.
- Equip activation from Barrier.
- Field activation and evolution from Barrier.
- Full-zone interactions.
- Barrier recovery.
- Direct-attack victory.
- Post-check card destinations.

Do not invent universal Barrier activation rules.

---

## 56. Milestone 4 — Turn structure

Preserve the approved baseline:

- Unsuspend.
- Draw.
- Main Phase.
- Manual End Turn.
- Independent Reiatsu refresh.

Defer exact timing for:

- Start-of-turn effects.
- Reiatsu refresh ordering.
- Mulligan details.
- First-player draw handling.
- End-of-turn effects.
- Forced turn ending.
- Counter-driven turn transitions.
- Reactive Spell activation.

---

## 57. Milestone 5 — Keywords

Prepare an extensible keyword registry.

Potential future keywords include:

- Blocker.
- Rush.
- Piercing.
- Retaliation.
- Jamming.
- Reboot.
- Blitz.
- Raid.
- Recovery.
- Barrier attack modifiers.
- De-evolve.

Do not finalize these definitions without approval.

The combat infrastructure may use synthetic capabilities to test immediate attacks, blocking and other approved foundational behavior.

Do not confuse test capabilities with approved production keyword definitions.

---

## 58. Milestone 6 — Effect resolution

Defer:

- Simultaneous trigger ordering.
- Mandatory versus optional effect priority.
- Complex Counter ordering.
- Deletion prevention.
- Exact zero-SP check timing.
- Effect chains.
- Invalid-target handling in complex chains.
- Infinite-loop prevention rules.
- Forced turn-ending timing.
- Controller-change interactions.
- Field suspension inheritance during evolution.

Implement only the infrastructure required by approved mechanics.

---

## 59. Milestone 7 — Consolidated rulebook

After all preceding milestones are approved, the project will consolidate the complete Alpha v0.01.1 rulebook.

Do not mark this milestone complete.

---

# PART J — AUTOMATED TESTING

## 60. Testing strategy

Use unit tests for isolated mechanics.

Use integration tests for interactions between systems.

Use browser tests for important development interface workflows.

Tests must use deterministic fixture data.

Do not use unapproved production card abilities.

---

## 61. Milestone 1 acceptance tests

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

---

## 62. Milestone 2 acceptance tests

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

---

## 63. Integration scenarios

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

---

# PART K — DEVELOPMENT EXECUTION

## 64. Implementation phases

Execute the current task in the following order.

### Phase 1 — Repository foundation

- Inspect repository.
- Establish project configuration.
- Establish AGENTS.md.
- Establish GAME.md.
- Create Markdown documentation.
- Record approved decisions.

### Phase 2 — Core engine

- Game state.
- Player state.
- Card instances.
- Stable stack identities.
- Typed actions.
- Legal-action validation.
- Deterministic RNG.
- Event logging.

### Phase 3 — Milestone 1

- Factions.
- Taxonomy.
- Card schema.
- Dual colours.
- Neutral cards.
- Reiatsu.
- Battlefield.
- Character evolution.
- Equip lifecycle.
- Field lifecycle.
- Continuous modifiers.

### Phase 4 — Milestone 2

- Attack eligibility.
- Legal targeting.
- Suspension.
- Combat state machine.
- SP comparison.
- Character deletion.
- Blocking.
- Counter infrastructure.
- Attack interruption.
- Dynamic combat modifiers.

### Phase 5 — Functional interface

- Development Sandbox.
- Battlefield.
- Card Inspector.
- Reiatsu display.
- Attack controls.
- Blocking controls.
- Combat log.
- Debug controls.

### Phase 6 — Verification

- Unit tests.
- Integration tests.
- Appropriate browser tests.
- Type checking.
- Linting.
- Production build.
- Documentation review.

Do not proceed to unapproved future milestones.

---

## 65. Version management

Current project version:

Alpha v0.01.1.

Latest approved design revision:

Rules Revision 14.

Design milestone status:

| Milestone | Design status |
|---|---|
| M01 — Foundations | Approved |
| M02 — Combat | Approved |
| M03 — Soul Barrier | Pending |
| M04 — Turn Structure | Pending |
| M05 — Keywords | Pending |
| M06 — Effect Resolution | Pending |
| M07 — Rulebook | Pending |

Overall rules-design progress is approximately 75%.

This percentage is not an implementation completion percentage.

Do not advance the version to Alpha v0.01.2.

---

## 66. Definition of done

The current implementation task is complete only when:

- Repository architecture is established.
- Permanent Markdown documentation exists.
- AGENTS.md contains future development instructions.
- GAME.md contains complete current project context.
- Approved Milestone 1 systems are implemented.
- Approved Milestone 2 systems are implemented.
- Deferred mechanics remain explicitly identified.
- Card validation is functional.
- Reiatsu calculations are correct.
- Battlefield capacities are enforced.
- Character evolution works.
- Equip lifecycle works.
- Field lifecycle works.
- Character combat works.
- Blocking infrastructure works.
- Counter infrastructure prohibits Reiatsu costs.
- Dynamic SP modifiers work.
- Functional development interface supports testing.
- Automated tests pass.
- Type checking passes.
- Production build succeeds.
- Existing compatible functionality remains operational.

If unresolved rules prevent a particular interaction from being completed, mark that interaction as deferred rather than inventing its behavior.

---

## 67. Required verification commands

Inspect package.json and use the actual repository commands.

Where available, run:

```text
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

Adapt commands to the existing package manager and scripts.

Do not fabricate command results.

If a command cannot run, report the reason.

Do not mark tests as passed unless they actually passed.

---

## 68. Required final report

After implementation, provide a structured report.

### A. Repository assessment

- Initial repository state.
- Existing functionality.
- Architectural findings.

### B. Project foundation

- Configuration created or updated.
- Markdown documentation created.
- AGENTS.md status.
- GAME.md status.

### C. Milestone 1 implementation

- Implemented systems.
- Decision compliance.
- Remaining limitations.

### D. Milestone 2 implementation

- Implemented combat systems.
- Decision compliance.
- Remaining limitations.

### E. Modified files

- Created files.
- Modified files.
- Removed files.
- Reasons for significant changes.

### F. Verification results

- Unit test counts.
- Integration test counts.
- Browser test results.
- Type-check result.
- Lint result.
- Build result.
- Failed or skipped tests.

### G. Design deviations

- Any behavior differing from approved rules.
- Reasons for deviations.
- Required project-owner decisions.

### H. Technical assumptions

Disclose all architectural or implementation decisions made without explicit approval.

### I. Outstanding blockers

Identify unresolved mechanics and implementation blockers.

### J. Milestone status

Report each separately:

- Project foundation.
- Milestone 1 design.
- Milestone 1 implementation.
- Milestone 2 design.
- Milestone 2 implementation.

Use Complete, Partial, Deferred or Blocked as appropriate.

### K. Next task

Identify Milestone 3 — Soul Barrier Mechanics as the next design milestone.

Do not implement Milestone 3 automatically.

---

# FINAL DEVELOPMENT INSTRUCTION

Treat this specification as the authoritative consolidated BLEACH TCG development context through Rules Revision 14.

Establish the repository, permanent Markdown documentation, game concept, approved foundational systems and approved combat mechanics.

Preserve all approved design decisions.

Implement only the currently authorized scope.

Use synthetic cards for development testing.

Do not invent production card abilities.

Do not claim unverified Alysion fidelity.

Do not fabricate test results.

Do not advance to another milestone without approval.

Complete the authorized work, provide the development report and stop.

Await further instructions.