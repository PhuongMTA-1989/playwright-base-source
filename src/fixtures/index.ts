/**
 * Playwright Test Fixtures
 * Provides reusable test fixtures following best practices
 */

import { test as base, Page } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { SignupPage } from '../pages/SignupPage'
import { AuthService } from '../services/AuthService'
import { DataGeneratorService } from '../services/DataGeneratorService'
import { UserCredentials } from '../types'
import { baseAccount } from '../data/auth'
import { MyOrderPage } from '../pages/MyOrderPage'
import { AUTH_PATHS } from '../config/constants'
import { AccountPage } from '../pages/AccountPage'

// Define fixture types
export interface PageFixtures {
  loginPage: LoginPage
  signupPage: SignupPage
  myOrderPage: MyOrderPage
  accountPage: AccountPage
}

export interface ServiceFixtures {
  authService: AuthService
  dataGenerator: typeof DataGeneratorService
}

export interface TestDataFixtures {
  testUser: UserCredentials
  authenticatedPage: Page
}

// Combine all fixtures
export type TestFixtures = PageFixtures & ServiceFixtures & TestDataFixtures

/**
 * Extended test with all fixtures
 */
export const test = base.extend<TestFixtures>({
  /**
   * Login Page fixture
   */
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page)
    await use(loginPage)
  },

  /**
   * Signup Page fixture
   */
  signupPage: async ({ page }, use) => {
    const signupPage = new SignupPage(page)
    await use(signupPage)
  },

  /**
   * Account Page fixture
   */
  accountPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_PATHS.USER,
      recordVideo: {
        size: { width: 1280, height: 720 },
        dir: 'test-results/videos',
      },
    })
    const accountPage = new AccountPage(await context.newPage())
    await use(accountPage)
    await context.close()
  },

  /**
   * My Order Page fixture
   */
  myOrderPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: AUTH_PATHS.USER })
    const myOrderPage = new MyOrderPage(await context.newPage())
    await use(myOrderPage)
    await context.close()
  },

  /**
   * Auth Service fixture
   */
  authService: async ({ page }, use) => {
    const authService = new AuthService(page)
    await use(authService)
  },

  /**
   * Data Generator fixture
   */
  dataGenerator: async ({}, use) => {
    await use(DataGeneratorService)
  },

  /**
   * Test User fixture - generates unique user for each test
   */
  testUser: async ({}, use) => {
    const user = DataGeneratorService.generateUserCredentials()
    await use(user)
  },

  /**
   * Authenticated Page fixture - automatically logs in before test
   */
  authenticatedPage: async ({ page }, use) => {
    // Generate user and login
    const credentials = { ...baseAccount, confirmPassword: baseAccount.password }
    const authService = new AuthService(page)

    // Signup new user
    await authService.login({ ...credentials })

    // Verify authentication
    await authService.verifyAuthentication()

    // Use the authenticated page
    await use(page)

    // Cleanup: logout after test
    try {
      await authService.logout()
    } catch {
      // Ignore logout errors in cleanup
    }
  },
})

// Export expect from base test
export { expect } from '@playwright/test'
