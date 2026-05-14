import { test as setup } from '@playwright/test';
import { USERS } from '../test-data/users';
import { URLS } from '../utilities/constants';
import { AUTH_FILES, ensureAuthDir } from './auth-state';

const userAuthEntries = [
  { user: USERS.STANDARD, authFile: AUTH_FILES.STANDARD_USER },
  { user: USERS.PROBLEM, authFile: AUTH_FILES.PROBLEM_USER },
  { user: USERS.PERFORMANCE_GLITCH, authFile: AUTH_FILES.PERFORMANCE_USER },
] as const;

setup('Authenticate all test users', async ({ browser }) => {
  ensureAuthDir();

  for (const { user, authFile } of userAuthEntries) {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto(process.env['BASE_URL'] ?? 'https://www.saucedemo.com');
    await page.locator("//input[@data-test='username']").fill(user.username);
    await page.locator("//input[@data-test='password']").fill(user.password);
    await page.locator("//input[@data-test='login-button']").click();
    await page.waitForURL(new RegExp(URLS.INVENTORY), { timeout: 30000 });

    await context.storageState({ path: authFile });
    await context.close();
  }
});
