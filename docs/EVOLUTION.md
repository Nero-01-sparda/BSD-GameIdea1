# Evolution

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §27 — Character evolution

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


## Field evolution

The canonical Field lifecycle and two-stage limit are in [FIELD_RULES.md](FIELD_RULES.md). Field activation selects mandatory compatible evolution automatically; Character evolution uses an explicit action. Suspended Field evolution remains blocked pending an approved suspension-inheritance decision.
