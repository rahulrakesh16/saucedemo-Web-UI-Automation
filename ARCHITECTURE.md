# Architecture

## Overview

The framework implements a layered Page Object Model (POM) where each layer has a single, well-defined responsibility. Tests interact only with the `PageManager`, never with page internals directly.

```
┌─────────────────────────────────────────┐
│              Test Specs                 │  src/tests/**/*.spec.ts
│  (assertions + orchestration only)      │
└──────────────┬──────────────────────────┘
               │ uses
┌──────────────▼──────────────────────────┐
│            PageManager                  │  src/object-repository/page-manager.ts
│  (lazy-loaded registry of page objects) │
└──────────────┬──────────────────────────┘
               │ instantiates
┌──────────────▼──────────────────────────┐
│           Page Objects                  │  src/pages/*.ts
│  (locators + action methods per page)   │
└──────────────┬──────────────────────────┘
               │ extends
┌──────────────▼──────────────────────────┐
│             BasePage                    │  src/pages/base-page.ts
│   (shared header/nav locators + methods)│
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│           Custom Fixtures               │  src/configuration/global-test-options.ts
│  (injects PageManager into every test)  │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│           Test Data Layer               │  src/test-data/
│  users.ts + CheckoutDataFactory         │
└─────────────────────────────────────────┘
```

## Layers

### Test Specs (`src/tests/`)
Contain only orchestration and assertions. No locators, no raw Playwright API calls, no inline data. Grouped by feature module with a 1:1 mapping to application modules.

### PageManager (`src/object-repository/page-manager.ts`)
Lazy-loaded singleton. Page objects are instantiated on first access via the `??=` nullish assignment pattern. Injected into every test via a custom Playwright fixture. Allows test code to be refactored without touching individual page object constructors.

### Page Objects (`src/pages/`)
One class per application page. Each class:
- Declares all locators as `readonly` properties in the constructor
- Exposes action methods (`login()`, `addProductToCart()`) that encapsulate interaction sequences
- Never contains `expect()` assertions

### BasePage (`src/pages/base-page.ts`)
Abstract base class holding locators and methods common across all pages: burger menu, cart badge, logout, page title. All page objects except `LoginPage` extend this.

### Custom Fixtures (`src/configuration/global-test-options.ts`)
Extends Playwright's `test` to inject `pageManager` into every test function. This eliminates boilerplate and ensures consistent setup/teardown.

### Test Data Layer (`src/test-data/`)
- `users.ts` — typed `USERS` const with all SauceDemo credentials
- `checkout-data-factory.ts` — `CheckoutDataFactory` with static factory methods (`valid()`, `empty()`, `withMissingFirstName()`) using Faker for realistic data

### Utilities (`src/utilities/`)
- `constants.ts` — `WAITS`, `URLS`, `PAGE_TITLES`, `MESSAGES`, `PRODUCTS` as typed const objects
- `element-utility.ts` — reusable helper wrappers (fill, click, assert)
- `page-sync-utility.ts` — intelligent wait strategies

## Locator Strategy

All locators use XPath against `data-test` attributes sourced from live DOM extraction:

```typescript
page.locator("//input[@data-test='username']")
```

Priority: `data-test` > `id` > `class` (structural containers only).

## Scalability

Adding a new page:
1. `src/pages/new-page.ts` extending `BasePage`
2. Lazy getter in `page-manager.ts`
3. Reference via `pageManager.onNewPage()` in tests

Adding a new test module:
1. `src/tests/<module>/` directory
2. Import from `../../configuration/global-test-options`
3. Use `USERS` and factory pattern for test data

## Key Design Decisions

| Decision | Rationale |
|---|---|
| XPath over CSS | Stable against React component refactors; `data-test` survives styling changes |
| Lazy PageManager | No unused page instantiation; cleaner memory profile in parallel runs |
| No `storageState` | SauceDemo login is <1s; session caching adds complexity without benefit |
| `fullyParallel: true` | Each test creates its own browser context; no shared state |
| Factory over fixtures for data | Keeps data creation readable in test context; allows per-test variation |
