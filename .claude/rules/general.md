# General Conventions

## Naming

- TypeScript files: `kebab-case.ts` (enforced by ls-lint)
- Classes: `PascalCase`
- Functions and variables: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Test IDs: `TC-<MODULE>-<NNN>` (e.g., `TC-LOGIN-001`)

## Code Style

- Explicit return types on all functions — no inference for public methods
- No `any` type — use `unknown` and narrow, or define an interface
- No unused imports, variables, or parameters
- Max function length: 100 lines (non-blank, non-comment)
- Max cyclomatic complexity: 10

## Imports

- Use path aliases defined in `tsconfig.json`: `@pages/*`, `@utils/*`, `@test-data/*`, `@config/*`, `@object-repository/*`
- Keep imports alphabetically sorted within groups

## Comments

- Write no comments unless the reason is non-obvious
- Never describe what code does — name the code to be self-explanatory
- Acceptable comment: a workaround, a hidden constraint, or a surprising invariant

## Git

- Commits follow Conventional Commits: `type(scope): Sentence case message`
- Branch naming: `feat/description`, `fix/description`, `test/description`, `docs/description`
- No force push to `main`
