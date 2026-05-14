import { Page } from '@playwright/test';
import { LoginPage } from '../pages/login-page';
import { InventoryPage } from '../pages/inventory-page';
import { CartPage } from '../pages/cart-page';
import { CheckoutStepOnePage } from '../pages/checkout-step-one-page';
import { CheckoutStepTwoPage } from '../pages/checkout-step-two-page';
import { CheckoutCompletePage } from '../pages/checkout-complete-page';

export class PageManager {
  private readonly _page: Page;
  private _loginPage?: LoginPage;
  private _inventoryPage?: InventoryPage;
  private _cartPage?: CartPage;
  private _checkoutStepOnePage?: CheckoutStepOnePage;
  private _checkoutStepTwoPage?: CheckoutStepTwoPage;
  private _checkoutCompletePage?: CheckoutCompletePage;

  constructor(page: Page) {
    this._page = page;
  }

  get page(): Page {
    return this._page;
  }

  onLoginPage(): LoginPage {
    return (this._loginPage ??= new LoginPage(this._page));
  }

  onInventoryPage(): InventoryPage {
    return (this._inventoryPage ??= new InventoryPage(this._page));
  }

  onCartPage(): CartPage {
    return (this._cartPage ??= new CartPage(this._page));
  }

  onCheckoutStepOnePage(): CheckoutStepOnePage {
    return (this._checkoutStepOnePage ??= new CheckoutStepOnePage(this._page));
  }

  onCheckoutStepTwoPage(): CheckoutStepTwoPage {
    return (this._checkoutStepTwoPage ??= new CheckoutStepTwoPage(this._page));
  }

  onCheckoutCompletePage(): CheckoutCompletePage {
    return (this._checkoutCompletePage ??= new CheckoutCompletePage(this._page));
  }
}
