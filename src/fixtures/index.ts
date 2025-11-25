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
import { EcommercePage } from '../pages/EcommercePage'
import { ProductDetailPage } from '../pages/ProductDetailPage'
import { CartPage } from '../pages/CartPage'
import { CheckoutPage } from '../pages/CheckoutPage'
import { FormPage } from '../pages/FormPage'
import { PostPage } from '../pages/PostPage'
import { TEST_PRODUCTS, ProductTestItem } from '../data/order'

// Define fixture types
export interface PageFixtures {
  loginPage: LoginPage
  signupPage: SignupPage
  myOrderPage: MyOrderPage
  accountPage: AccountPage
  ecommercePage: EcommercePage
  productDetailPage: ProductDetailPage
  cartPage: CartPage
  checkoutPage: CheckoutPage
  formPage: FormPage
  postPage: PostPage
}

export interface ServiceFixtures {
  authService: AuthService
  dataGenerator: typeof DataGeneratorService
}

export interface TestDataFixtures {
  testUser: UserCredentials
  authenticatedPage: Page
  testProducts: typeof TEST_PRODUCTS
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
   * Ecommerce Page fixture
   */
  ecommercePage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_PATHS.USER,
      recordVideo: {
        size: { width: 1280, height: 720 },
        dir: 'test-results/videos',
      },
    })
    const ecommercePage = new EcommercePage(await context.newPage())
    await use(ecommercePage)
    await context.close()
  },

  /**
   * Product Detail Page fixture
   */
  productDetailPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_PATHS.USER,
      recordVideo: {
        size: { width: 1280, height: 720 },
        dir: 'test-results/videos',
      },
    })
    const productDetailPage = new ProductDetailPage(await context.newPage())
    await use(productDetailPage)
    await context.close()
  },

  /**
   * Cart Page fixture
   */
  cartPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: AUTH_PATHS.USER })
    const cartPage = new CartPage(await context.newPage())
    await use(cartPage)
    await context.close()
  },

  /**
   * Checkout Page fixture
   */
  checkoutPage: async ({ browser }, use) => {
    const context = await browser.newContext({ storageState: AUTH_PATHS.USER })
    const checkoutPage = new CheckoutPage(await context.newPage())
    await use(checkoutPage)
    await context.close()
  },

  /**
   * Form Page fixture
   */
  formPage: async ({ page }, use) => {
    const formPage = new FormPage(page)
    await use(formPage)
  },

  /**
   * Post Page fixture
   */
  postPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: AUTH_PATHS.USER,
      recordVideo: {
        size: { width: 1280, height: 720 },
        dir: 'test-results/videos',
      },
    })
    const postPage = new PostPage(await context.newPage())
    await use(postPage)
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

  /**
   * Test Products fixture - provides test product data
   */
  testProducts: async ({}, use) => {
    await use(TEST_PRODUCTS)
  },
})

// Export expect from base test
export { expect } from '@playwright/test'
