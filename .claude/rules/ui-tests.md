# UI Test Conventions (src/tests/**)

## Locator Strategy

Priority order (highest to lowest reliability):
1. `//element[@data-test='value']` — preferred for all SauceDemo elements
2. `//element[@id='value']` — fallback when `data-test` is absent
3. `//element[@class='exact-class']` — only for container/structural elements

Never use:
- CSS selectors (`.class`, `#id`) — use XPath equivalents
- Text-based locators (`getByText`) for form inputs
- `nth()` without a comment explaining why ordering is stable

## Page Object Rules

- Each page class extends `BasePage` (except `LoginPage` which has no nav)
- All locators defined in the constructor as `readonly` class properties
- Action methods (e.g., `login()`, `addProductToCart()`) are `async` and return `Promise<void>`
- Data-returning methods (e.g., `getErrorMessage()`) return `Promise<string>` or `Promise<number>`
- No `expect()` assertions inside page objects — keep assertions in test files

## Test File Rules

- Import `test` and `expect` from `../../configuration/global-test-options`
- Use `test.describe()` with module name as the group label
- Use `test.beforeEach()` for common navigation/login steps
- Test name format: `TC-<MODULE>-<NNN>: Description @tag @tag @P<priority>`
- Use `USERS` constants — never hardcode credentials in test files
- Use `CheckoutDataFactory` or equivalent factories — never inline test data objects

## Wait Strategy

- Use `locator.waitFor({ state: 'visible' })` before interactions in page objects
- Use `page.waitForURL(pattern)` after navigation actions in tests
- Use Playwright's built-in auto-waiting for `click()`, `fill()`, `expect()`
- Never use `page.waitForTimeout()` — it is a hard wait and banned

## Test Isolation

- Each test must be fully independent — no shared state between tests
- Tests that modify cart state must start from a fresh login
- `test.beforeEach` handles login; no test should depend on another test's side effects
