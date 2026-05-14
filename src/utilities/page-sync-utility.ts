import { Page } from '@playwright/test';
import { WAITS } from './constants';

export class PageSyncUtility {
  async waitForPageLoad(page: Page): Promise<void> {
    await page.waitForLoadState('load', { timeout: WAITS.NAVIGATION });
  }

  async waitForUrl(page: Page, urlPattern: string | RegExp): Promise<void> {
    await page.waitForURL(urlPattern, { timeout: WAITS.NAVIGATION });
  }
}
