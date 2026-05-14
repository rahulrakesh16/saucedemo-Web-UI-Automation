Audit the SauceDemo test suite and produce a prioritised list of coverage gaps — untested flows, missing user types, and edge cases that should exist but don't.

$ARGUMENTS

If a specific area is named in the arguments (e.g., "checkout" or "problem_user"), focus the analysis there. Otherwise perform a full audit.

## Step 1 — Build the coverage matrix

Read every spec file under `src/tests/`:
- `src/tests/login/login.spec.ts`
- `src/tests/inventory/inventory.spec.ts`
- `src/tests/inventory/inventory.problem-user.spec.ts`
- `src/tests/cart/cart.spec.ts`
- `src/tests/checkout/checkout.spec.ts`
- `src/tests/e2e/purchase-flow.spec.ts`

For each test, extract: TC-ID, user type used, page/flow covered, scenario type (positive/negative/edge).

## Step 2 — Map against the full SauceDemo user roster

SauceDemo has 6 user types with distinct behaviours. Check coverage for each:

| User | Expected behaviour | Currently tested? |
|---|---|---|
| `STANDARD` | Fully functional baseline | Mostly yes |
| `LOCKED_OUT` | Cannot log in | Login error only |
| `PROBLEM` | Broken images, sort doesn't work, add-to-cart may misbehave | Partial |
| `PERFORMANCE_GLITCH` | Slow responses (5s+ load times) | Unknown |
| `ERROR` | Random errors mid-flow | Unknown |
| `VISUAL` | Subtle visual differences | Unknown |

For each user not currently tested on a given flow, flag it as a gap.

## Step 3 — Map against the full user journey

Check every page and transition:

```
Login → Inventory → [Product Detail?] → Cart → Checkout Step 1 → Checkout Step 2 → Complete
                                          ↑
                               Continue Shopping loop
```

Cross-check:
- Direct URL access while unauthenticated (currently: inventory only — what about cart, checkout pages?)
- Cart badge persistence across page navigations
- Product detail page (if it exists in the app)
- Removing items directly from the cart (not just from inventory)
- Cart persists after browser back navigation
- Error recovery: dismiss error banner and re-submit
- Checkout cancel at step 1 returns to cart (covered?) — check
- Checkout cancel at step 2 (covered?) — check
- Order completion clears the cart
- All 6 sort options thoroughly tested or just some?

## Step 4 — Check tag balance

Count tests per tag:
- `@smoke` — should cover all P1 critical paths; flag if any critical path lacks smoke coverage
- `@P1` vs `@P2` vs `@P3` — flag if no P3 tests exist (edge cases often go untested)
- `@negative` — flag pages that have zero negative tests

## Step 5 — Produce a prioritised gap report

Format:

```
COVERAGE GAP REPORT — SauceDemo Suite
======================================

CRITICAL GAPS (P1 — should be addressed before next release)
  [ ] TC-INV-XXX: Unauthenticated direct access to /cart.html redirects to login
      Why: Only /inventory.html is tested for redirect; /cart.html and /checkout-*.html are not
  [ ] TC-CHK-XXX: error_user encounters error during checkout and sees error message
      Why: error_user has zero test coverage beyond login
  ...

HIGH-VALUE GAPS (P2 — good ROI, catches real regressions)
  [ ] TC-INV-PU-XXX: problem_user sort dropdown is non-functional
      Why: problem_user spec only checks product count and badge; sort is known broken for this user
  ...

NICE-TO-HAVE GAPS (P3 — edge cases and completeness)
  [ ] TC-CART-XXX: Cart badge disappears after removing last item
  ...

USER TYPE COVERAGE SUMMARY
  STANDARD          ████████████ 14 tests
  LOCKED_OUT        ██           2 tests  
  PROBLEM           ███          3 tests
  PERFORMANCE_GLITCH               0 tests ← gap
  ERROR                            0 tests ← gap
  VISUAL                           0 tests ← gap

TOTAL IDENTIFIED GAPS: <N>
Estimated test count to achieve full coverage: <N>
```

## Step 6 — Quick wins

List the 3 gaps that are easiest to implement right now (page objects already exist, no new locators needed). These are the recommended starting point for the next sprint.

To implement any gap, run: `/generate-test TC-<MODULE>-<NNN>: <description> @tag @P<n>`