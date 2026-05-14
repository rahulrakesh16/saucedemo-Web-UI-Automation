# CI/CD

## Pipeline Architecture

```
push/PR to main or develop
          │
          ▼
┌─────────────────────┐
│   quality-check     │  TypeScript + ESLint + Prettier + ls-lint
└──────────┬──────────┘
           │ (must pass)
           ▼
┌─────────────────────┐
│       test          │  Playwright Chromium tests (parallel, 2 workers)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   upload artifacts  │  playwright-report/ + allure-results/ (30 days)
└─────────────────────┘
```

## Triggers

| Event | Trigger |
|---|---|
| Push to `main` | Full pipeline |
| Push to `develop` | Full pipeline |
| Pull request to `main` | Full pipeline |

## Environment Variables in CI

| Variable | Source | Value |
|---|---|---|
| `BASE_URL` | Workflow `env:` block | `https://www.saucedemo.com` |
| `ENVIRONMENT` | Workflow `env:` block | `ci` |
| `CI` | Workflow `env:` block | `true` |

No secrets are required — SauceDemo is a public application with publicly documented credentials.

## Caching

- Node modules cached via `actions/setup-node` `cache: 'npm'`
- Playwright browser binaries cached by Playwright's own cache mechanism
- `npm ci` used (not `npm install`) for lockfile-based reproducible installs

## CI-Specific Playwright Settings

When `CI=true`:
- `forbidOnly: true` — fails if `test.only` is committed
- `retries: 2` — retries flaky tests up to twice
- `workers: 2` — two parallel workers

## Artifacts

| Artifact | Path | Retention |
|---|---|---|
| Playwright HTML report | `playwright-report/` | 30 days |
| Allure results | `allure-results/` | 30 days |
| Test result traces/screenshots | Inside `playwright-report/` | 30 days |

## Secret Management

This project uses no secrets. The SauceDemo application is a public demo with published credentials. If the application under test were private, secrets would be stored in GitHub repository secrets (Settings → Secrets and variables → Actions) and referenced as `${{ secrets.SECRET_NAME }}` — never hardcoded in workflow YAML.

## Rollback

Tests validate the application, not a deployment. If tests fail:
1. Check the uploaded `playwright-report/` artifact for failure details
2. Check the trace file (`.zip`) for step-by-step replay
3. Re-run the specific failing test locally with `--headed --debug`
4. Fix the test or raise an application defect as appropriate
