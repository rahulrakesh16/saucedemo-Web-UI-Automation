import { Locator, Page } from '@playwright/test';
import { SauceDemoUser } from '@test-data/users';

export class LoginPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;
  readonly errorCloseButton: Locator;
  private readonly page: Page;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator("//input[@data-test='username']");
    this.passwordInput = page.locator("//input[@data-test='password']");
    this.loginButton = page.locator("//input[@data-test='login-button']");
    this.errorMessage = page.locator("//h3[@data-test='error']");
    this.errorCloseButton = page.locator("//button[@data-test='error-button']");
  }

  async navigate(): Promise<void> {
    await this.page.goto('/');
    await this.loginButton.waitFor({ state: 'visible' });
  }

  async login(user: SauceDemoUser): Promise<void> {
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }

  async getErrorMessage(): Promise<string> {
    await this.errorMessage.waitFor({ state: 'visible' });
    return (await this.errorMessage.textContent()) ?? '';
  }

  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }
}
