import { test as setup } from './global-test-options';
import { USERS } from '../test-data/users';
import { URLS } from '../utilities/constants';
import * as fs from 'fs';
import * as path from 'path';

const authDir = path.resolve('.auth');

setup('Authenticate as problem user', async ({ pageManager }) => {
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  await pageManager.onLoginPage().navigate();
  await pageManager.onLoginPage().login(USERS.PROBLEM);
  await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));

  await pageManager.page.context().storageState({ path: path.resolve(authDir, 'problem-user.json') });
});
