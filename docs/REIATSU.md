# Reiatsu

Design: APPROVED through Revision 14 except content explicitly PROVISIONAL or DEFERRED below. Implementation is tracked separately in [IMPLEMENTATION.md](IMPLEMENTATION.md). The source decision record is [SPECIFICATION_R14.md](SPECIFICATION_R14.md).

## Specification §25 — Reiatsu resource system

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
