Scaffold a complete new page object for the SauceDemo automation project and wire it into PageManager.

$ARGUMENTS

Expected argument format: `<page-name> <url-path>`
Examples:
  - `product-detail /product-detail.html`
  - `checkout-complete /checkout-complete.html` (if it doesn't already exist)

## Step 1 — Gather context

Read these files before writing anything:
- `src/pages/base-page.ts` — understand BasePage's constructor signature and available shared locators/methods
- `src/object-repository/page-manager.ts` — understand the lazy-getter pattern to replicate exactly
- `src/utilities/constants.ts` — check if the URL already exists in URLS; if not, add it
- An existing page object (e.g., `src/pages/inventory-page.ts`) — use as a structural reference

## Step 2 — Create the page object file

File path: `src/pages/<page-name>.ts` (kebab-case, enforced by ls-lint)

Template to follow:
```typescript
import { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class <PascalCaseName>Page extends BasePage {
  // Declare all locators as readonly class properties
  readonly <locatorName>: Locator;

  constructor(page: Page) {
    super(page);
    // XPath with data-test attributes — inspect the real SauceDemo page to get accurate selectors
    this.<locatorName> = page.locator("//element[@data-test='value']");
  }

  async navigate(): Promise<void> {
    await this.page.goto('<url-path>');
    // Wait for the page's primary content element — never use networkidle
    await this.<primaryLocator>.waitFor({ state: 'visible' });
  }

  // Action methods: async, return Promise<void>
  // Data methods: return Promise<string> or Promise<number>
  // No expect() calls inside page objects
}
```

**Locator rules**:
- All selectors use XPath: `page.locator("//element[@data-test='value']")`
- Fallback to `[@id='value']` only when `data-test` is absent
- No CSS selectors

**Method rules**:
- All public methods have explicit return types
- Action methods (`click*`, `fill*`, `navigate`) return `Promise<void>`
- Data methods (`get*`, `is*`) return `Promise<string>`, `Promise<number>`, or `Promise<boolean>`
- No `any` type

## Step 3 — Add the URL constant

If the URL is not already in `src/utilities/constants.ts` URLS object, add it:
```typescript
<PAGE_NAME>: '/<url-path>',
```

## Step 4 — Register in PageManager

In `src/object-repository/page-manager.ts`, add a lazy getter following the exact same pattern as existing getters:
```typescript
on<PascalCaseName>Page(): <PascalCaseName>Page {
  return (this.<camelCaseName>Page ??= new <PascalCaseName>Page(this.page));
}
```

Also add the private nullable field at the top of the class:
```typescript
private <camelCaseName>Page: <PascalCaseName>Page | null = null;
```

And the import at the top of the file.

## Step 5 — Quality check

Run `npm run quality:check` and fix any issues before reporting done.

## Step 6 — Report

Show:
- The new page object file path and key locators added
- The PageManager method name to use in tests: `pageManager.on<PascalCaseName>Page()`
- A usage snippet showing how to use the new page in a test's `beforeEach`
- Any locators you could not determine (SauceDemo page not accessible) — flag these for the user to fill in