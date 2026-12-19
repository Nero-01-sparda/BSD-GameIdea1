# Card Schema

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §17 — Card types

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

## Specification §18 — Card data model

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

## Specification §19 — Character progression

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


## Implemented representation

Implementation: IMPLEMENTED through the typed, trusted fixture API. See `src/engine/model.ts`, `src/engine/cards.ts` and schema regression tests.

- Discriminated union: Character, Support, and Spell (Technique/Equip/Field). Non-Characters cannot carry classification, SP, stars or capability properties, even as empty arrays.
- Neutral identity is `neutral: true`, `colours: []`, `factions: []`; grey is presentation. Faction colours and faction identifiers must correspond exactly. Dual-colour Characters contain both faction identities.
- Definitions are deeply frozen, keyed by stable ID; nested main/inherited/Barrier arrays contain declarative effects. Metadata includes number, set, rarity, artwork and fixture/rules notes. Five-star direct cost is `null`.
- Runtime `Instance` stores a unique ID, definition ID, owner, independent suspension and optional attachment stack ID. `Stack` stores a stable ID, controller, ordered bottom-to-top card IDs, suspension and original entry turn. Classification remains on the top immutable definition, changing naturally with evolution.
- `GameState` holds players, instance map, serializable RNG/counter, active/last attack, source-tracked temporary modifiers and events. Players hold deck/hand/Barrier/discard/resolution zones, Character stacks, shared Support/Equip IDs and one optional Field stack.
- Effects: SP modifier (scope, filter, amount, optional suspension condition), timing trigger (operation list), and alternative-cost Counter. Costs never accept Reiatsu in Counter data. Registered operation types cover movement/removal, suspension, evolution, activation, transfer, redirection, temporary SP and an explicitly deferred forced-turn-end extension.
- Target predicates support AND/OR/NOT, colour, definition, identity, stars and the three separate Character classification namespaces.

This is not an untrusted JSON importer. Future network or custom-card import boundaries require runtime parsing before the trusted API.
