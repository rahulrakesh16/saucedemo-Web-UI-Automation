import { test, expect } from '../../configuration/global-test-options';
import { CheckoutDataFactory } from '../../test-data/checkout-data-factory';
import { MESSAGES, PRODUCTS, URLS } from '../../utilities/constants';
import { PageManager } from '../../object-repository/page-manager';

async function goToCheckoutStepOne(pageManager: PageManager): Promise<void> {
  await pageManager.onInventoryPage().navigate();
  await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
  await pageManager.onInventoryPage().navigateToCart();
  await pageManager.page.waitForURL(new RegExp(URLS.CART));
  await pageManager.onCartPage().proceedToCheckout();
  await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_ONE));
}

// --- Happy path + order summary ---

test.describe('Checkout Module — Flow', () => {
  test(
    'TC-CHK-001: Complete checkout flow with valid information',
    { tag: ['@smoke', '@positive', '@P1'] },
    async ({ pageManager }) => {
      await goToCheckoutStepOne(pageManager);
      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(CheckoutDataFactory.valid());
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
    'TC-CHK-006: Order summary on step two displays subtotal, tax, and total',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await goToCheckoutStepOne(pageManager);
      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(CheckoutDataFactory.valid());
      await pageManager.onCheckoutStepOnePage().clickContinue();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_TWO));

      await expect(pageManager.onCheckoutStepTwoPage().subtotalLabel).toBeVisible();
      await expect(pageManager.onCheckoutStepTwoPage().taxLabel).toBeVisible();
      await expect(pageManager.onCheckoutStepTwoPage().totalLabel).toBeVisible();

      const subtotalText = await pageManager.onCheckoutStepTwoPage().getSubtotalText();
      expect(subtotalText).toContain(PRODUCTS.BACKPACK.price);
    },
  );

  test(
    'TC-CHK-007: Cancelling checkout step two returns to inventory',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await goToCheckoutStepOne(pageManager);
      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(CheckoutDataFactory.valid());
      await pageManager.onCheckoutStepOnePage().clickContinue();
      await pageManager.page.waitForURL(new RegExp(URLS.CHECKOUT_STEP_TWO));

      await pageManager.onCheckoutStepTwoPage().clickCancel();
      await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));

      await expect(pageManager.page).toHaveURL(new RegExp(URLS.INVENTORY));
      await expect(pageManager.onInventoryPage().inventoryList).toBeVisible();
    },
  );
});

// --- Boundary Value Analysis: each required field missing + cancel ---

test.describe('Checkout Module — Form Validation', () => {
  test.beforeEach(async ({ pageManager }) => {
    await goToCheckoutStepOne(pageManager);
  });

  test(
    'TC-CHK-002: Missing first name shows first name required error',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(CheckoutDataFactory.withMissingFirstName());
      await pageManager.onCheckoutStepOnePage().clickContinue();

      await expect(pageManager.onCheckoutStepOnePage().errorMessage).toBeVisible();
      const errorText = await pageManager.onCheckoutStepOnePage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.CHECKOUT_ERROR_FIRST_NAME);
    },
  );

  test(
    'TC-CHK-003: Missing last name shows last name required error',
    { tag: ['@negative', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(CheckoutDataFactory.withMissingLastName());
      await pageManager.onCheckoutStepOnePage().clickContinue();

      await expect(pageManager.onCheckoutStepOnePage().errorMessage).toBeVisible();
      const errorText = await pageManager.onCheckoutStepOnePage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.CHECKOUT_ERROR_LAST_NAME);
    },
  );

  test(
    'TC-CHK-004: Missing postal code shows postal code required error',
    { tag: ['@negative', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onCheckoutStepOnePage().fillCheckoutInfo(CheckoutDataFactory.withMissingPostalCode());
      await pageManager.onCheckoutStepOnePage().clickContinue();

      await expect(pageManager.onCheckoutStepOnePage().errorMessage).toBeVisible();
      const errorText = await pageManager.onCheckoutStepOnePage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.CHECKOUT_ERROR_POSTAL_CODE);
    },
  );

  test(
    'TC-CHK-005: Cancelling checkout step one returns to cart',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onCheckoutStepOnePage().clickCancel();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      await expect(pageManager.page).toHaveURL(new RegExp(URLS.CART));
      await expect(pageManager.onCartPage().checkoutButton).toBeVisible();
    },
  );
});
