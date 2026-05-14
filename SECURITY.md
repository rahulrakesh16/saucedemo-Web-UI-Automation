# Security

## Credential Policy

- No credentials stored in source code
- All test users reference the `USERS` constant in `src/test-data/users.ts`
- SauceDemo credentials are publicly documented by Sauce Labs — they are not sensitive
- For any private environment, credentials must be stored in the CI/CD platform's secret store, never in YAML or committed files

## Storage State Security

Per-user browser storage state is saved to `.auth/` during the global auth setup:

| File | Contents |
|---|---|
| `.auth/standard-user.json` | Session cookies for `standard_user` |
| `.auth/problem-user.json` | Session cookies for `problem_user` |
| `.auth/performance-glitch-user.json` | Session cookies for `performance_glitch_user` |

**The `.auth/` directory is gitignored.** These files must never be committed. They contain session tokens that, while for a public demo application, represent the correct pattern to follow for any real test environment with sensitive credentials.

In CI, storage state is generated fresh each run by the `setup` project before any tests execute.

## Secret Management

- `.env` files are gitignored — never committed
- `.env.example` contains only placeholder values — safe to commit
- CI environment variables are injected via GitHub Actions `env:` blocks
- Workflow YAML contains no secret values
- If real credentials were needed: GitHub repository Secrets (Settings → Secrets → Actions), referenced as `${{ secrets.SECRET_NAME }}`

## Dependency Scanning

Run `npm audit` before releasing a new framework version:

```bash
npm audit                   # Full audit
npm audit fix               # Auto-fix low-risk issues
npm audit --omit=dev        # Production dependencies only
```

Zero critical or high CVEs is the expected baseline. The `prepare` script (Husky) runs on `npm install`, ensuring hooks are always active.

## OWASP Considerations

This is a test automation framework, not a production application. The following OWASP considerations apply:

- **A02 Cryptographic Failures**: No cryptographic operations in this codebase
- **A03 Injection**: XPath selectors use literal strings from constants, not user-controlled input — no injection risk. Constants are defined in `src/utilities/constants.ts`
- **A07 Identification and Authentication Failures**: Tests exercise authentication flows but do not implement auth logic; session state is isolated per browser context

## Static Analysis

ESLint with `@typescript-eslint/recommended` runs on every commit via Husky pre-commit hook and in CI. The `no-explicit-any` rule prevents unsafe type usage that could mask security-relevant type errors. `lint-staged` ensures only staged TypeScript files are checked on commit.

## License Compliance

All dependencies use permissive licenses (MIT, Apache-2.0, BSD). Run `npx license-checker` to audit the full dependency tree.
