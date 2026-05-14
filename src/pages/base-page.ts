import { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  readonly burgerMenuButton: Locator;
  readonly burgerMenuCloseButton: Locator;
  readonly shoppingCartLink: Locator;
  readonly shoppingCartBadge: Locator;
  readonly logoutLink: Locator;
  readonly pageTitle: Locator;
  protected readonly page: Page;

  protected constructor(page: Page) {
    this.page = page;
    this.burgerMenuButton = page.locator("//button[@id='react-burger-menu-btn']");
    this.burgerMenuCloseButton = page.locator("//button[@id='react-burger-cross-btn']");
    this.shoppingCartLink = page.locator("//a[@data-test='shopping-cart-link']");
    this.shoppingCartBadge = page.locator("//span[@data-test='shopping-cart-badge']");
    this.logoutLink = page.locator("//a[@data-test='logout-sidebar-link']");
    this.pageTitle = page.locator("//span[@data-test='title']");
  }

  async openBurgerMenu(): Promise<void> {
    await this.burgerMenuButton.click();
  }

  async logout(): Promise<void> {
    await this.openBurgerMenu();
    await this.logoutLink.waitFor({ state: 'visible' });
    await this.logoutLink.click();
  }

  async navigateToCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }

  async getCartBadgeCount(): Promise<number> {
    const isVisible = await this.shoppingCartBadge.isVisible();
    if (!isVisible) return 0;
    const text = await this.shoppingCartBadge.textContent();
    return parseInt(text ?? '0', 10);
  }

  async getPageTitle(): Promise<string> {
    return (await this.pageTitle.textContent()) ?? '';
  }
}
