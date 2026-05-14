import { Page } from '@playwright/test';
import { WAITS } from './constants';

export class PageSyncUtility {
  async waitForPageLoad(page: Page): Promise<void> {
    await page.waitForLoadState('domcontentloaded', { timeout: WAITS.NAVIGATION });
    await page.waitForLoadState('networkidle', { timeout: WAITS.NAVIGATION });
  }

  async waitForUrl(page: Page, urlPattern: string | RegExp): Promise<void> {
    await page.waitForURL(urlPattern, { timeout: WAITS.NAVIGATION });
  }
}
