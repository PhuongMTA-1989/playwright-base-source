import { defineConfig, devices } from '@playwright/test'
import { env } from './src/config/environment.config'
import { API_HEADERS } from './src/config/constants'

export default defineConfig({
  testDir: './src/tests',
  timeout: env.timeout.default,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: env.retries,
  workers: process.env.CI ? 1 : env.workers,

  reporter: [
    ['html', { outputFolder: 'test-results/html-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['list'],
  ],

  use: {
    baseURL: env.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: env.timeout.navigation,
    extraHTTPHeaders: {
      ...API_HEADERS,
    },
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],

  outputDir: 'test-results/artifacts',
})
