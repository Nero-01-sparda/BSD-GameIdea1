# Field Rules

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §29 — Field Spell rules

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

## Specification §30 — Field registry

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

## Specification §31 — Reiōkyū and Wahrwelt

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
