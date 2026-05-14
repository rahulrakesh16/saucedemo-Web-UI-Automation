Diagnose and fix a failing Playwright test in the SauceDemo suite.

$ARGUMENTS

If a TC-ID or test name is provided (e.g., `TC-CHK-003` or `checkout`), run that specific test first to capture fresh failure output. If raw failure output is pasted directly, skip straight to diagnosis.

## Step 1 — Reproduce the failure

If no failure output was provided, run the failing test to capture it:

```bash
# Run by TC-ID grep
npx playwright test --grep "TC-XXX-NNN" --reporter=list 2>&1

# Or run a whole module
npx playwright test src/tests/<module>/<module>.spec.ts --reporter=list 2>&1
```

Run with `--retries=0` so the raw failure is visible without Playwright's retry masking.

## Step 2 — Read the failing test and its page objects

Read the spec file line by line to understand what the test is doing. Then read every page object method the test calls. Note:
- What action triggers the failure
- What the expected vs actual value is
- The exact line number where the assertion fails

## Step 3 — Classify the failure

| Category | Symptoms | Typical cause |
|---|---|---|
| **Selector broken** | `locator.waitFor` timeout, element not found | `data-test` attribute changed on the app; wrong XPath |
| **Timing / race** | Intermittent timeout, works locally but fails in CI | Missing `waitFor` before interaction, or assertion before DOM update |
| **Logic error in test** | Wrong expected value asserted | Test expectation is incorrect |
| **Logic error in page object** | Method does the wrong action | Page object method has a bug |
| **State pollution** | Test passes alone, fails in suite | Shared state between tests; missing isolation in `beforeEach` |
| **App behaviour changed** | Error message text, URL, or element structure differs | SauceDemo app update — update constants or selectors |
| **Type / compile error** | TypeScript error in `npm run ts:check` | Wrong type, missing import, API mismatch |

## Step 4 — Apply the fix

Fix only what is broken. Do not refactor surrounding code, add comments, or change unrelated tests.

Fix rules by category:
- **Selector broken** → update the XPath in the page object constructor; verify with `page.locator().count()` logic in your reasoning
- **Timing / race** → add `locator.waitFor({ state: 'visible' })` in the page object before the interaction, OR use `page.waitForURL()` in the test after navigation
- **Logic error in test** → fix the expected value or the assertion
- **Logic error in page object** → fix the method; check if other tests calling that method are also affected
- **State pollution** → ensure `test.beforeEach` resets all required state; never rely on a previous test's side effects
- **App behaviour changed** → update `MESSAGES`, `URLS`, or `PAGE_TITLES` constants first, then page object selectors

Never use `waitForLoadState('networkidle')` or `waitForTimeout` as a fix — these are banned.

## Step 5 — Verify

After the fix:
1. Run `npm run quality:check` — must pass clean
2. Run the previously failing test: `npx playwright test --grep "TC-XXX-NNN" --retries=0`
3. If it passed, run the full suite: `npm test` — confirm no regressions

## Step 6 — Report

Summarise:
- **Root cause** — one sentence describing what was wrong
- **Fix applied** — file, line range, what changed
- **Verification** — confirmation that the test now passes and the suite is green