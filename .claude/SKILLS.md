# Architectural Context for AI Tooling

## Domain Model

SauceDemo is a React SPA e-commerce demo app. It has no iframes. The full user flow is:

1. Login (`/`) → Inventory (`/inventory.html`) → Cart (`/cart.html`) → Checkout Step 1 (`/checkout-step-one.html`) → Checkout Step 2 (`/checkout-step-two.html`) → Complete (`/checkout-complete.html`)

## Design Decisions

| Decision | Rationale |
|---|---|
| XPath with `data-test` attributes | Most stable selectors; resistant to CSS/class changes |
| PageManager with lazy loading | Single entry point; avoids instantiating unused pages |
| Custom `test` fixture | Injects `pageManager` into every test automatically |
| `CheckoutDataFactory` builder | Keeps test files free of inline data; generates realistic faker data |
| `USERS` const object | Single source of truth; prevents credential duplication across specs |
| Per-user `storageState` via `auth.setup.ts` | Eliminates login overhead per test; enables multi-user parallel execution; each user's session saved to `.auth/<user>.json` |
| `fullyParallel: true` | Tests are isolated and stateless; safe to run in parallel |
| Element-based waits only | `locator.waitFor({ state: 'visible' })` is deterministic; `networkidle` is an arbitrary timing heuristic and is banned |

## Integration Points

- **Application**: https://www.saucedemo.com (external, no API access needed)
- **CI**: GitHub Actions — triggered on push/PR to main/develop
- **Reporting**: Allure HTML reports uploaded as CI artifacts

## Data Flow

```
Test spec
  → PageManager (via test fixture)
    → Page Object (login/inventory/cart/checkout pages)
      → Playwright Locator (XPath selector)
        → Browser DOM
```

Test data flows:
```
USERS constant / CheckoutDataFactory.valid()
  → Page Object action method (e.g., login(), fillCheckoutInfo())
    → Playwright .fill() / .click()
```

## Key File Paths

| File | Purpose |
|---|---|
| `src/configuration/global-test-options.ts` | Custom `test` with `pageManager` fixture |
| `src/configuration/auth.setup.ts` | Global setup — authenticates users, saves storage state to `.auth/` |
| `src/configuration/auth-state.ts` | `AUTH_FILES` constants — paths to per-user storage state files |
| `src/object-repository/page-manager.ts` | Lazy-loaded page registry |
| `src/pages/base-page.ts` | Shared header/nav locators and methods |
| `src/utilities/constants.ts` | WAITS, URLS, PAGE_TITLES, MESSAGES, PRODUCTS, INVENTORY |
| `src/utilities/page-sync-utility.ts` | `waitForPageLoad` (uses `'load'`, not `networkidle`) and `waitForUrl` |
| `src/test-data/users.ts` | All SauceDemo user credentials |
| `src/test-data/checkout-data-factory.ts` | CheckoutInfo builder |
| `playwright.config.ts` | Playwright config; `setup` + `chromium` projects; reads `profiles/.env.<ENVIRONMENT>` |
| `.claude/rules/synchronization.md` | Canonical wait strategy — banned patterns and correct replacements |

## Scalability Notes

To add a new page:
1. Create `src/pages/new-page.ts` extending `BasePage`
2. Add URL to `URLS` in `src/utilities/constants.ts`
3. Add lazy getter in `src/object-repository/page-manager.ts`
4. Reference via `pageManager.onNewPage()` in tests
5. Or use `/add-page <name> <url>` Claude Code slash command

To add a new test module:
1. Create `src/tests/<module>/` directory
2. Import from `@config/global-test-options` (never from `@playwright/test` directly)
3. Use `USERS` and factory pattern for test data
4. Or use `/generate-test <description>` Claude Code slash command

To add a new user type with storage state:
1. Add to `USERS` in `src/test-data/users.ts`
2. Add to `userAuthEntries` in `src/configuration/auth.setup.ts`
3. Add `AUTH_FILES` entry in `src/configuration/auth-state.ts`
4. Reference with `test.use({ storageState: AUTH_FILES.<user> })` in specs
