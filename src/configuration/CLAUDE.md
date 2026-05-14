# Configuration — `src/configuration/`

> Project-wide conventions: root `CLAUDE.md` → `.claude/CLAUDE.md`

## Files

| File | Purpose |
|---|---|
| `global-test-options.ts` | Custom `test` fixture that injects `pageManager` into every spec |
| `auth.setup.ts` | Playwright global setup — authenticates each user and saves storage state |

## `global-test-options.ts` contract

- Exports a custom `test` and `expect` — all spec files must import from here, never directly from `@playwright/test`
- The `pageManager` fixture is scoped to `'test'` — a fresh `PageManager` per test, guaranteeing isolation
- Do not add side effects (navigation, login) to the fixture itself — that belongs in `test.beforeEach`

## `auth.setup.ts` contract

- Runs once before the test suite via Playwright's `globalSetup`
- Logs in each named user and saves their storage state to `playwright/.auth/<username>.json`
- Tests receive the matching storage state automatically based on which user they use
- If you add a new user to `USERS`, add a corresponding auth block here

## Rules

- **Never import `test` from `@playwright/test` in spec files** — always from `@config/global-test-options`
- Do not modify the fixture scope or tear-down logic without team agreement
- Auth setup failure will fail every test in the suite — keep it minimal and reliable
