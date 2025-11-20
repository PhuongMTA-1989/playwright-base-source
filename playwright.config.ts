/**
 * Playwright Test Configuration
 * Updated configuration for refactored structure
 */

import { defineConfig, devices } from '@playwright/test'
import { env } from './src/config/environment.config'

export default defineConfig({
  // Test directory
  testDir: './src/tests',

  // Timeout settings from environment config
  timeout: env.timeout.default,

  // Run tests in files in parallel
  fullyParallel: true,

  // Fail the build on CI if you accidentally left test.only
  forbidOnly: !!process.env.CI,

  // Retry settings from environment config
  retries: 0, // Disable retries for now

  // Workers from environment config
  workers: 1, // Use 1 worker to avoid browser crash issues

  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'test-results/html-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['list'],
  ],

  // Global settings
  use: {
    // Base URL from environment config
    baseURL: env.baseUrl,

    // Trace on first retry
    trace: 'on-first-retry',

    // Screenshot on failure
    screenshot: 'only-on-failure',

    // Video on first retry
    video: 'retain-on-failure',

    // Action timeout
    actionTimeout: 10000,

    // Navigation timeout
    navigationTimeout: env.timeout.navigation,
  },

  // Projects for different browsers
  projects: [
    // Chromium
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // viewport: null, // Disable fixed viewport emulation
        viewport: { width: 1920, height: 1080 },
        launchOptions: {
          args: ['--disable-dev-shm-usage'], // Prevent crashes on low memory
        },
      },
    },

    // Firefox (uncomment to enable)
    // {
    //   name: 'firefox',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //   },
    // },

    // WebKit (uncomment to enable)
    // {
    //   name: 'webkit',
    //   use: {
    //     ...devices['Desktop Safari'],
    //   },
    // },
  ],

  // Output folder
  outputDir: 'test-results/artifacts',

  // Web Server (if needed)
  // webServer: {
  //   command: 'npm run start',
  //   url: env.baseUrl,
  //   reuseExistingServer: !process.env.CI,
  //   timeout: 120000,
  // },
})
