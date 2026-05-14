import { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';

export class CheckoutStepTwoPage extends BasePage {
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly paymentInfoValue: Locator;
  readonly shippingInfoValue: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;
  readonly cartItems: Locator;

  constructor(page: Page) {
    super(page);
    this.subtotalLabel = page.locator("//div[@data-test='subtotal-label']");
    this.taxLabel = page.locator("//div[@data-test='tax-label']");
    this.totalLabel = page.locator("//div[@data-test='total-label']");
    this.paymentInfoValue = page.locator("//div[@data-test='payment-info-value']");
    this.shippingInfoValue = page.locator("//div[@data-test='shipping-info-value']");
    this.finishButton = page.locator("//button[@data-test='finish']");
    this.cancelButton = page.locator("//button[@data-test='cancel']");
    this.cartItems = page.locator("//div[@data-test='inventory-item']");
  }

  async clickFinish(): Promise<void> {
    await this.finishButton.waitFor({ state: 'visible' });
    await this.finishButton.click();
  }

  async clickCancel(): Promise<void> {
    await this.cancelButton.waitFor({ state: 'visible' });
    await this.cancelButton.click();
  }

  async getSubtotalText(): Promise<string> {
    return (await this.subtotalLabel.textContent()) ?? '';
  }

  async getTotalText(): Promise<string> {
    return (await this.totalLabel.textContent()) ?? '';
  }
}
