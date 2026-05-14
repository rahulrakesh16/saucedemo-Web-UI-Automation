import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

const environment = process.env['ENVIRONMENT'] ?? 'local';
dotenv.config({ path: path.resolve(__dirname, `profiles/.env.${environment}`) });

const isCI = !!process.env['CI'];

const AUTH = {
  STANDARD_USER: path.resolve('.auth/standard-user.json'),
  PROBLEM_USER: path.resolve('.auth/problem-user.json'),
  PERFORMANCE_USER: path.resolve('.auth/performance-glitch-user.json'),
} as const;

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
      name: 'setup:standard-user',
      testDir: './src/configuration',
      testMatch: /auth\.standard-user\.setup\.ts/,
    },
    {
      name: 'setup:problem-user',
      testDir: './src/configuration',
      testMatch: /auth\.problem-user\.setup\.ts/,
    },
    {
      name: 'setup:performance-user',
      testDir: './src/configuration',
      testMatch: /auth\.performance-user\.setup\.ts/,
    },

    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH.STANDARD_USER,
      },
      dependencies: ['setup:standard-user'],
    },

    {
      name: 'chromium:problem-user',
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH.PROBLEM_USER,
      },
      dependencies: ['setup:problem-user'],
      testMatch: /.*problem-user.*\.spec\.ts/,
    },

    {
      name: 'chromium:performance-user',
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH.PERFORMANCE_USER,
      },
      dependencies: ['setup:performance-user'],
      testMatch: /.*performance.*\.spec\.ts/,
    },
  ],
  outputDir: 'test-results',
});
