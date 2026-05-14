# Runbook: Incident Response

## CI Pipeline Failure

**Symptom**: GitHub Actions workflow fails; PR is blocked.

**Steps**:
1. Open the failing workflow run in GitHub Actions
2. Identify which job failed: `quality-check` or `test`
3. If `quality-check`: run `npm run quality:check` locally and fix violations
4. If `test`: download `playwright-report` artifact and open it to identify the failing test
5. Follow [Test Failure Triage](test-failure.md) runbook
6. Push fix to the PR branch; CI re-runs automatically

## Widespread Test Failures (>3 tests fail simultaneously)

**Likely cause**: Application change, network issue, or framework-breaking dependency update.

**Steps**:
1. Verify SauceDemo is reachable: `curl https://www.saucedemo.com`
2. Run a single smoke test locally: `npx playwright test --grep "@smoke" --headed`
3. If the app is down: pause CI and notify the application team
4. If a dependency update broke the framework: `git revert` the offending commit and open a tracking issue
5. If locators changed: run DOM extraction to get updated selectors, update page objects

## Escalation Path

1. SDET on duty investigates first
2. SDET Lead reviews if unresolved after 2 hours
3. Application team is notified if the root cause is an application defect
