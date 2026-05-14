## Description

<!-- Describe what this PR does and why -->

## Type of Change

- [ ] New test(s)
- [ ] Bug fix (broken test or flaky test)
- [ ] Refactor (no functional change)
- [ ] Locator update (DOM change in SauceDemo)
- [ ] CI/CD change
- [ ] Documentation update
- [ ] Framework improvement
- [ ] New page object
- [ ] AI tooling (commands, agents, rules, CLAUDE.md)

## Test Coverage

<!-- List the test cases added, modified, or removed -->

| TC-ID | Description | Type |
|---|---|---|
| TC-XXX-NNN | ... | Positive / Negative / E2E |

## Checklist

### Code Quality
- [ ] `npm run quality:check` passes locally (ts:check + lint + format:check + ls-lint)
- [ ] All 31 tests pass with `npm test`
- [ ] No TypeScript `any` types introduced

### Test Conventions
- [ ] `test` and `expect` imported from `@config/global-test-options`, not `@playwright/test`
- [ ] Test names follow `TC-<MODULE>-<NNN>: Description @tag @P<priority>` format
- [ ] No hardcoded credentials — `USERS.*` constants used
- [ ] No inline checkout objects — `CheckoutDataFactory` used
- [ ] No hardcoded URL strings — `URLS.*` constants used

### Locators
- [ ] All locators use XPath with `data-test` attributes
- [ ] No CSS selectors (`.class`, `#id`) introduced

### Synchronization (hard gate)
- [ ] No `waitForLoadState('networkidle')` added
- [ ] No `waitForTimeout(ms)` added
- [ ] Page object `navigate()` waits for element visibility, not network state
- [ ] Post-navigation assertions in tests use `page.waitForURL()` or `expect(page).toHaveURL()`

### Page Objects (if new page added)
- [ ] Page class extends `BasePage` (or justified exception documented)
- [ ] Locators declared as `readonly` in constructor
- [ ] No `expect()` assertions inside page object methods
- [ ] Lazy getter added to `PageManager`
- [ ] URL added to `URLS` constant

### Auth / Storage State (if relevant)
- [ ] New users added to `auth.setup.ts` and `auth-state.ts` if needed
- [ ] `.auth/` files not committed (gitignored)
- [ ] Unauthenticated tests use `test.use({ storageState: { cookies: [], origins: [] } })`

### Documentation
- [ ] Documentation updated if framework-level changes were made
- [ ] `CLAUDE.md` files updated if architecture or conventions changed
- [ ] Commit messages follow Conventional Commits format

### AI Review (optional but recommended)
- [ ] Ran `test-reviewer` sub-agent on changed spec/page files before submitting
