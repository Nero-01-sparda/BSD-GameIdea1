# BLEACH TCG

Private fan-game development prototype · Alpha v0.01.1 · Rules Revision 14. No official affiliation. Original geometric placeholders only. Repository formerly contained only the BSD-GameIdea1 README; no implementation was replaced.

## Development

Node 22+ and npm. Run `npm ci`, then `npm run dev` (port 3000, binds 0.0.0.0). Open the local app to use the sandbox, fixture database and rules/status view.

## Verification

- `npm run typecheck`
- `npm run lint`
- `npm run test`
- `npm run build`
- `npm run test:e2e`

Browser tests use installed `/usr/bin/chromium`. Set `CHROMIUM_PATH` to another compatible Chromium executable if needed. No downloaded browser is required in this environment.

## Scope

[GAME.md](GAME.md) is project context. [Rules](docs/RULES.md), [implementation ledger](docs/IMPLEMENTATION.md), [test coverage](docs/TEST_CASES.md) and [development report](docs/DEVELOPMENT_REPORT.md) distinguish approval from implementation. The app is a development sandbox, not a complete match: player attacks stop at a deferred Soul Barrier handoff; no Barrier check or victory is fabricated. Debug tools are explicitly logged. No production decks or card abilities are finalized.
