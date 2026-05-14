import { test, expect } from '../../configuration/global-test-options';
import { PRODUCTS, URLS } from '../../utilities/constants';

test.describe('Inventory Module', () => {
  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onInventoryPage().navigate();
  });

  test(
    'TC-INV-001: Authenticated user can add a product to cart',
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
});

test.describe('Inventory Module — Unauthenticated', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test(
    'TC-INV-002: Unauthenticated user is redirected to login when accessing inventory',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.page.goto(URLS.INVENTORY);
      await pageManager.page.waitForLoadState('networkidle');

      await expect(pageManager.page).toHaveURL('/');
      await expect(pageManager.onLoginPage().loginButton).toBeVisible();
    },
  );
});
