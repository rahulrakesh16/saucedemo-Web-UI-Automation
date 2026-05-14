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
  LOGIN_ERROR_USERNAME_REQUIRED: 'Epic sadface: Username is required',
  LOGIN_ERROR_PASSWORD_REQUIRED: 'Epic sadface: Password is required',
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
  BOLT_TSHIRT: {
    name: 'Sauce Labs Bolt T-Shirt',
    addToCartDataTest: 'add-to-cart-sauce-labs-bolt-t-shirt',
    removeDataTest: 'remove-sauce-labs-bolt-t-shirt',
    price: '$15.99',
  },
  FLEECE_JACKET: {
    name: 'Sauce Labs Fleece Jacket',
    addToCartDataTest: 'add-to-cart-sauce-labs-fleece-jacket',
    removeDataTest: 'remove-sauce-labs-fleece-jacket',
    price: '$49.99',
  },
  ONESIE: {
    name: 'Sauce Labs Onesie',
    addToCartDataTest: 'add-to-cart-sauce-labs-onesie',
    removeDataTest: 'remove-sauce-labs-onesie',
    price: '$7.99',
  },
  RED_TSHIRT: {
    name: 'Test.allTheThings() T-Shirt (Red)',
    addToCartDataTest: 'add-to-cart-test.allthethings()-t-shirt-(red)',
    removeDataTest: 'remove-test.allthethings()-t-shirt-(red)',
    price: '$15.99',
  },
} as const;

export const INVENTORY = {
  TOTAL_PRODUCT_COUNT: 6,
  SORT_OPTIONS: {
    NAME_AZ: 'az',
    NAME_ZA: 'za',
    PRICE_LOW_HIGH: 'lohi',
    PRICE_HIGH_LOW: 'hilo',
  },
  CHEAPEST_PRODUCT_NAME: 'Sauce Labs Onesie',
  MOST_EXPENSIVE_PRODUCT_NAME: 'Sauce Labs Fleece Jacket',
  FIRST_PRODUCT_ZA: 'Test.allTheThings() T-Shirt (Red)',
} as const;
