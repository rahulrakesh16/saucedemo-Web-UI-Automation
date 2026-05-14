# Operations

## Environment Topology

| Environment | URL | Purpose |
|---|---|---|
| Production (SauceDemo) | https://www.saucedemo.com | Application under test |
| CI (GitHub Actions) | ubuntu-latest runner | Automated test execution |
| Local | Developer machine | Development, debugging, and authoring |

## Running Tests in Each Environment

```bash
# Local (default)
npm test

# CI mode (mimicked locally)
ENVIRONMENT=ci CI=true npm run test:ci

# Targeted module
npm run test:cart
npm run test:login
npm run test:inventory
npm run test:checkout
npm run test:e2e
```

## Health Check

Verify the application is reachable before running tests:

```bash
curl -o /dev/null -s -w "%{http_code}" https://www.saucedemo.com
# Expected: 200
```

If the app is unreachable, all tests will fail with navigation errors. Do not push to CI without verifying connectivity.

## Authentication / Storage State

The `auth.setup.ts` global setup runs once before the suite:
- Authenticates `standard_user`, `problem_user`, and `performance_glitch_user`
- Saves storage state to `.auth/` (gitignored)
- If `.auth/` files are missing or corrupt, delete the directory and re-run `npm test`

```bash
rm -rf .auth && npm test   # Force re-authentication
```

## Observability

- **Test results**: Playwright HTML report at `playwright-report/index.html` — open with `npx playwright show-report`
- **Detailed traces**: `test-results/<test-name>/trace.zip` on failure — open with `npx playwright show-trace <path>`
- **Screenshots**: `test-results/<test-name>/screenshot.png` on failure
- **Videos**: `test-results/<test-name>/video.webm` on failure
- **CI artifacts**: Uploaded to GitHub Actions for 30 days per run (both `playwright-report/` and `allure-results/`)
- **Allure report**: `npm run allure:generate && npm run allure:open` for enriched test reporting

## AI Tooling Operations

For common operational tasks, use the Claude Code slash commands:

| Situation | Command |
|---|---|
| Test failing in CI | `/fix-failing TC-<MODULE>-<NNN>` — diagnoses and fixes |
| Suspected flaky tests | `/detect-flaky 3` — runs suite 3 times and surfaces issues |
| Planning next sprint | `/coverage-gaps` — shows untested scenarios by priority |
| New page added to app | `/add-page <name> <url>` — scaffolds page object |
| Reviewing new test PR | Use `test-reviewer` sub-agent |

## Runbooks

- [Test Failure Triage](docs/runbooks/test-failure.md)
- [Deployment / Framework Release](docs/runbooks/deployment.md)
- [Incident Response](docs/runbooks/incident-response.md)

## On-Call / Escalation

| Role | Responsibility |
|---|---|
| SDET Lead | Framework issues, CI pipeline failures, auth setup issues |
| SDET Team | Individual test failures, locator updates, new test authoring |

Escalate to the application team if SauceDemo itself is unresponsive or its DOM has changed (indicated by widespread selector failures).
