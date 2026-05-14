# Testing

## Test Strategy

The framework covers three layers:

| Layer | Count | Tags | Purpose |
|---|---|---|---|
| Module tests | 7 | `@smoke`, `@positive`, `@negative` | Validate individual application modules |
| E2E tests | 1 | `@e2e`, `@smoke` | Validate complete user journeys |

No unit tests (framework code is thin and composition-based). No contract tests (no API layer).

## Test Modules

### Login (`src/tests/login/login.spec.ts`)

| ID | Scenario | Type |
|---|---|---|
| TC-LOGIN-001 | Valid credentials → redirect to inventory | Positive |
| TC-LOGIN-002 | Invalid credentials → error message | Negative |
| TC-LOGIN-003 | Locked out user → locked error message | Negative |

### Inventory (`src/tests/inventory/inventory.spec.ts`)

| ID | Scenario | Type |
|---|---|---|
| TC-INV-001 | Add product to cart → badge increments, button changes to Remove | Positive |
| TC-INV-002 | Direct inventory URL without auth → redirected to login | Negative |

### Checkout (`src/tests/checkout/checkout.spec.ts`)

| ID | Scenario | Type |
|---|---|---|
| TC-CHK-001 | Full checkout with valid info → order success | Positive |
| TC-CHK-002 | Empty checkout form → validation error | Negative |

### E2E (`src/tests/e2e/purchase-flow.spec.ts`)

| ID | Scenario | Type |
|---|---|---|
| TC-E2E-001 | Login → Add to Cart → Checkout → Confirm order → Back Home | E2E |

## Running Tests

```bash
npm test                              # All 8 tests
npm run test:login                    # Login module only
npm run test:inventory                # Inventory module only
npm run test:checkout                 # Checkout module only
npm run test:e2e                      # E2E only
npx playwright test --grep "@smoke"   # Smoke suite
npx playwright test --grep "@P1"      # Priority 1 tests
npx playwright test --headed          # With browser visible for debugging
```

## Test Data

- **Credentials**: `src/test-data/users.ts` — `USERS.STANDARD`, `USERS.LOCKED_OUT`, etc.
- **Checkout data**: `CheckoutDataFactory.valid()` generates realistic Faker data per test run
- **No shared state**: Each test starts fresh; no test depends on another

## Reporting

After a test run:

```bash
npx playwright show-report            # Open Playwright HTML report
npm run allure:generate               # Build Allure report from allure-results/
npm run allure:open                   # Open Allure report
```

On CI, both reports are uploaded as GitHub Actions artifacts (30-day retention).

## Debugging Failures

1. **Trace viewer**: `npx playwright show-trace test-results/<test>/trace.zip`
2. **Screenshot**: `test-results/<test>/screenshot.png` (captured on failure)
3. **Video**: `test-results/<test>/video.webm` (retained on failure)
4. **Re-run failed**: `npx playwright test --last-failed`
5. **Step through**: `npx playwright test --headed --debug`

## Flaky Test Triage

1. Identify with `--repeat-each=5` to reproduce intermittency
2. Check for race conditions — locator may be missing a `waitFor`
3. Check for state leakage — confirm `test.beforeEach` properly resets state
4. If caused by app instability, tag with `@known-flaky` and open a tracking issue
5. Never add `page.waitForTimeout()` as a fix — find the correct synchronization point

## CI Test Execution

See [CI_CD.md](CI_CD.md) for full pipeline details. Tests run with:
- `retries: 2` on failure
- `workers: 2` parallel
- Chromium only
- Artifacts retained for 30 days
