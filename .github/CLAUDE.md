# CI/CD — `.github/`

> Full CI conventions: root `CLAUDE.md` → `.claude/rules/ci.md`

## Workflows

| File | Purpose |
|---|---|
| `workflows/playwright.yml` | Main pipeline: quality-check → test → upload artifacts |

## What you must not touch without explicit instruction

- Pinned action versions (e.g., `actions/checkout@v4`) — never upgrade ad-hoc
- The `quality-check` job gate — `test` must depend on it
- Artifact upload steps — they use `if: always()` intentionally (upload on failure too)
- `CI=true` and `ENVIRONMENT=ci` env vars — they change Playwright behaviour

## Safe to modify

- `timeout-minutes` values if jobs genuinely need more time
- Branch trigger list (`push:` / `pull_request:` targets)
- Notification steps (Slack, GitHub status checks) if adding observability

## Secrets

All credentials go in GitHub repository secrets, referenced as `${{ secrets.NAME }}`. Never write a raw value into a workflow file.

## Concurrency

The `concurrency:` block is intentional — it cancels stale runs when new commits are pushed. Do not remove it.
