import { test as setup } from './global-test-options';
import { USERS } from '../test-data/users';
import { URLS } from '../utilities/constants';
import * as fs from 'fs';
import * as path from 'path';

const authDir = path.resolve('.auth');

setup('Authenticate as performance glitch user', async ({ pageManager }) => {
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  await pageManager.onLoginPage().navigate();
  await pageManager.onLoginPage().login(USERS.PERFORMANCE_GLITCH);
  await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY), { timeout: 30000 });

  await pageManager.page.context().storageState({ path: path.resolve(authDir, 'performance-glitch-user.json') });
});
