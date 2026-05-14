# Contributing

## Onboarding (under 5 minutes)

```bash
git clone https://github.com/rahulrakesh16/saucedemo-Web-UI-Automation.git
cd saucedemo-Web-UI-Automation
npm install
npx playwright install chromium
npm test
```

Git hooks are installed automatically via `husky` during `npm install`. All 31 tests should pass on a clean setup.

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
- Use the `test-reviewer` Claude sub-agent for automated pre-review: spawn it via the Claude Code Agent tool targeting the changed files

## Adding Tests

The fastest path is the `/generate-test` slash command in Claude Code:

```
/generate-test TC-CART-006: Unauthenticated user accessing cart is redirected to login @negative @P1
```

This generates a complete, convention-compliant spec. For manual authoring:

1. Tests go in `src/tests/<module>/<module>.spec.ts`
2. Import `test` and `expect` from `@config/global-test-options` — never from `@playwright/test` directly
3. Use `USERS` from `src/test-data/users.ts` — never hardcode credentials
4. Use `CheckoutDataFactory` methods — never inline checkout objects
5. Use `pageManager.on<Page>()` — never instantiate pages directly
6. Name tests: `TC-<MODULE>-<NNN>: Description @tag @P<priority>`
7. For unauthenticated tests: `test.use({ storageState: { cookies: [], origins: [] } })`
8. For alternative users: `test.use({ storageState: AUTH_FILES.PROBLEM_USER })`

## Adding Page Objects

The fastest path is the `/add-page` slash command:

```
/add-page product-detail /product-detail.html
```

For manual authoring:

1. Create `src/pages/<page-name>.ts` — kebab-case enforced by ls-lint
2. Extend `BasePage` (or no extension for `LoginPage` — no nav bar)
3. All locators as `readonly` constructor properties using XPath + `data-test`
4. `navigate()` must wait for the page's primary element: `await this.element.waitFor({ state: 'visible' })`
5. Add `URL` constant to `src/utilities/constants.ts`
6. Add lazy getter to `src/object-repository/page-manager.ts`

## Synchronization Rules

These are hard rules — CI will not tell you, but code reviewers and the `sync-auditor` agent will:

- **Never use `waitForLoadState('networkidle')`** — replace with element visibility wait
- **Never use `waitForTimeout(ms)`** — find the specific condition and wait for it
- **In page objects**: `locator.waitFor({ state: 'visible' })` before every interaction
- **In tests after navigation**: `page.waitForURL(pattern)`

See `.claude/rules/synchronization.md` for the full canonical reference.

## AI Tooling

This project ships with Claude Code slash commands for common SDET tasks. Open Claude Code in this project and use:

| Command | When to use |
|---|---|
| `/generate-test <description>` | Before writing a new test spec |
| `/add-page <name> <url>` | Before creating a new page object |
| `/fix-failing [TC-ID]` | When a test is failing and you want a diagnosis |
| `/coverage-gaps [area]` | Before sprint planning — find what's untested |
| `/detect-flaky [N]` | Before a release — surface unstable tests |

Sub-agents for targeted review tasks:
- `test-reviewer` — pre-commit review against all conventions
- `sync-auditor` — full codebase scan for `networkidle`/`waitForTimeout` patterns
- `locator-auditor` — audit selectors for brittleness

## Code of Conduct

Be professional, constructive, and respectful. Reviews are about the code, not the contributor.
