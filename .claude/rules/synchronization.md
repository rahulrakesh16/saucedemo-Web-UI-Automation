# Synchronization & Wait Strategy

This rule overrides any general Playwright guidance. Follow this exactly.

## Allowed wait mechanisms (in priority order)

| Mechanism | Where to use |
|---|---|
| Playwright auto-waiting | `click()`, `fill()`, `selectOption()`, `expect(locator)` — use freely, no explicit wait needed |
| `locator.waitFor({ state: 'visible' })` | In page object action methods, before every interaction on a potentially-slow element |
| `page.waitForURL(pattern)` | In test files, after a navigation action (click that triggers route change) |
| `expect(page).toHaveURL(pattern)` | Assertions on URL — auto-retries; prefer over a waitForURL + separate assertion |
| `waitForLoadState('load')` | Only in `PageSyncUtility.waitForPageLoad` — nowhere else |

## Banned — never use

| Banned | Why | Fix instead |
|---|---|---|
| `waitForLoadState('networkidle')` | Arbitrary 500ms quiet heuristic — fails under slow networks, passes on fast ones hiding real races | Wait for a specific element or URL |
| `waitForTimeout(ms)` | Hard sleep — always wrong | Identify what you're waiting *for* and wait for that thing specifically |
| `waitForLoadState('domcontentloaded')` | Fires before resources load; not a reliable readiness signal for SPAs | Use `'load'` or element visibility |

## Page navigate() pattern

Every page object's `navigate()` method must wait for its primary content element:

```typescript
async navigate(): Promise<void> {
  await this.page.goto('/some-page.html');
  await this.primaryElement.waitFor({ state: 'visible' }); // ← definitive readiness signal
}
```

## Post-navigation assertions in tests

```typescript
// WRONG — network-based guess:
await someButton.click();
await page.waitForLoadState('networkidle');
await expect(page).toHaveURL('/next-page');

// RIGHT — URL-based certainty:
await someButton.click();
await page.waitForURL(/next-page/);
await expect(page).toHaveURL(/next-page/); // optional second assertion now cheap
```

## Redirect detection (unauthenticated access tests)

```typescript
// WRONG:
await page.goto(URLS.INVENTORY);
await page.waitForLoadState('networkidle');

// RIGHT — wait for the redirect to resolve:
await page.goto(URLS.INVENTORY);
await page.waitForURL('/');
```

## Dynamic content (cart badge, item counts)

Use web-first assertions so Playwright auto-retries until the DOM updates:

```typescript
// WRONG — reads value before DOM update:
const count = await badge.textContent();
expect(count).toBe('1');

// RIGHT — retries until text matches:
await expect(badge).toHaveText('1');
```