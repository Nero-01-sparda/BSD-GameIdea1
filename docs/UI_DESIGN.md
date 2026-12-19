# Ui Design

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §51 — Interface philosophy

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

## Specification §52 — Development screens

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

## Specification §53 — Combat interface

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

## Specification §54 — Sandbox rules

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
