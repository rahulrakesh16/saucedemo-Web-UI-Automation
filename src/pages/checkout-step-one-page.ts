import { Locator, Page } from '@playwright/test';
import { BasePage } from './base-page';
import { CheckoutInfo } from '../test-data/checkout-data-factory';

export class CheckoutStepOnePage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator("//input[@data-test='firstName']");
    this.lastNameInput = page.locator("//input[@data-test='lastName']");
    this.postalCodeInput = page.locator("//input[@data-test='postalCode']");
    this.continueButton = page.locator("//input[@data-test='continue']");
    this.cancelButton = page.locator("//button[@data-test='cancel']");
    this.errorMessage = page.locator("//h3[@data-test='error']");
  }

  async fillCheckoutInfo(info: CheckoutInfo): Promise<void> {
    if (info.firstName) await this.firstNameInput.fill(info.firstName);
    if (info.lastName) await this.lastNameInput.fill(info.lastName);
    if (info.postalCode) await this.postalCodeInput.fill(info.postalCode);
  }

  async clickContinue(): Promise<void> {
    await this.continueButton.waitFor({ state: 'visible' });
    await this.continueButton.click();
  }

  async clickCancel(): Promise<void> {
    await this.cancelButton.waitFor({ state: 'visible' });
    await this.cancelButton.click();
  }

  async getErrorMessage(): Promise<string> {
    await this.errorMessage.waitFor({ state: 'visible' });
    return (await this.errorMessage.textContent()) ?? '';
  }

  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }
}
