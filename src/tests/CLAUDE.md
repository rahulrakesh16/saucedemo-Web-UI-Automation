# Test Specs — `src/tests/`

> Project-wide conventions: root `CLAUDE.md` → `.claude/CLAUDE.md` + `.claude/rules/ui-tests.md`

## Module layout

```
tests/
  login/        cart/        checkout/        inventory/        e2e/
```

Each module has one `<module>.spec.ts`. Problem-user variants live alongside: `inventory.problem-user.spec.ts`.

## Required imports

```typescript
import { test, expect } from '@config/global-test-options';  // always — never from @playwright/test directly
import { USERS } from '@test-data/users';
import { PRODUCTS, URLS, MESSAGES, PAGE_TITLES } from '@utils/constants';
import { CheckoutDataFactory } from '@test-data/checkout-data-factory';
```

## Test anatomy

```typescript
test.describe('Module Name', () => {
  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onSomePage().navigate();
  });

  test(
    'TC-MOD-NNN: What it tests @smoke @positive @P1',
    { tag: ['@smoke', '@positive', '@P1'] },
    async ({ pageManager }) => { ... },
  );
});
```

## Hard rules

- **TC-ID format**: `TC-<MODULE>-<NNN>` — check existing spec for the next number before adding
- **Never hardcode credentials** — always `USERS.STANDARD`, `USERS.PROBLEM`, etc.
- **Never inline checkout data** — always `CheckoutDataFactory.valid()`
- **No shared state** — each test must pass in isolation with `--shard` or random order
- **Auth default**: authenticated via global fixture; add `test.use({ storageState: { cookies: [], origins: [] } })` only for unauthenticated tests
- **Waits in tests**: `page.waitForURL(pattern)` after navigation; `expect(locator).toBeVisible()` auto-retries — no `waitForTimeout`

## Tags

`@smoke` = critical path (must pass before any merge) · `@positive`/`@negative` · `@P1`/`@P2`/`@P3` · `@e2e`
