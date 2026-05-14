import { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CheckoutCompletePage extends BasePage {
  readonly successHeader: Locator;
  readonly completeText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.successHeader = page.locator("//h2[@data-test='complete-header']");
    this.completeText = page.locator("//div[@data-test='complete-text']");
    this.backHomeButton = page.locator("//button[@data-test='back-to-products']");
  }

  async getSuccessHeaderText(): Promise<string> {
    await this.successHeader.waitFor({ state: 'visible' });
    return (await this.successHeader.textContent()) ?? '';
  }

  async clickBackHome(): Promise<void> {
    await this.backHomeButton.waitFor({ state: 'visible' });
    await this.backHomeButton.click();
  }

  async isOrderConfirmed(): Promise<boolean> {
    return this.successHeader.isVisible();
  }
}
