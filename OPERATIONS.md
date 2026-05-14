# Operations

## Environment Topology

| Environment | URL | Purpose |
|---|---|---|
| Production (SauceDemo) | https://www.saucedemo.com | Application under test |
| CI (GitHub Actions) | ubuntu-latest runner | Automated test execution |
| Local | Developer machine | Development and debugging |

## Running Tests in Each Environment

```bash
# Local
ENVIRONMENT=local npm test

# CI (mimicked locally)
ENVIRONMENT=ci CI=true npm run test:ci
```

## Health Check

Verify the application is reachable before running tests:

```bash
curl -o /dev/null -s -w "%{http_code}" https://www.saucedemo.com
# Expected: 200
```

## Observability

- **Test results**: Playwright HTML report at `playwright-report/index.html`
- **Detailed traces**: `test-results/<test-name>/trace.zip` (on failure)
- **Screenshots**: `test-results/<test-name>/screenshot.png` (on failure)
- **Videos**: `test-results/<test-name>/video.webm` (on failure)
- **CI artifacts**: Uploaded to GitHub Actions for 30 days per run

## Runbooks

- [Test Failure Triage](docs/runbooks/test-failure.md)
- [Deployment](docs/runbooks/deployment.md)
- [Incident Response](docs/runbooks/incident-response.md)

## On-Call / Escalation

| Role | Responsibility |
|---|---|
| SDET Lead | Framework issues, CI pipeline failures |
| SDET Team | Individual test failures, locator updates |
