import { expect, test } from '../../configuration/global-test-options';
import { USERS } from '@test-data/users';
import { MESSAGES, URLS } from '@utils/constants';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login Module', () => {
  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onLoginPage().navigate();
  });

  test(
    'TC-LOGIN-001: Valid credentials redirect to inventory page',
    { tag: ['@smoke', '@positive', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.STANDARD);

      await expect(pageManager.page).toHaveURL(new RegExp(URLS.INVENTORY));
      await expect(pageManager.onInventoryPage().pageTitle).toHaveText('Products');
    },
  );

  test(
    'TC-LOGIN-002: Invalid username and password show error message',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.INVALID);

      await expect(pageManager.onLoginPage().errorMessage).toBeVisible();
      const errorText = await pageManager.onLoginPage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.LOGIN_ERROR_INVALID);
    },
  );

  test(
    'TC-LOGIN-003: Locked out user sees locked-out error message',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.LOCKED_OUT);

      await expect(pageManager.onLoginPage().errorMessage).toBeVisible();
      const errorText = await pageManager.onLoginPage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.LOGIN_ERROR_LOCKED);
    },
  );

  test(
    'TC-LOGIN-004: Empty username field shows username required error',
    { tag: ['@negative', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login({ username: '', password: 'secret_sauce' });

      await expect(pageManager.onLoginPage().errorMessage).toBeVisible();
      const errorText = await pageManager.onLoginPage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.LOGIN_ERROR_USERNAME_REQUIRED);
    },
  );

  test(
    'TC-LOGIN-005: Empty password field shows password required error',
    { tag: ['@negative', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login({ username: 'standard_user', password: '' });

      await expect(pageManager.onLoginPage().errorMessage).toBeVisible();
      const errorText = await pageManager.onLoginPage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.LOGIN_ERROR_PASSWORD_REQUIRED);
    },
  );

  test(
    'TC-LOGIN-006: Logout from inventory page redirects to login page',
    { tag: ['@positive', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.STANDARD);
      await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));

      await pageManager.onInventoryPage().logout();

      await expect(pageManager.page).toHaveURL('/');
      await expect(pageManager.onLoginPage().loginButton).toBeVisible();
    },
  );

  test(
    'TC-LOGIN-007: After logout, direct navigation to inventory redirects back to login',
    { tag: ['@negative', '@P2'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.STANDARD);
      await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));
      await pageManager.onInventoryPage().logout();
      await pageManager.page.waitForURL('/');

      await pageManager.page.goto(URLS.INVENTORY);
      await pageManager.page.waitForURL('/');

      await expect(pageManager.page).toHaveURL('/');
    },
  );
});
