# Contributing

## Onboarding (under 5 minutes)

```bash
git clone https://github.com/rahulrakesh16/saucedemo-Web-UI-Automation.git
cd saucedemo-Web-UI-Automation
npm install
npx playwright install chromium
npm test
```

Git hooks are installed automatically via `husky` during `npm install`.

## Branching Strategy

Trunk-based development with short-lived feature branches.

| Branch | Purpose |
|---|---|
| `main` | Production-ready. Protected. PRs required. |
| `develop` | Integration branch for in-progress work. |
| `feat/<description>` | New test or framework feature |
| `fix/<description>` | Bug fix or broken test |
| `test/<description>` | Test additions without framework changes |
| `docs/<description>` | Documentation only |
| `ci/<description>` | CI pipeline changes |

Branch naming is enforced by the `commit-msg` hook. Use kebab-case descriptions.

## Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): Sentence case message
```

**Types:** `feat`, `fix`, `test`, `refactor`, `docs`, `chore`, `ci`, `perf`, `security`, `revert`

**Examples:**
```
test(login): Add locked out user negative test
feat(inventory): Add sort by price test coverage
fix(checkout): Update postal code XPath after DOM change
ci(workflow): Pin Playwright install to chromium only
```

The `commit-msg` hook validates format automatically. Invalid commits are rejected.

## Pull Request Process

1. Branch from `develop` for features; branch from `main` for hotfixes
2. Keep PRs focused — one logical change per PR
3. Fill in the PR template completely
4. Ensure `npm run quality:check` passes locally before pushing
5. Request review from CODEOWNERS (auto-assigned)
6. Merge only after CI passes and at least one approval

**PR Size:** PRs exceeding 400 changed lines should be split unless the change is inherently atomic.

## Code Review Expectations

- Reviews completed within 1 business day
- Reviewers check: correctness, locator stability, no hard waits, no inline data, no `any` types
- Authors respond to review comments within 1 business day

## Adding Tests

1. Tests go in `src/tests/<module>/<module>.spec.ts`
2. Import `test` and `expect` from `../../configuration/global-test-options`
3. Use `USERS` from `src/test-data/users.ts` — never hardcode credentials
4. Use factory methods for test data — never inline objects
5. Use `pageManager.on<Page>()` — never instantiate pages directly
6. Name tests: `TC-<MODULE>-<NNN>: Description @tag @P<priority>`

## Adding Page Objects

1. Create `src/pages/<page-name>-page.ts` — kebab-case enforced
2. Extend `BasePage` (or define independently for login page)
3. All locators as `readonly` constructor properties
4. Add lazy getter in `src/object-repository/page-manager.ts`

## Code of Conduct

Be professional, constructive, and respectful. Reviews are about the code, not the contributor.
