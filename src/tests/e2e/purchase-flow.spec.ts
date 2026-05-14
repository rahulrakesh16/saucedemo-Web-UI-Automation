import { test, expect } from '../../configuration/global-test-options';
import { USERS } from '../../test-data/users';
import { CheckoutDataFactory } from '../../test-data/checkout-data-factory';
import { MESSAGES, PAGE_TITLES, PRODUCTS, URLS } from '../../utilities/constants';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('E2E: Purchase Flow', () => {
  test(
    'TC-E2E-001: Complete purchase flow from login to order confirmation',
    { tag: ['@e2e', '@smoke', '@P1'] },
    async ({ pageManager }) => {
      test.slow();

      const checkoutInfo = CheckoutDataFactory.valid();

      await pageManager.onLoginPage().navigate();
      await pageManager.onLoginPage().login(USERS.STANDARD);
      await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));

      const inventoryTitle = await pageManager.onInventoryPage().getPageTitle();
      expect(inventoryTitle).toBe(PAGE_TITLES.INVENTORY);

      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      const badgeCount = await pageManager.onInventoryPage().getCartBadgeCount();
      expect(badgeCount).toBe(1);

      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      const cartItemCount = await pageManager.onCartPage().getCartItemCount();
      expect(cartItemCount).toBe(1);

      const itemName = await pageManager.onCartPage().getItemName(0).textContent();
      expect(itemName).toBe(PRODUCTS.BACKPACK.name);

      await pageManager.onCartPage().proceedToCheckout();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_ONE));

      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(checkoutInfo);
      await pageManager.onCheckoutStepOnePage().clickContinue();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_TWO));

      await expect(pageManager.onCheckoutStepTwoPage().subtotalLabel).toBeVisible();
      await expect(pageManager.onCheckoutStepTwoPage().totalLabel).toBeVisible();

      await pageManager.onCheckoutStepTwoPage().clickFinish();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_COMPLETE));

      await expect(pageManager.onCheckoutCompletePage().successHeader).toBeVisible();
      const successText = await pageManager.onCheckoutCompletePage().getSuccessHeaderText();
      expect(successText).toBe(MESSAGES.CHECKOUT_SUCCESS_HEADER);

      await pageManager.onCheckoutCompletePage().clickBackHome();
      await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));

      await expect(pageManager.onInventoryPage().inventoryList).toBeVisible();
    },
  );
});
