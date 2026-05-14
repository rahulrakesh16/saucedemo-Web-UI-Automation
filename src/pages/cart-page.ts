import { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CartPage extends BasePage {
  readonly cartList: Locator;
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartList = page.locator("//div[@data-test='cart-list']");
    this.cartItems = page.locator("//div[@data-test='inventory-item']");
    this.continueShoppingButton = page.locator("//button[@data-test='continue-shopping']");
    this.checkoutButton = page.locator("//button[@data-test='checkout']");
  }

  async navigate(): Promise<void> {
    await this.page.goto('/cart.html');
    await this.cartList.waitFor({ state: 'visible' });
  }

  getItemName(position: number): Locator {
    return this.page.locator(
      `(//div[@data-test='inventory-item'])[${position + 1}]//div[@data-test='inventory-item-name']`,
    );
  }

  getItemQuantity(position: number): Locator {
    return this.page.locator(`(//div[@data-test='inventory-item'])[${position + 1}]//div[@data-test='item-quantity']`);
  }

  getRemoveButton(productDataTest: string): Locator {
    return this.page.locator(`//button[@data-test='${productDataTest}']`);
  }

  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.waitFor({ state: 'visible' });
    await this.checkoutButton.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.waitFor({ state: 'visible' });
    await this.continueShoppingButton.click();
  }
}
