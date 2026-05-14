import { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class InventoryPage extends BasePage {
  readonly inventoryList: Locator;
  readonly inventoryItems: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    super(page);
    this.inventoryList = page.locator("//div[@data-test='inventory-list']");
    this.inventoryItems = page.locator("//div[@data-test='inventory-item']");
    this.sortDropdown = page.locator("//select[@data-test='product-sort-container']");
  }

  async navigate(): Promise<void> {
    await this.page.goto('/inventory.html');
    await this.inventoryList.waitFor({ state: 'visible' });
  }

  getAddToCartButton(productDataTest: string): Locator {
    return this.page.locator(`//button[@data-test='${productDataTest}']`);
  }

  getRemoveButton(productDataTest: string): Locator {
    return this.page.locator(`//button[@data-test='${productDataTest}']`);
  }

  async addProductToCart(addToCartDataTest: string): Promise<void> {
    const button = this.getAddToCartButton(addToCartDataTest);
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async removeProductFromCart(removeDataTest: string): Promise<void> {
    const button = this.getRemoveButton(removeDataTest);
    await button.waitFor({ state: 'visible' });
    await button.click();
  }

  async getInventoryItemCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  async sortBy(value: 'az' | 'za' | 'lohi' | 'hilo'): Promise<void> {
    await this.sortDropdown.selectOption(value);
  }

  async getFirstProductName(): Promise<string> {
    const name = await this.page
      .locator("(//div[@data-test='inventory-item'])[1]//div[@data-test='inventory-item-name']")
      .textContent();
    return name ?? '';
  }
}
