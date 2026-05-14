import { test, expect } from '../../configuration/global-test-options';
import { CheckoutDataFactory } from '../../test-data/checkout-data-factory';
import { MESSAGES, PRODUCTS, URLS } from '../../utilities/constants';

test.describe('Checkout Module', () => {
  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onInventoryPage().navigate();
  });

  test(
    'TC-CHK-001: Complete checkout flow with valid information',
    { tag: ['@smoke', '@positive', '@P1'] },
    async ({ pageManager }) => {
      const checkoutInfo = CheckoutDataFactory.valid();

      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      await pageManager.onCartPage().proceedToCheckout();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_ONE));

      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(checkoutInfo);
      await pageManager.onCheckoutStepOnePage().clickContinue();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_TWO));

      await expect(pageManager.onCheckoutStepTwoPage().finishButton).toBeVisible();
      await pageManager.onCheckoutStepTwoPage().clickFinish();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_COMPLETE));

      await expect(pageManager.onCheckoutCompletePage().successHeader).toBeVisible();
      const headerText = await pageManager.onCheckoutCompletePage().getSuccessHeaderText();
      expect(headerText).toBe(MESSAGES.CHECKOUT_SUCCESS_HEADER);
    },
  );

  test(
    'TC-CHK-002: Empty checkout form submission shows validation error',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      await pageManager.onCartPage().proceedToCheckout();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_ONE));

      await pageManager.onCheckoutStepOnePage().clickContinue();

      await expect(pageManager.onCheckoutStepOnePage().errorMessage).toBeVisible();
      const errorText = await pageManager.onCheckoutStepOnePage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.CHECKOUT_ERROR_FIRST_NAME);
    },
  );
});
