# Security

## Credential Policy

- No credentials stored in source code
- All test users reference the `USERS` constant in `src/test-data/users.ts`
- SauceDemo credentials are publicly documented by Sauce Labs — they are not sensitive
- For any private environment, credentials must be stored in the CI/CD platform's secret store

## Secret Management

- `.env` files are gitignored — never committed
- `.env.example` contains only placeholder values — safe to commit
- CI environment variables are injected via GitHub Actions `env:` blocks
- Workflow YAML contains no secret values

## Dependency Scanning

Run `npm audit` before releasing a new framework version:

```bash
npm audit
npm audit fix        # Auto-fix low-risk issues
npm audit --omit=dev # Production dependencies only
```

Zero critical or high CVEs is the expected baseline.

## OWASP Compliance

This is a test automation framework, not a production application. The following OWASP considerations apply:
- **A02 Cryptographic Failures**: No cryptographic operations in this codebase
- **A03 Injection**: XPath selectors use literal strings from constants, not user input — no injection risk
- **A07 Identification and Authentication Failures**: Tests exercise authentication flows but do not implement auth logic

## Static Analysis

ESLint with `@typescript-eslint/recommended` runs on every commit via Husky pre-commit hook and in CI. The `no-explicit-any` rule prevents unsafe type usage that could mask security-relevant type errors.

## License Compliance

All dependencies use permissive licenses (MIT, Apache-2.0, BSD). Run `npx license-checker` to audit the full dependency tree.
