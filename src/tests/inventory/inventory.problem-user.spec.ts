import { test, expect } from '../../configuration/global-test-options';
import { AUTH_FILES } from '../../configuration/auth-state';
import { INVENTORY, PRODUCTS } from '../../utilities/constants';

test.describe('Inventory Module — Problem User', () => {
  test.use({ storageState: AUTH_FILES.PROBLEM_USER });

  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onInventoryPage().navigate();
  });

  // --- Equivalence Partitioning: problem user can view inventory ---

  test(
    'TC-INV-PU-001: Problem user can view all six products on inventory page',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      const count = await pageManager.onInventoryPage().getInventoryItemCount();
      expect(count).toBe(INVENTORY.TOTAL_PRODUCT_COUNT);
    },
  );

  // --- State Transition: problem user can add a product to cart ---

  test(
    'TC-INV-PU-002: Problem user adding Backpack increments cart badge to one',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);

      const badgeCount = await pageManager.onInventoryPage().getCartBadgeCount();
      expect(badgeCount).toBe(1);

      const removeButton = pageManager.onInventoryPage().getRemoveButton(PRODUCTS.BACKPACK.removeDataTest);
      await expect(removeButton).toBeVisible();
    },
  );
});
