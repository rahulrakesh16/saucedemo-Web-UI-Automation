# CI/CD

## Pipeline Architecture

```
push/PR to main or develop
          │
          ▼
┌─────────────────────┐
│   quality-check     │  TypeScript + ESLint + Prettier + ls-lint
└──────────┬──────────┘
           │ (must pass before test job starts)
           ▼
┌─────────────────────┐
│   setup project     │  auth.setup.ts — authenticates users, saves .auth/ storage state
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│  chromium project   │  31 Playwright tests (fullyParallel, 2 workers)
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│   upload artifacts  │  playwright-report/ + allure-results/ (30 days)
└─────────────────────┘
```

## Playwright Projects

The `playwright.config.ts` defines two projects:

| Project | Role | Depends on |
|---|---|---|
| `setup` | Runs `auth.setup.ts` once before the suite; writes `.auth/*.json` storage state files | — |
| `chromium` | Runs all 31 tests; defaults to `standard_user` storage state | `setup` |

This eliminates per-test login overhead and enables per-user parallel execution. Tests needing a different user override storage state at the describe level.

## Triggers

| Event | Trigger |
|---|---|
| Push to `main` | Full pipeline |
| Push to `develop` | Full pipeline |
| Pull request to `main` | Full pipeline |

A `concurrency` group cancels in-progress runs when new commits are pushed to the same branch.

## Environment Variables in CI

| Variable | Source | Value |
|---|---|---|
| `BASE_URL` | Workflow `env:` block | `https://www.saucedemo.com` |
| `ENVIRONMENT` | Workflow `env:` block | `ci` |
| `CI` | Workflow `env:` block | `true` |

No secrets are required — SauceDemo is a public application with publicly documented credentials.

## Caching

- Node modules cached via `actions/setup-node` with `cache: 'npm'`
- Playwright browser binaries cached by Playwright's own cache mechanism
- `npm ci` used (not `npm install`) for lockfile-based reproducible installs

## CI-Specific Playwright Settings

When `CI=true` in `playwright.config.ts`:
- `forbidOnly: true` — fails the build if `test.only` is committed
- `retries: 2` — retries each failing test up to twice before marking as failed
- `workers: 2` — two parallel chromium workers

## Artifacts

| Artifact | Path | Retention |
|---|---|---|
| Playwright HTML report | `playwright-report/` | 30 days |
| Allure results | `allure-results/` | 30 days |
| Traces / screenshots / videos | Inside `playwright-report/` | 30 days |

All artifact upload steps use `if: always()` — artifacts are uploaded even when tests fail.

## Secret Management

This project uses no secrets. The SauceDemo application is a public demo with published credentials. If the application under test were private:
- Credentials would be stored in GitHub repository Secrets (Settings → Secrets and variables → Actions)
- Referenced as `${{ secrets.SECRET_NAME }}` in workflow YAML — never hardcoded

## Rollback / Failure Response

If tests fail in CI:
1. Download the `playwright-report` artifact from the failed run
2. Open it to identify the failing test and its error message
3. Open the trace file (`.zip`) in the report for step-by-step replay
4. Fix locally with `npx playwright test --grep "TC-ID" --headed --debug`
5. Use `/fix-failing TC-<MODULE>-<NNN>` in Claude Code for AI-assisted diagnosis

See [docs/runbooks/incident-response.md](docs/runbooks/incident-response.md) for systematic CI failure handling.
