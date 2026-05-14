# Test Data — `src/test-data/`

> Project-wide conventions: root `CLAUDE.md` → `.claude/CLAUDE.md` + `.claude/rules/general.md`

## Files

| File | Purpose |
|---|---|
| `users.ts` | `USERS` const — all SauceDemo credentials, single source of truth |
| `checkout-data-factory.ts` | `CheckoutDataFactory` builder — generates checkout form data via faker |

## `USERS` reference

```
STANDARD · LOCKED_OUT · PROBLEM · PERFORMANCE_GLITCH · ERROR · VISUAL · INVALID
```

All typed as `SauceDemoUser` (`{ username: string; password: string }`). Never duplicate these values anywhere else in the codebase.

## `CheckoutDataFactory` usage

```typescript
CheckoutDataFactory.valid()                          // all fields populated with faker data
CheckoutDataFactory.withMissingField('firstName')    // omit one field for validation tests
CheckoutDataFactory.withMissingField('lastName')
CheckoutDataFactory.withMissingField('postalCode')
```

## Rules

- **Never add raw credential strings to spec files** — always import from `USERS`
- **Never create ad-hoc `{ firstName: '...', lastName: '...' }` objects in tests** — use the factory
- If a new SauceDemo user type is discovered, add it to `USERS` here with the correct type annotation
- Faker locale defaults to `en`; do not change without team agreement (postal code format matters)
