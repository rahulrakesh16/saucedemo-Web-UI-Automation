# Testing

## Test Strategy

The framework covers 31 tests across six spec files, structured around feature modules.

| Layer | Files | Tests | Purpose |
|---|---|---|---|
| Module tests | `login`, `inventory`, `cart`, `checkout` | 27 | Validate individual application modules |
| Cross-user tests | `inventory.problem-user` | 2 | Validate behaviour under specific user types |
| E2E tests | `purchase-flow` | 1 | Validate complete user journey end-to-end |
| Auth setup | `auth.setup.ts` | 1 (global) | Authenticates users; saves per-user storage state |

No unit tests (framework code is composition-based and thin). No contract tests (no API layer exposed by SauceDemo).

## Test Catalogue

### Login — `src/tests/login/login.spec.ts` (7 tests)

All tests run with cleared storage state (`test.use({ storageState: { cookies: [], origins: [] } })`).

| ID | Scenario | Type | Priority |
|---|---|---|---|
| TC-LOGIN-001 | Valid credentials redirect to inventory page | Positive | @P1 @smoke |
| TC-LOGIN-002 | Invalid username and password show error message | Negative | @P1 |
| TC-LOGIN-003 | Locked out user sees locked-out error message | Negative | @P1 |
| TC-LOGIN-004 | Empty username field shows username required error | Negative | @P2 |
| TC-LOGIN-005 | Empty password field shows password required error | Negative | @P2 |
| TC-LOGIN-006 | Logout from inventory page redirects to login page | Positive | @P1 |
| TC-LOGIN-007 | After logout, direct navigation to inventory redirects back to login | Negative | @P2 |

### Inventory — `src/tests/inventory/inventory.spec.ts` (8 tests)

TC-LOGIN-001 through TC-INV-007 use `standard_user` storage state. TC-INV-008 uses cleared storage state.

| ID | Scenario | Type | Priority |
|---|---|---|---|
| TC-INV-001 | Add product to cart increments badge and changes button to Remove | Positive | @P1 @smoke |
| TC-INV-002 | Adding multiple products reflects correct cart badge count | Positive | @P1 |
| TC-INV-003 | Removing added product decrements badge count to zero | Positive | @P2 |
| TC-INV-004 | Inventory page displays all six products | Positive | @P2 |
| TC-INV-005 | Sort by price low to high shows cheapest product first | Positive | @P2 |
| TC-INV-006 | Sort by price high to low shows most expensive product first | Positive | @P2 |
| TC-INV-007 | Sort by name Z to A shows alphabetically last product first | Positive | @P2 |
| TC-INV-008 | Unauthenticated user is redirected to login when accessing inventory | Negative | @P1 |

### Inventory — Problem User — `src/tests/inventory/inventory.problem-user.spec.ts` (2 tests)

Uses `problem_user` storage state (`test.use({ storageState: AUTH_FILES.PROBLEM_USER })`).

| ID | Scenario | Type | Priority |
|---|---|---|---|
| TC-INV-PU-001 | Problem user can view all six products on inventory page | Positive | @P2 |
| TC-INV-PU-002 | Problem user adding Backpack increments cart badge to one | Positive | @P2 |

### Cart — `src/tests/cart/cart.spec.ts` (5 tests)

| ID | Scenario | Type | Priority |
|---|---|---|---|
| TC-CART-001 | Empty cart shows zero items and no cart badge | Positive | @P2 |
| TC-CART-002 | Added product appears in cart with correct name and quantity | Positive | @P1 |
| TC-CART-003 | Removing item from cart reduces count to zero and clears badge | Positive | @P2 |
| TC-CART-004 | Continue Shopping from cart navigates back to inventory | Positive | @P2 |
| TC-CART-005 | Two products added from inventory both appear in cart | Positive | @P2 |

### Checkout — `src/tests/checkout/checkout.spec.ts` (7 tests)

Organised into two describe groups: Flow and Form Validation.

| ID | Scenario | Type | Priority |
|---|---|---|---|
| TC-CHK-001 | Complete checkout flow with valid information | Positive | @P1 @smoke |
| TC-CHK-002 | Missing first name shows first name required error | Negative | @P1 |
| TC-CHK-003 | Missing last name shows last name required error | Negative | @P2 |
| TC-CHK-004 | Missing postal code shows postal code required error | Negative | @P2 |
| TC-CHK-005 | Cancelling checkout step one returns to cart | Positive | @P2 |
| TC-CHK-006 | Order summary on step two displays subtotal, tax, and total | Positive | @P2 |
| TC-CHK-007 | Cancelling checkout step two returns to inventory | Positive | @P2 |

### E2E — `src/tests/e2e/purchase-flow.spec.ts` (1 test)

Runs unauthenticated (clears storage state and logs in as part of the test).

| ID | Scenario | Type | Priority |
|---|---|---|---|
| TC-E2E-001 | Complete purchase flow from login to order confirmation | E2E | @P1 @smoke @e2e |

## Running Tests

```bash
npm test                                     # All 31 tests headless
npm run test:login                           # Login module (7 tests)
npm run test:inventory                       # Inventory modules (10 tests)
npm run test:cart                            # Cart module (5 tests)
npm run test:checkout                        # Checkout module (7 tests)
npm run test:e2e                             # E2E flow (1 test)
npx playwright test --grep "@smoke"          # Smoke suite (4 tests)
npx playwright test --grep "@P1"             # All P1 priority tests
npx playwright test --grep "TC-INV-001"      # Single test by ID
npx playwright test --last-failed            # Re-run only failures
```

## Authentication and Storage State

Before the test suite runs, `auth.setup.ts` (Playwright's `setup` project) authenticates three users and saves their browser storage state to `.auth/`:

| User | Storage file | Tests using it |
|---|---|---|
| `standard_user` | `.auth/standard-user.json` | All tests by default (global fixture) |
| `problem_user` | `.auth/problem-user.json` | `inventory.problem-user.spec.ts` |
| `performance_glitch_user` | `.auth/performance-glitch-user.json` | Available for future performance tests |

Tests that need to run unauthenticated override this with `test.use({ storageState: { cookies: [], origins: [] } })`.

The `.auth/` directory is gitignored — storage state files are generated locally at runtime and in CI.

## Synchronization Policy

This framework enforces deterministic waits. The following are **banned**:
- `waitForLoadState('networkidle')` — arbitrary timing heuristic
- `waitForTimeout(ms)` — hard sleep

The correct strategy:
- **In page objects**: `locator.waitFor({ state: 'visible' })` before interactions
- **In tests after navigation**: `page.waitForURL(pattern)`
- **For dynamic content**: `expect(locator).toHaveText(value)` (auto-retries)
- **In `navigate()` methods**: wait for the page's primary element to become visible

See `.claude/rules/synchronization.md` for the full canonical reference.

## Test Data

- **Credentials**: `USERS.STANDARD`, `USERS.PROBLEM`, `USERS.LOCKED_OUT`, etc. from `src/test-data/users.ts` — never hardcoded
- **Checkout data**: `CheckoutDataFactory.valid()` / `withMissingFirstName()` / `withMissingLastName()` / `withMissingPostalCode()` — Faker-powered, never inline objects
- **Constants**: `PRODUCTS`, `MESSAGES`, `URLS`, `PAGE_TITLES` from `src/utilities/constants.ts`

## Reporting

```bash
npx playwright show-report            # Open Playwright HTML report
npm run allure:generate               # Build Allure report from allure-results/
npm run allure:open                   # Open Allure report in browser
```

Both reports are uploaded as GitHub Actions artifacts (30-day retention) on every CI run.

## Debugging Failures

1. **Trace viewer**: `npx playwright show-trace test-results/<test>/trace.zip`
2. **Screenshot**: `test-results/<test>/screenshot.png` (captured on failure)
3. **Video**: `test-results/<test>/video.webm` (retained on failure)
4. **Re-run failed**: `npx playwright test --last-failed`
5. **Step through**: `npx playwright test --headed --debug`
6. **AI-assisted fix**: `/fix-failing TC-<MODULE>-<NNN>` — diagnoses root cause and applies fix

## Flaky Test Triage

1. Use `/detect-flaky [N]` Claude Code slash command to run the suite N times and surface inconsistent tests automatically
2. Or manually: `npx playwright test --repeat-each=3 --retries=0` to expose intermittency
3. Common causes and fixes:
   - **Missing wait** → add `locator.waitFor({ state: 'visible' })` in the page object
   - **Race on navigation** → add `page.waitForURL(pattern)` after the triggering action
   - **State leakage** → verify `test.beforeEach` resets all required state
   - **Badge/counter read too early** → use `expect(locator).toHaveText(value)` instead of `.textContent()`
4. Never fix flakiness with `waitForTimeout` — find the specific condition and wait for it
5. See `.claude/rules/synchronization.md` for all valid wait strategies

## CI Test Execution

See [CI_CD.md](CI_CD.md) for full pipeline details. Tests run with:
- `retries: 2` on failure
- `workers: 2` parallel
- Chromium only
- Artifacts retained for 30 days
- `forbidOnly: true` — `test.only` blocks merges
