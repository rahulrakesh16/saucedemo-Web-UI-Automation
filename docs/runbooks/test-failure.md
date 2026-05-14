# Runbook: Test Failure Triage

## Symptom

One or more tests fail in CI or locally.

## Diagnosis Steps

1. **Open the Playwright HTML report**
   ```bash
   npx playwright show-report
   ```

2. **Identify the failure type**
   - `TimeoutError` → locator not found or page not loaded; check selector or add `waitFor`
   - `AssertionError` → expected vs actual mismatch; check if app behaviour changed
   - `NavigationError` → page did not load; check network connectivity or base URL

3. **Replay the failure with trace viewer**
   ```bash
   npx playwright show-trace test-results/<test-name>/trace.zip
   ```

4. **Re-run in headed mode for visual inspection**
   ```bash
   npx playwright test <test-file> --headed --debug
   ```

5. **Check for locator staleness**
   - Verify the `data-test` attribute still exists in the live DOM
   - Run the DOM extraction script if needed

## Remediation

| Root Cause | Fix |
|---|---|
| Locator changed in DOM | Update XPath in the page object |
| Application behaviour changed | Update assertion in the test spec |
| Race condition / timing issue | Add `waitFor({ state: 'visible' })` before interaction |
| Test isolation failure | Verify `beforeEach` resets state; check cart state between tests |
| Network timeout | Increase `navigationTimeout` in `playwright.config.ts` |

## Escalation

If the failure cannot be reproduced locally and only happens in CI: check GitHub Actions runner logs for network issues. If the application itself is down, pause the CI run and escalate to the application team.
