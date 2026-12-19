# Effect Resolution

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §49 — Effect architecture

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

## Specification §58 — Milestone 6 — Effect resolution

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
