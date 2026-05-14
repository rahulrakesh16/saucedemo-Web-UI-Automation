import { test, expect } from '../../configuration/global-test-options';
import { USERS } from '../../test-data/users';
import { MESSAGES, URLS } from '../../utilities/constants';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login Module', () => {
  test.beforeEach(async ({ pageManager }) => {
    await pageManager.onLoginPage().navigate();
  });

  test(
    'TC-LOGIN-001: Valid credentials allow successful login',
    { tag: ['@smoke', '@positive', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.STANDARD);

      await expect(pageManager.page).toHaveURL(new RegExp(URLS.INVENTORY));
      await expect(pageManager.onInventoryPage().pageTitle).toHaveText('Products');
    },
  );

  test(
    'TC-LOGIN-002: Invalid credentials display error message',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.INVALID);

      await expect(pageManager.onLoginPage().errorMessage).toBeVisible();
      const errorText = await pageManager.onLoginPage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.LOGIN_ERROR_INVALID);
    },
  );

  test(
    'TC-LOGIN-003: Locked out user cannot access the application',
    { tag: ['@negative', '@P1'] },
    async ({ pageManager }) => {
      await pageManager.onLoginPage().login(USERS.LOCKED_OUT);

      await expect(pageManager.onLoginPage().errorMessage).toBeVisible();
      const errorText = await pageManager.onLoginPage().getErrorMessage();
      expect(errorText).toContain(MESSAGES.LOGIN_ERROR_LOCKED);
    },
  );
});
