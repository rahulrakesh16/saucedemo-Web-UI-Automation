Detect flaky tests in the SauceDemo Playwright suite by running the full test suite multiple times and analysing results for inconsistency.

$ARGUMENTS

If a number is provided in the arguments, use that as the run count. Otherwise default to **3 runs**.

## Step 1 — Run the suite N times

Run the suite back-to-back, capturing each run's JSON report:

```bash
for i in 1 2 3; do
  npx playwright test --reporter=json 2>&1 | tee /tmp/pw-run-$i.json
done
```

Use `--retries=0` so retries don't mask flakiness — flaky tests should fail outright if they are flaky.

## Step 2 — Parse results per run

For each JSON report extract: test title, status (`passed`/`failed`/`skipped`), duration (ms), and any error message.

## Step 3 — Classify each test

Compare results across all runs:

| Classification | Criteria |
|---|---|
| **Stable pass** | Passed in every run |
| **Stable fail** | Failed in every run |
| **Flaky** | Mix of pass and fail across runs |
| **Slow outlier** | Passed every run but duration varied by >50% between runs |

## Step 4 — Report findings

Produce a structured report:

```
FLAKINESS REPORT — <N> runs, <date>
====================================

FLAKY TESTS (<count>)
  TC-INV-008  [2/3 pass]  "Unauthenticated user is redirected to login..."
    Run 1: PASS (843ms)
    Run 2: FAIL (1204ms) — Error: Timeout waiting for URL '/'
    Run 3: PASS (791ms)
  ...

STABLE FAILURES (<count>)
  TC-XXX-NNN  [0/3 pass]  "..."
  ...

SLOW OUTLIERS (<count>)
  TC-XXX-NNN  [3/3 pass]  min=712ms  max=2341ms  variance=229%
  ...

ALL STABLE (<count> tests) — no action needed
```

## Step 5 — Root cause analysis for each flaky test

For every flaky test found, read its spec file and the page objects it uses, then diagnose the likely cause:

- **Missing wait** — an interaction fires before the target element is ready; fix is `locator.waitFor({ state: 'visible' })` in the page object
- **Race on navigation** — test asserts URL before redirect completes; fix is `page.waitForURL(pattern)` 
- **Order dependency** — test relies on state left by a previous test; fix is proper `beforeEach` isolation
- **Selector brittleness** — locator matches multiple elements or an off-screen one; fix is a more specific XPath
- **Timing on badge/counter update** — cart badge count read before DOM update; fix is `expect(badge).toHaveText('1')` (auto-retries) instead of `.textContent()`

## Step 6 — Apply fixes

For each flaky test where the root cause is clear, apply the fix directly. After all fixes, run `npm run quality:check` then run the previously-flaky tests 3 more times to confirm stability.

Do NOT mark a test as fixed until it passes all 3 confirmation runs.