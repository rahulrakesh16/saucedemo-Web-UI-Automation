import { test as setup } from './global-test-options';
import { USERS } from '../test-data/users';
import { URLS } from '../utilities/constants';
import * as fs from 'fs';
import * as path from 'path';

const authDir = path.resolve('.auth');
const authFile = path.resolve(authDir, 'standard-user.json');

setup('Authenticate as standard user', async ({ pageManager }) => {
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  await pageManager.onLoginPage().navigate();
  await pageManager.onLoginPage().login(USERS.STANDARD);
  await pageManager.page.waitForURL(new RegExp(URLS.INVENTORY));

  await pageManager.page.context().storageState({ path: authFile });
});
