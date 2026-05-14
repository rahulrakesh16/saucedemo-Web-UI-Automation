import { test, expect } from '../../configuration/global-test-options';
import { INVENTORY, PRODUCTS, URLS } from '../../utilities/constants';

test.describe('Inventory Module', () => {
  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onInventoryPage().navigate();
  });

  // --- Positive: cart state transitions ---

  test(
    'TC-INV-001: Add product to cart increments badge and changes button to Remove',
    { tag: ['@smoke', '@positive', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);

      const badgeCount = await pageManager.onInventoryPage().getCartBadgeCount();
      expect(badgeCount).toBe(1);

      const removeButton = pageManager.onInventoryPage().getRemoveButton(PRODUCTS.BACKPACK.removeDataTest);
      await expect(removeButton).toBeVisible();
      await expect(removeButton).toHaveText('Remove');
    },
  );

  // --- State Transition: add → add more → verify count ---

  test(
    'TC-INV-002: Adding multiple products reflects correct cart badge count',
    { tag: ['@positive', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BIKE_LIGHT.addToCartDataTest);

      const badgeCount = await pageManager.onInventoryPage().getCartBadgeCount();
      expect(badgeCount).toBe(2);
    },
  );

  // --- State Transition: add → remove → verify badge gone ---

  test(
    'TC-INV-003: Removing added product decrements badge count to zero',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      await pageManager.onInventoryPage().removeProductFromCart(PRODUCTS.BACKPACK.removeDataTest);

      const badgeCount = await pageManager.onInventoryPage().getCartBadgeCount();
      expect(badgeCount).toBe(0);
      await expect(pageManager.onInventoryPage().shoppingCartBadge).not.toBeVisible();
    },
  );

  // --- Boundary Value Analysis: total product count ---

  test(
    'TC-INV-004: Inventory page displays all six products',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      const count = await pageManager.onInventoryPage().getInventoryItemCount();
      expect(count).toBe(INVENTORY.TOTAL_PRODUCT_COUNT);
    },
  );

  // --- Equivalence Partitioning: sort — price ascending ---

  test(
    'TC-INV-005: Sort by price low to high shows cheapest product first',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().sortBy(INVENTORY.SORT_OPTIONS.PRICE_LOW_HIGH);

      const firstProductName = await pageManager.onInventoryPage().getFirstProductName();
      expect(firstProductName).toBe(INVENTORY.CHEAPEST_PRODUCT_NAME);
    },
  );

  // --- Equivalence Partitioning: sort — price descending ---

  test(
    'TC-INV-006: Sort by price high to low shows most expensive product first',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().sortBy(INVENTORY.SORT_OPTIONS.PRICE_HIGH_LOW);

      const firstProductName = await pageManager.onInventoryPage().getFirstProductName();
      expect(firstProductName).toBe(INVENTORY.MOST_EXPENSIVE_PRODUCT_NAME);
    },
  );

  // --- Equivalence Partitioning: sort — name descending ---

  test(
    'TC-INV-007: Sort by name Z to A shows alphabetically last product first',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().sortBy(INVENTORY.SORT_OPTIONS.NAME_ZA);

      const firstProductName = await pageManager.onInventoryPage().getFirstProductName();
      expect(firstProductName).toBe(INVENTORY.FIRST_PRODUCT_ZA);
    },
  );
});

test.describe('Inventory Module — Unauthenticated', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'TC-INV-008: Unauthenticated user is redirected to login when accessing inventory',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.page.goto(URLS.INVENTORY);
      await pageManager.page.waitForLoadState('networkidle');

      await expect(pageManager.page).toHaveURL('/');
      await expect(pageManager.onLoginPage().loginButton).toBeVisible();
    },
  );
});
