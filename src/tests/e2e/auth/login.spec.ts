/**
 * Login Test Suite
 * Demonstrates the new structure with fixtures and services
 */

import { ROUTES, AUTH_PATHS } from '@/config/constants'
import { baseAccount, LOGIN_VALIDATION_TEST_CASES } from '@/data/auth'
import { test, expect } from '@/fixtures'
import { logger } from '@/utils/Logger'
import { sleep } from '@/utils/helpers'
import { LoginPage } from '@/pages/LoginPage'
import { Page } from '@playwright/test'
import * as fs from 'fs'

test.use({
  video: 'on',
})

test.describe('Login Tests', { tag: '@regression' }, () => {
  test.beforeEach(async () => {
    logger.info('Starting login test')
  })

  test('should login successfully with valid credentials', async ({ loginPage }) => {
    // === AAA Pattern(Arrange-Act-Assert) ===
    // Arrange
    const credentials = { ...baseAccount, confirmPassword: baseAccount.password }
    logger.step('Step1: goto()')
    await loginPage.goto()

    logger.step('Step2: fillSignupForm')
    const payload = { ...credentials }
    await loginPage.fillLoginForm(payload)

    // Act
    logger.step('Step3: submitForm')
    await loginPage.submitLogin()

    // Assert
    logger.step('Verify login success')
    const isLoggedIn = await loginPage.isSuccessfullyLoggedIn()
    expect(isLoggedIn).toBeTruthy()
    sleep(2000)

    loginPage.takeScreenshot('login-success')
    logger.info('Login test completed successfully')
  })

  test('should show errors when submitting form with invalid credentials', async ({
    loginPage,
  }) => {
    // Arrange
    logger.step('Step1: goto()')
    await loginPage.goto()

    for (const testCase of LOGIN_VALIDATION_TEST_CASES) {
      logger.step(`Fill form with ${testCase.name}`)
      if (testCase.ignoreFillForm !== true) {
        const payload = { ...testCase.payload }
        await loginPage.fillLoginForm(payload)
      }
      // Act
      logger.step('Step3: submitForm')
      if (testCase.shouldWaitForApiResponse) {
        await loginPage.submitLogin()
      } else {
        await loginPage.clickLoginButton()
      }
      // Assert
      logger.step(`Verify all errors are visible: ${testCase.errors.join(', ')}`)
      for (const error of testCase.errors) {
        const isErrorVisible = await loginPage.isErrorVisible(error)
        expect(isErrorVisible).toBeTruthy()
      }

      logger.step('Wait for 1000ms')
      await sleep(1000)
    }
  })

  test('should navigate to signup page from login page', async ({ loginPage }) => {
    logger.step('Navigate to login page')
    await loginPage.goto()

    logger.step('Click signup link')
    await loginPage.clickSignupLink()

    logger.step('Verify on signup page')
    const isOnSignupPage = loginPage.isOnPage(ROUTES.SIGNUP)
    expect(isOnSignupPage).toBeTruthy()

    logger.info('Navigation test completed')
  })
})

/**
 * Logout Tests
 *
 * IMPORTANT: These tests use a fresh browser context (no stored auth state)
 * to avoid invalidating the shared authentication token used by other tests.
 * When logout is called, the API deletes the token, which would break the
 * saved .auth/user.json file and cause other tests to fail.
 *
 * After logout, we regenerate the auth file to ensure other tests can continue.
 */
test.describe('Logout Tests', () => {
  // Override to use NO stored authentication state - start fresh
  test.use({ storageState: { cookies: [], origins: [] } })

  test('should logout successfully', async ({ loginPage, page }) => {
    const credentials = { ...baseAccount, confirmPassword: baseAccount.password }

    // Step 1: Navigate and login
    logger.step('Step1: goto()')
    await loginPage.goto()

    logger.step('Step2: fillLoginForm')
    const payload = { ...credentials }
    await loginPage.fillLoginForm(payload)

    // Step 3: Submit login
    logger.step('Step3: submitForm')
    await loginPage.submitLogin()

    // Step 4: Verify login success
    logger.step('Step4: Verify login success')
    const isLoggedIn = await loginPage.isSuccessfullyLoggedIn()
    expect(isLoggedIn).toBeTruthy()
    await sleep(2000)

    // Step 5: Perform logout
    logger.step('Step5: logout')
    await loginPage.logout()

    // Step 6: Verify logout success
    logger.step('Step6: Verify logout success')
    const isLoggedOut = await loginPage.isLoggedOut()
    expect(isLoggedOut).toBeTruthy()

    logger.info('Logout test completed successfully')

    // Step 7: Regenerate auth file for subsequent tests
    // The logout action may have invalidated the shared token,
    // so we need to create a fresh authentication session
    logger.step('Step7: Regenerate auth file')
    await regenerateAuthFile(loginPage, page)
  })
})

/**
 * Regenerate authentication file after logout
 * This ensures other tests can continue using a valid auth state
 *
 * @param loginPage - LoginPage instance for performing login
 * @param page - Playwright Page instance for saving storage state
 */
async function regenerateAuthFile(loginPage: LoginPage, page: Page): Promise<void> {
  try {
    logger.info('🔄 Regenerating authentication file...')

    // Navigate to login page
    await loginPage.goto()

    // Perform fresh login with base account
    await loginPage.fillLoginForm({
      email: baseAccount.email,
      password: baseAccount.password,
    })
    await loginPage.submitLogin()

    // Verify login success
    const isLoggedIn = await loginPage.isSuccessfullyLoggedIn()
    if (!isLoggedIn) {
      throw new Error('Failed to login for auth regeneration')
    }

    // Wait for user dropdown to ensure session is fully established
    await page.waitForTimeout(1000)

    // Save new authentication state
    await page.context().storageState({ path: AUTH_PATHS.USER })

    logger.info(`✅ Auth file regenerated successfully at: ${AUTH_PATHS.USER}`)
  } catch (error) {
    logger.error(`❌ Failed to regenerate auth file: ${error}`)
    // If regeneration fails, delete the old auth file to force fresh setup
    if (fs.existsSync(AUTH_PATHS.USER)) {
      fs.unlinkSync(AUTH_PATHS.USER)
      logger.warn('⚠️  Deleted invalid auth file. Next test run will create a new one.')
    }
  }
}
