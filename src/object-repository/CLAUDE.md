# Object Repository — `src/object-repository/`

> Project-wide conventions: root `CLAUDE.md` → `.claude/CLAUDE.md`

## File

`page-manager.ts` — lazy-loaded registry for all page objects. The single entry point used in every test via the `pageManager` fixture.

## Lazy-getter pattern (must be followed exactly)

```typescript
// 1. Private nullable field at the top of the class
private fooPage: FooPage | null = null;

// 2. Public accessor using null-coalescing assignment
onFooPage(): FooPage {
  return (this.fooPage ??= new FooPage(this.page));
}
```

- The `??=` operator initialises on first call and caches — do not use `if (!this.fooPage)` longhand
- Method name: `on<PascalCase>Page()` — e.g., `onInventoryPage()`, `onCartPage()`
- Return type is the concrete page class, not `BasePage` or `unknown`

## Rules

- Every new page in `src/pages/` requires a corresponding getter here before tests can use it
- Keep getters in the same order as the user journey: Login → Inventory → Cart → Checkout Step 1 → Step 2 → Complete
- Do not add business logic or assertions here — it is a registry, not a controller
