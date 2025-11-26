/**
 * Playwright Test Configuration
 * Updated configuration for refactored structure
 */

import { defineConfig, devices } from '@playwright/test'
import { env } from './src/config/environment.config'
import { API_HEADERS } from './src/services/ApiTestHelper'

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
    baseURL: env.apiUrl,
    // baseURL: 'https://api.demo.ducxinh.com',
    // baseURL: 'http://localhost:8000',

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

    // API testing configuration
    // These headers are automatically applied to all requests
    extraHTTPHeaders: {
      ...API_HEADERS,
    },
  },

  // Projects for different browsers and authentication setup
  projects: [
    // Setup project - runs browser authentication setup before E2E tests
    {
      name: 'setup',
      testMatch: /setup\/setup\.auth\.ts/,
    },

    // API Setup project - runs API authentication setup before API tests
    {
      name: 'setup-api',
      testMatch: /setup\/setup-api\.auth\.ts/,
    },

    // API Testing project - dedicated project for API tests
    {
      name: 'api',
      testMatch: /api\/.*\.spec\.ts/,
      use: {
        // API-specific baseURL - this is what makes request.post('/auth/login') work
        baseURL: env.apiUrl,
        extraHTTPHeaders: {
          ...API_HEADERS,
        },
      },
      dependencies: ['setup-api'], // Run API auth setup before API tests
    },

    // Chromium - uses authenticated state
    {
      name: 'chromium',
      testMatch: /e2e\/.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        // viewport: null, // Disable fixed viewport emulation
        // viewport: { width: 1920, height: 1080 },
        baseURL: env.baseUrl, // Frontend URL for browser tests
        launchOptions: {
          args: ['--disable-dev-shm-usage'], // Prevent crashes on low memory
        },
      },
      dependencies: ['setup'], // Required to avoid crash issues: file not found
    },

    // Firefox (uncomment to enable)
    // {
    //   name: 'firefox',
    //   use: {
    //     ...devices['Desktop Firefox'],
    //     storageState: path.join(process.cwd(), '.auth', 'user.json'),
    //   },
    //   dependencies: ['setup'],
    // },

    // WebKit (uncomment to enable)
    // {
    //   name: 'webkit',
    //   use: {
    //     ...devices['Desktop Safari'],
    //     storageState: path.join(process.cwd(), '.auth', 'user.json'),
    //   },
    //   dependencies: ['setup'],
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
