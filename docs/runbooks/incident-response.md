# Runbook: Incident Response

## CI Pipeline Failure

**Symptom**: GitHub Actions workflow fails; PR is blocked.

**Steps**:
1. Open the failing workflow run in GitHub Actions
2. Identify which job failed: `quality-check`, `setup`, or `chromium`
3. If `quality-check`: run `npm run quality:check` locally and fix violations
4. If `setup` (auth): check `auth.setup.ts` — a change to USERS or BASE_URL may have broken login
5. If `chromium` (tests): download `playwright-report` artifact and open it to identify failing tests
6. Follow [Test Failure Triage](test-failure.md) runbook, or use `/fix-failing TC-<MODULE>-<NNN>` in Claude Code
7. Push fix to the PR branch; CI re-runs automatically

## Auth Setup Failure

**Symptom**: All tests fail immediately with auth errors or the `setup` project fails.

**Steps**:
1. Verify SauceDemo is reachable: `curl https://www.saucedemo.com`
2. Check that `USERS.STANDARD.username` and `USERS.PROBLEM.username` credentials still work (Sauce Labs occasionally resets their demo)
3. If credentials changed, update `src/test-data/users.ts` and re-run
4. Locally: `rm -rf .auth && npm test` to force a clean re-authentication

## Widespread Test Failures (more than 3 tests fail simultaneously)

**Likely causes**: Application DOM change, SauceDemo outage, or framework-breaking dependency update.

**Steps**:
1. Verify SauceDemo is reachable: `curl https://www.saucedemo.com`
2. Run a single smoke test locally: `npx playwright test --grep "@smoke" --headed`
3. If the app is down: pause CI, notify the application team, retry in 30 minutes
4. If locators changed: run the `locator-auditor` Claude sub-agent to identify broken selectors across all page objects, then update
5. If a dependency update broke the framework: `git revert` the offending commit and open a tracking issue
6. If an app UI change caused widespread assertion failures: update `MESSAGES` / `PAGE_TITLES` constants first, then update selectors

## Suspected Flakiness Spike

**Symptom**: Tests that were previously stable start failing intermittently in CI.

**Steps**:
1. Run `/detect-flaky 3` in Claude Code — it runs the suite 3 times and classifies unstable tests
2. Or manually: `npx playwright test --repeat-each=3 --retries=0`
3. Common causes: missing `waitFor` before interaction, race on navigation, selector matches stale element
4. **Never add `waitForTimeout` or `networkidle` as a fix** — see `.claude/rules/synchronization.md`
5. Apply element-based waits: `locator.waitFor({ state: 'visible' })` in the page object, or `page.waitForURL(pattern)` in the test

## Escalation Path

1. SDET on duty investigates first
2. SDET Lead reviews if unresolved after 2 hours
3. Application team is notified if the root cause is an application defect or SauceDemo outage
