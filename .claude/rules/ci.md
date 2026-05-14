# CI/CD Conventions (.github/workflows/**)

## Pipeline Rules

- All action versions pinned to a major tag (e.g., `actions/checkout@v4`)
- No secrets in pipeline YAML files — use GitHub repository secrets
- `quality-check` job must complete before `test` job starts
- Upload test artifacts (`playwright-report/`, `allure-results/`) with `if: always()`
- `timeout-minutes` set on all jobs to prevent runaway builds

## Environment Variables

- `BASE_URL` injected via GitHub Actions `env:` block — never hardcoded in config
- `ENVIRONMENT=ci` triggers `profiles/.env.ci` loading in `playwright.config.ts`
- `CI=true` enables Playwright CI-specific settings (forbidOnly, retries: 2)

## Caching

- Node modules cached via `actions/setup-node` with `cache: 'npm'`
- `npm ci` used (not `npm install`) for reproducible installs from lockfile

## Branch Rules

- CI triggers on push to `main` and `develop`, and on PRs targeting `main`
- `concurrency` group cancels in-progress runs when new commits are pushed

## Prohibited

- Do not add `--no-verify` to any git commands in CI
- Do not skip the `quality-check` job
- Do not commit browser binaries or test result files
