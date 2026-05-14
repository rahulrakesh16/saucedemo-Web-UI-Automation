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
| No `storageState` | SauceDemo login is fast; no benefit to session caching |
| `fullyParallel: true` | Tests are isolated and stateless; safe to run in parallel |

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
| `src/object-repository/page-manager.ts` | Lazy-loaded page registry |
| `src/pages/base-page.ts` | Shared header/nav locators and methods |
| `src/utilities/constants.ts` | WAITS, URLS, PAGE_TITLES, MESSAGES, PRODUCTS |
| `src/test-data/users.ts` | All SauceDemo user credentials |
| `src/test-data/checkout-data-factory.ts` | CheckoutInfo builder |
| `playwright.config.ts` | Playwright config; reads from `profiles/.env.<ENVIRONMENT>` |

## Scalability Notes

To add a new page:
1. Create `src/pages/new-page.ts` extending `BasePage`
2. Add lazy getter in `src/object-repository/page-manager.ts`
3. Reference via `pageManager.onNewPage()` in tests

To add a new test module:
1. Create `src/tests/<module>/` directory
2. Import from `../../configuration/global-test-options`
3. Use `USERS` and factory pattern for test data
