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
│           Auth Setup Project            │  src/configuration/auth.setup.ts
│  (runs once; saves per-user storage     │
│   state to .auth/ before test suite)    │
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
Contain only orchestration and assertions. No locators, no raw Playwright API calls, no inline data. Grouped by feature module with a 1:1 mapping to application modules. 31 tests across 6 spec files.

### PageManager (`src/object-repository/page-manager.ts`)
Lazy-loaded registry. Page objects are instantiated on first access via the `??=` nullish assignment pattern. Injected into every test via a custom Playwright fixture. Test code can reference any page without worrying about construction order.

### Page Objects (`src/pages/`)
One class per application page. Each class:
- Declares all locators as `readonly` properties in the constructor
- Exposes action methods (`login()`, `addProductToCart()`) that encapsulate interaction sequences
- Waits for element visibility before interacting — never uses `networkidle` or `waitForTimeout`
- Never contains `expect()` assertions

### BasePage (`src/pages/base-page.ts`)
Holds locators and methods common across all pages: burger menu, cart badge, logout, page title. All page objects except `LoginPage` extend this.

### Auth Setup (`src/configuration/auth.setup.ts`)
Playwright's `setup` project — runs once before the suite. Authenticates `standard_user`, `problem_user`, and `performance_glitch_user` and saves their browser storage state to `.auth/`. The chromium project depends on setup and defaults to `standard_user` storage state. Tests needing a different user override via `test.use({ storageState: AUTH_FILES.<user> })`. Tests needing no auth use `test.use({ storageState: { cookies: [], origins: [] } })`.

### Custom Fixtures (`src/configuration/global-test-options.ts`)
Extends Playwright's `test` to inject `pageManager` into every test function. All spec files import `test` and `expect` from here — never directly from `@playwright/test`.

### Test Data Layer (`src/test-data/`)
- `users.ts` — typed `USERS` const with all SauceDemo credentials; single source of truth
- `checkout-data-factory.ts` — `CheckoutDataFactory` with static factory methods (`valid()`, `withMissingFirstName()`, `withMissingLastName()`, `withMissingPostalCode()`) using Faker for realistic data

### Utilities (`src/utilities/`)
- `constants.ts` — `WAITS`, `URLS`, `PAGE_TITLES`, `MESSAGES`, `PRODUCTS`, `INVENTORY` as typed const objects
- `element-utility.ts` — reusable helper wrappers (fill, click, getText) with built-in `waitFor`
- `page-sync-utility.ts` — `waitForPageLoad` (uses `'load'` state, never `networkidle`) and `waitForUrl`

## Locator Strategy

All locators use XPath against `data-test` attributes sourced from live DOM:

```typescript
page.locator("//input[@data-test='username']")
```

Priority: `data-test` > `id` > `class` (structural containers only). No CSS selectors anywhere.

## Synchronization Policy

Hard waits and network-based timing are banned:

| Banned | Replace with |
|---|---|
| `waitForLoadState('networkidle')` | `locator.waitFor({ state: 'visible' })` in page object |
| `waitForTimeout(ms)` | The specific condition being waited for |
| `waitForLoadState('domcontentloaded')` | `waitForLoadState('load')` in PageSyncUtility only |

Page `navigate()` methods wait for the page's primary element: `await this.primaryElement.waitFor({ state: 'visible' })`. Post-navigation assertions in tests use `page.waitForURL(pattern)`. Dynamic content (badges, counters) uses `expect(locator).toHaveText(value)` for auto-retry.

See `.claude/rules/synchronization.md` for the full canonical reference.

## Playwright Project Configuration

Two projects in `playwright.config.ts`:

| Project | Purpose |
|---|---|
| `setup` | Runs `auth.setup.ts`; authenticates all users and saves storage state |
| `chromium` | Runs the full test suite; depends on `setup`; defaults to `standard_user` auth |

This ensures auth files are always fresh before the test suite runs, and eliminates login overhead per test.

## Scalability

Adding a new page:
1. `src/pages/<page-name>.ts` extending `BasePage`
2. Lazy getter in `page-manager.ts`: `onFooPage(): FooPage { return (this.fooPage ??= new FooPage(this.page)); }`
3. Add URL to `URLS` in `constants.ts`
4. Reference via `pageManager.onFooPage()` in tests

Adding a new test module:
1. `src/tests/<module>/` directory
2. Create `<module>.spec.ts`, import from `@config/global-test-options`
3. Use `USERS` and factory pattern for test data

Adding coverage for a new user type:
1. Add user to `USERS` in `src/test-data/users.ts`
2. Add auth entry in `auth.setup.ts` userAuthEntries array
3. Add `AUTH_FILES` entry in `src/configuration/auth-state.ts`
4. Reference with `test.use({ storageState: AUTH_FILES.<user> })` in the spec

## Key Design Decisions

| Decision | Rationale |
|---|---|
| XPath over CSS | Stable against React component refactors; `data-test` survives styling changes |
| Lazy PageManager | No unused page instantiation; cleaner memory profile in parallel runs |
| Per-user storage state | Eliminates login overhead per test; enables multi-user parallel execution without credential sharing |
| `fullyParallel: true` | Each test creates its own browser context; no shared state |
| Factory over fixtures for data | Keeps data creation readable in test context; allows per-test variation |
| Element-based waits | Deterministic readiness signal vs. arbitrary network timing of `networkidle` |
| `setup` project pattern | Auth runs once per suite; all chromium tests start already authenticated |

## AI Tooling Context

The `.claude/` directory contains project-specific configuration for Claude Code:
- `CLAUDE.md` — full project constitution
- `SKILLS.md` — domain model, design decisions, key file paths
- `rules/` — `general.md`, `ui-tests.md`, `ci.md`, `synchronization.md`
- `commands/` — 5 slash commands: `generate-test`, `detect-flaky`, `add-page`, `coverage-gaps`, `fix-failing`
- `agents/` — 4 sub-agents: `test-reviewer`, `sync-auditor`, `locator-auditor`, `coverage-reporter`

Subdirectory `CLAUDE.md` files in `src/pages/`, `src/tests/`, `src/utilities/`, `src/test-data/`, `src/configuration/`, `src/object-repository/`, and `.github/` provide focused, non-duplicated context per directory.
