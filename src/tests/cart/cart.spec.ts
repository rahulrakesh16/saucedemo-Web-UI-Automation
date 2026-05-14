import { test, expect } from '../../configuration/global-test-options';
import { PRODUCTS, URLS } from '../../utilities/constants';

test.describe('Cart Module', () => {
  // --- Boundary Value Analysis: empty cart state ---

  test(
    'TC-CART-001: Empty cart shows zero items and no cart badge',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().navigate();
      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      const itemCount = await pageManager.onCartPage().getCartItemCount();
      expect(itemCount).toBe(0);
      await expect(pageManager.onCartPage().shoppingCartBadge).not.toBeVisible();
    },
  );

  // --- Equivalence Partitioning: item details persisted in cart ---

  test(
    'TC-CART-002: Added product appears in cart with correct name and quantity',
    { tag: ['@positive', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().navigate();
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      const itemCount = await pageManager.onCartPage().getCartItemCount();
      expect(itemCount).toBe(1);

      await expect(pageManager.onCartPage().getItemName(0)).toHaveText(PRODUCTS.BACKPACK.name);
      await expect(pageManager.onCartPage().getItemQuantity(0)).toHaveText('1');
    },
  );

  // --- State Transition: remove item from cart reduces count to zero ---

  test(
    'TC-CART-003: Removing item from cart reduces count to zero and clears badge',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().navigate();
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      await pageManager.onCartPage().getRemoveButton(PRODUCTS.BACKPACK.removeDataTest).click();

      const itemCount = await pageManager.onCartPage().getCartItemCount();
      expect(itemCount).toBe(0);
      await expect(pageManager.onCartPage().shoppingCartBadge).not.toBeVisible();
    },
  );

  // --- State Transition: continue shopping returns to inventory ---

  test(
    'TC-CART-004: Continue Shopping from cart navigates back to inventory',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().navigate();
      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      await pageManager.onCartPage().continueShopping();
      await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));

      await expect(pageManager.page).toHaveURL(new RegExp(URLS.INVENTORY));
      await expect(pageManager.onInventoryPage().inventoryList).toBeVisible();
    },
  );

  // --- State Transition: multiple items added, both appear in cart ---

  test(
    'TC-CART-005: Two products added from inventory both appear in cart',
    { tag: ['@positive', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onInventoryPage().navigate();
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BACKPACK.addToCartDataTest);
      await pageManager.onInventoryPage().addProductToCart(PRODUCTS.BIKE_LIGHT.addToCartDataTest);
      await pageManager.onInventoryPage().navigateToCart();
      await pageManager.page.waitForURL(new RegExp(URLS.CART));

      const itemCount = await pageManager.onCartPage().getCartItemCount();
      expect(itemCount).toBe(2);
    },
  );
});
