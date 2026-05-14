# Page Objects — `src/pages/`

> Project-wide conventions: root `CLAUDE.md` → `.claude/CLAUDE.md` + `.claude/rules/ui-tests.md`

## What belongs here

One file per SauceDemo page. Every page class extends `BasePage` — except `LoginPage` (no nav bar).

## Structure contract

```typescript
export class FooPage extends BasePage {
  readonly someLocator: Locator;           // all locators: readonly, declared in constructor

  constructor(page: Page) {
    super(page);
    this.someLocator = page.locator("//element[@data-test='value']");
  }

  async navigate(): Promise<void> {
    await this.page.goto('/foo.html');
    await this.primaryLocator.waitFor({ state: 'visible' }); // never networkidle
  }

  async doAction(): Promise<void> { ... }    // action: async, Promise<void>
  async getValue(): Promise<string> { ... }  // data: explicit return type
}
```

## Hard rules

- **No `expect()` calls** — assertions live in spec files only
- **No `waitForLoadState('networkidle')` or `waitForTimeout`** — use `locator.waitFor({ state: 'visible' })` before every interaction
- **XPath + `data-test` only** — `page.locator("//tag[@data-test='x']")`; no CSS selectors
- **Explicit return types** on all public methods — no inference
- After adding a new page, register a lazy getter in `src/object-repository/page-manager.ts`
