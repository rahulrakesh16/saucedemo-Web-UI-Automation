Generate a complete, ready-to-commit Playwright test spec for the SauceDemo automation project based on the following test case description:

$ARGUMENTS

## What to produce

Create a new spec file (or append to an existing one if the module already has a spec) that fully implements the described test case. Do NOT show pseudocode or a skeleton — produce the complete, working implementation.

## Mandatory conventions (non-negotiable)

**File location**: `src/tests/<module>/<module>.spec.ts` — match the module implied by the test case. If it introduces a genuinely new module, create a new directory.

**Imports** — always use path aliases, never relative paths beyond the configuration import:
```typescript
import { test, expect } from '@config/global-test-options';
import { USERS } from '@test-data/users';
import { PRODUCTS, URLS, MESSAGES, PAGE_TITLES } from '@utils/constants';
import { CheckoutDataFactory } from '@test-data/checkout-data-factory';
```

**Test ID format**: `TC-<MODULE>-<NNN>: Description @tag @tag @P<priority>`
- Module codes: LOGIN, INV, CART, CHK, E2E, INV-PU (problem user)
- Tags: `@smoke` (critical path), `@positive`/`@negative`, `@P1`/`@P2`/`@P3`
- NNN: pick the next available number in that module's sequence — read the existing spec file first to find the current max

**Never hardcode credentials** — use `USERS.STANDARD`, `USERS.PROBLEM`, `USERS.LOCKED_OUT`, etc.

**Never inline checkout data** — use `CheckoutDataFactory.valid()` or `CheckoutDataFactory.withMissingField('firstName')` etc.

**Storage state**:
- Tests that need authentication: do NOT set `test.use({ storageState })` — the global fixture provides auth by default
- Tests that must run unauthenticated: add `test.use({ storageState: { cookies: [], origins: [] } })` at describe level

**beforeEach pattern**:
```typescript
test.beforeEach(async ({ pageManager }) => {
  await pageManager.onInventoryPage().navigate(); // or whichever page
});
```

**Assertions** — use Playwright's `expect` with web-first assertions (`toHaveURL`, `toBeVisible`, `toHaveText`, `toContain`) so auto-retry is active. Never use `locator.isVisible()` inside an assertion.

**No assertions inside page objects** — all `expect()` calls live in the spec file only.

**Locator rule** — never add new CSS selectors; use XPath with `data-test` attributes. If a new locator is needed, add it to the relevant page object class first.

**Wait strategy** — no `waitForLoadState('networkidle')` or `waitForTimeout`. Use:
- `locator.waitFor({ state: 'visible' })` in page objects before interactions
- `page.waitForURL(pattern)` after navigation actions in tests
- Playwright auto-waiting is sufficient for `click()`, `fill()`, `expect()`

## Process

1. Read the existing spec file for the relevant module to find the next TC number and understand the current structure
2. Read the relevant page object(s) to understand available methods and locators
3. If new page methods or locators are needed, add them to the page object first, then write the test
4. Write the complete spec addition
5. Run `npm run quality:check` and fix any issues
6. Run the new test(s) with `npx playwright test --grep "TC-<ID>"` to confirm they pass