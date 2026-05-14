export const WAITS = {
  ACTION: 15000,
  NAVIGATION: 30000,
  BASIC: 1000,
} as const;

export const URLS = {
  LOGIN: '/',
  INVENTORY: '/inventory.html',
  CART: '/cart.html',
  CHECKOUT_STEP_ONE: '/checkout-step-one.html',
  CHECKOUT_STEP_TWO: '/checkout-step-two.html',
  CHECKOUT_COMPLETE: '/checkout-complete.html',
} as const;

export const PAGE_TITLES = {
  INVENTORY: 'Products',
  CART: 'Your Cart',
  CHECKOUT_STEP_ONE: 'Checkout: Your Information',
  CHECKOUT_STEP_TWO: 'Checkout: Overview',
  CHECKOUT_COMPLETE: 'Checkout: Complete!',
} as const;

export const MESSAGES = {
  LOGIN_ERROR_INVALID: 'Epic sadface: Username and password do not match any user in this service',
  LOGIN_ERROR_LOCKED: 'Epic sadface: Sorry, this user has been locked out.',
  CHECKOUT_ERROR_FIRST_NAME: 'Error: First Name is required',
  CHECKOUT_ERROR_LAST_NAME: 'Error: Last Name is required',
  CHECKOUT_ERROR_POSTAL_CODE: 'Error: Postal Code is required',
  CHECKOUT_SUCCESS_HEADER: 'Thank you for your order!',
  CHECKOUT_SUCCESS_TEXT: 'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
} as const;

export const PRODUCTS = {
  BACKPACK: {
    name: 'Sauce Labs Backpack',
    addToCartDataTest: 'add-to-cart-sauce-labs-backpack',
    removeDataTest: 'remove-sauce-labs-backpack',
    price: '$29.99',
  },
  BIKE_LIGHT: {
    name: 'Sauce Labs Bike Light',
    addToCartDataTest: 'add-to-cart-sauce-labs-bike-light',
    removeDataTest: 'remove-sauce-labs-bike-light',
    price: '$9.99',
  },
} as const;
