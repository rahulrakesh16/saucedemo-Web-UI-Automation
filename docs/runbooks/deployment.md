# Runbook: Deployment

This framework does not deploy an application — it tests one. This runbook covers releasing a new framework version.

## Releasing a New Framework Version

1. Ensure all tests pass on `develop`: `npm test`
2. Ensure quality gate passes: `npm run quality:check`
3. Create a PR from `develop` → `main`
4. Obtain at least one CODEOWNERS approval
5. Confirm CI passes (quality-check + test jobs)
6. Merge the PR (squash or merge commit)
7. Tag the release: `git tag v<semver> && git push origin v<semver>`

## Updating Playwright or Browsers

```bash
npm install @playwright/test@latest
npx playwright install chromium
npm test
```

Verify all tests pass before committing the `package-lock.json` update.

## Updating ESLint Configuration

1. Make the config change in `eslint.config.mjs`
2. Run `npm run lint:fix` to auto-fix any new violations
3. Manually fix any remaining violations (no suppressions without justification)
4. Run `npm run quality:check` to confirm clean pass
5. Commit with `chore(eslint): Description`
