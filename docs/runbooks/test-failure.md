# Runbook: Test Failure Triage

## Symptom

One or more tests fail in CI or locally.

## Quick Path (Claude Code)

If you have Claude Code open in this project:

```
/fix-failing TC-<MODULE>-<NNN>
```

This command reproduces the failure, classifies the root cause, applies a fix, and verifies the suite is green.

## Manual Diagnosis Steps

### 1. Open the Playwright HTML report

```bash
npx playwright show-report
```

### 2. Identify the failure type

| Error type | Likely cause |
|---|---|
| `TimeoutError: locator.waitFor` | Element not found — selector stale or page not ready |
| `TimeoutError: page.waitForURL` | Navigation did not complete — check `waitForURL` target pattern |
| `AssertionError` | Expected vs actual mismatch — app behaviour may have changed |
| `NavigationError` | Page did not load — check network connectivity or `BASE_URL` |

### 3. Replay with trace viewer

```bash
npx playwright show-trace test-results/<test-name>/trace.zip
```

### 4. Re-run in headed mode

```bash
npx playwright test "TC-MOD-NNN" --headed --debug
```

### 5. Check for locator staleness

Verify the `data-test` attribute still exists on the element in the live SauceDemo DOM. If the attribute changed, update the XPath in the relevant page object constructor.

## Remediation Reference

| Root Cause | Fix |
|---|---|
| Selector changed in DOM | Update XPath in `src/pages/<page>.ts` constructor |
| Application behaviour changed | Update assertion expected value or `MESSAGES`/`PAGE_TITLES` constant |
| Missing wait before interaction | Add `await locator.waitFor({ state: 'visible' })` in page object method |
| Race on navigation | Add `await page.waitForURL(pattern)` in test after the triggering click |
| Test isolation failure | Verify `beforeEach` resets state; confirm tests are independent |
| Network timeout | Increase `navigationTimeout` in `playwright.config.ts` `use` block |

**Never fix timing issues with `waitForTimeout` or `networkidle` — they are banned.** See `.claude/rules/synchronization.md` for the correct patterns.

## Escalation

- Failure cannot be reproduced locally but consistently fails in CI → check GitHub Actions runner logs for network issues or resource constraints
- More than 3 tests fail simultaneously → see [Incident Response](incident-response.md) runbook
- Application appears to be down → pause CI and escalate to the application team
