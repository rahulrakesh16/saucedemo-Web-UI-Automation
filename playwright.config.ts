import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { AUTH_FILES } from './src/configuration/auth-state';

const environment = process.env['ENVIRONMENT'] ?? 'local';
dotenv.config({ path: path.resolve(__dirname, `profiles/.env.${environment}`) });

const isCI = !!process.env['CI'];

export default defineConfig({
  testDir: './src/tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 60000,
  expect: {
    timeout: 10000,
  },
  reporter: isCI
    ? [
        ['github'],
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
        ['allure-playwright', { outputFolder: 'allure-results' }],
      ]
    : [
        ['list'],
        ['html', { open: 'never', outputFolder: 'playwright-report' }],
        ['allure-playwright', { outputFolder: 'allure-results' }],
      ],
  use: {
    baseURL: process.env['BASE_URL'] ?? 'https://www.saucedemo.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 15000,
    navigationTimeout: 30000,
    viewport: { width: 1280, height: 720 },
  },
  projects: [
    {
      name: 'setup',
      testDir: './src/configuration',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH_FILES.STANDARD_USER,
      },
      dependencies: ['setup'],
    },
  ],
  outputDir: 'test-results',
});
