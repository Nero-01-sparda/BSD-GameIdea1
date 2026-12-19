# Combat

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §33 — Combat philosophy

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

## Specification §34 — Attack eligibility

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

## Specification §35 — Suspension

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

## Specification §36 — SP calculation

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

## Specification §37 — Character battle resolution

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

## Specification §38 — Blocking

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

## Specification §39 — Attack interruption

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

## Specification §40 — Initial-turn attack restrictions

Implement CB22 and CB23 using official Digimon TCG attack eligibility.

Normal summoning restrictions apply.

Applicable explicit immediate-attack abilities may permit attacks where allowed by the official baseline.

Do not introduce a blanket first-player first-turn attack prohibition merely because it was proposed in Revision 12.

Revision 13 superseded that proposal with the official Digimon rules baseline.

Record the exact verified reference used.

If the applicable official rule cannot be verified, document the unresolved implementation detail rather than inventing a restriction.

## Specification §41 — Sequential attack resolution

Implement CB24.

Only one attack may be processed at a time.

Ordinary main-phase actions cannot interrupt an ongoing attack.

Explicit applicable card effects may perform legal operations during attack resolution.

Do not allow multiple independent attack declarations to resolve simultaneously.

## Specification §42 — Counter mechanics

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

## Specification §43 — Equip effects during combat

Implement CB26.

- Attached Equip effects remain active when the Character suspends.
- Equip effects remain active when the Character blocks.
- Equip effects remain active during evolution and de-evolution.
- Printed conditions may specify exceptions.
- Equip suspension is independent.
- Removing an Equip removes its applicable modifiers.
- Character removal discards attached Equips.

## Specification §44 — Field effects during combat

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

## Specification §45 — Field and Equip actions during attacks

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

## Specification §46 — Combat resolution state machine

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

## Specification §47 — Combat runtime state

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
