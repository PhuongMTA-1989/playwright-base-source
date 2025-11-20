/**
 * Login Test Suite
 * Demonstrates the new structure with fixtures and services
 */

import { ROUTES } from '@/config/constants'
import { baseAccount, LOGIN_VALIDATION_TEST_CASES } from '@/data/auth'
import { test, expect } from '@/fixtures'
import { logger } from '@/utils/Logger'
import { sleep } from '@/utils/helpers'

test.use({
  video: 'on',
})

test.describe('Login Tests', () => {
  test.beforeEach(async () => {
    logger.info('Starting login test')
  })

  test('should login successfully with valid credentials', async ({ loginPage, authService }) => {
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

test.describe('Logout Tests', () => {
  test('should logout successfully', async ({ loginPage }) => {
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

    logger.step('Step4: logout')
    await loginPage.logout()
  })
})
