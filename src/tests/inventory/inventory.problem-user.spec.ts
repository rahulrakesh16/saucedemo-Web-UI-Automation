import { expect, test } from '@config/global-test-options';
import { AUTH_FILES } from '@config/auth-state';
import { INVENTORY, PRODUCTS } from '@utils/constants';

test.describe('Inventory Module — Problem User', () => {
  test.use({ storageState: AUTH_FILES.PROBLEM_USER });

  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onInventoryPage().navigate();
  });

  test(
    'TC-INV-PU-001: Problem user can view all six products on inventory page',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      const count = await pageManager.onInventoryPage().getInventoryItemCount();
      expect(count).toBe(INVENTORY.TOTAL_PRODUCT_COUNT);
    },
  );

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
