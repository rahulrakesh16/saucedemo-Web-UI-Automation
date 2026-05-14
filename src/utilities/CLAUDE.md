# Utilities — `src/utilities/`

> Project-wide conventions: root `CLAUDE.md` → `.claude/CLAUDE.md` + `.claude/rules/general.md`

## Files

| File | Purpose |
|---|---|
| `constants.ts` | `WAITS`, `URLS`, `MESSAGES`, `PAGE_TITLES`, `PRODUCTS`, `INVENTORY` — single source of truth |
| `element-utility.ts` | Reusable locator helpers (click, fill, getText) with built-in `waitFor` |
| `page-sync-utility.ts` | `waitForPageLoad` (`load` state) and `waitForUrl` — page-level sync points |

## Rules

- **Add new constants to `constants.ts`** before hardcoding a string anywhere else in the project
- **`page-sync-utility.ts`**: never use `networkidle` — current implementation uses `'load'` state; keep it that way
- **`element-utility.ts`**: every helper must call `locator.waitFor({ state: 'visible' })` before interacting
- **No `waitForTimeout` anywhere** — if you're tempted to add one, fix the underlying timing issue instead
- Use `WAITS.NAVIGATION` (30 s) for navigation timeouts and `WAITS.ACTION` (15 s) for element interaction timeouts
