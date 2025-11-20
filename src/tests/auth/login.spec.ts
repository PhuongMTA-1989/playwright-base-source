/**
 * Login Test Suite
 * Demonstrates the new structure with fixtures and services
 */

import { baseAccount, LOGIN_VALIDATION_TEST_CASES } from '../../data/auth'
import { test, expect } from '../../fixtures'
import { logger } from '../../utils/Logger'
import { StorageHelper } from '../../utils/StorageHelper'
import { sleep } from '../../utils/helpers'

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

    // Save credentials for future use
    StorageHelper.saveUserCredentials('login-test', credentials)
    loginPage.takeScreenshot('login-success')
    logger.info('Login test completed successfully')
  })

  // test('should show errors when submitting form with invalid credentials', async ({
  //   loginPage,
  // }) => {
  //   // Arrange
  //   logger.step('Step1: goto()')
  //   await loginPage.goto()

  //   for (const testCase of LOGIN_VALIDATION_TEST_CASES) {
  //     logger.step(`Fill form with ${testCase.name}`)
  //     if (testCase.ignoreFillForm !== true) {
  //       const payload = { ...testCase.payload }
  //       await loginPage.fillLoginForm(payload)
  //     }
  //     // Act
  //     logger.step('Step3: submitForm')
  //     if (testCase.shouldWaitForApiResponse) {
  //       await loginPage.submitLogin()
  //     } else {
  //       await loginPage.clickLoginButton()
  //     }
  //     // Assert
  //     if (testCase.errors.length > 0) {
  //       logger.step(`Verify all errors are visible: ${testCase.errors.join(', ')}`)
  //       for (const error of testCase.errors) {
  //         const isErrorVisible = await loginPage.isErrorVisible(error)
  //         expect(isErrorVisible).toBeTruthy()
  //       }
  //     } else {
  //       // For empty form, verify still on login page
  //       if (testCase.name === 'Submit with empty form') {
  //         logger.step('Verify still on login page')
  //         const isOnLoginPage = await loginPage.isOnLoginPage()
  //         expect(isOnLoginPage).toBeTruthy()
  //       } else {
  //         // For invalid credentials, verify error is displayed
  //         logger.step('Verify error is displayed')
  //         const isErrorDisplayed = await loginPage.isErrorDisplayed()
  //         expect(isErrorDisplayed).toBeTruthy()
  //       }
  //     }
  //     logger.step('Wait for 1000ms')
  //     await sleep(1000)
  //   }
  // })

  // test('should navigate to signup page from login page', async ({ loginPage }) => {
  //   logger.step('Navigate to login page')
  //   await loginPage.goto()

  //   logger.step('Click signup link')
  //   await loginPage.clickSignupLink()

  //   logger.step('Verify on signup page')
  //   const currentUrl = loginPage.getCurrentUrl()
  //   expect(currentUrl).toContain('/signup')

  //   logger.info('Navigation test completed')
  // })
})

test.describe('Login with Existing User', () => {
  // test('should login with pre-authenticated fixture', async ({
  //   authenticatedPage,
  //   authService,
  // }) => {
  //   logger.step('Verify user is authenticated')
  //   const isAuthenticated = await authService.verifyAuthentication()
  //   expect(isAuthenticated).toBeTruthy()
  //   logger.info('Pre-authenticated test completed')
  // })
})
