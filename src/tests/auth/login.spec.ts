/**
 * Login Test Suite
 * Demonstrates the new structure with fixtures and services
 */

import { test, expect } from '../../fixtures'
import { logger } from '../../utils/Logger'
import { StorageHelper } from '../../utils/StorageHelper'

test.describe('Login Tests', () => {
  test.beforeEach(async () => {
    logger.info('Starting login test')
  })

  test('should login successfully with valid credentials', async ({
    loginPage,
    authService,
    dataGenerator,
  }) => {
    logger.step('Generate test user credentials')
    const credentials = dataGenerator.generateUserCredentials()

    logger.step('Signup new user')
    await authService.signup({
      email: credentials.email,
      password: credentials.password,
    })

    logger.step('Logout')
    await authService.logout()

    logger.step('Navigate to login page')
    await loginPage.navigateToPage()

    logger.step('Fill login form')
    await loginPage.fillLoginForm(credentials.email, credentials.password)

    logger.step('Submit login')
    await loginPage.submitLogin()

    logger.step('Verify login success')
    await loginPage.waitForLoginSuccess()

    logger.step('Verify authentication')
    const isAuthenticated = await authService.verifyAuthentication()
    expect(isAuthenticated).toBeTruthy()

    // Save credentials for future use
    StorageHelper.saveUserCredentials('login-test', credentials)

    logger.info('Login test completed successfully')
  })

  test('should show error with invalid credentials', async ({ loginPage }) => {
    logger.step('Navigate to login page')
    await loginPage.navigateToPage()

    logger.step('Fill login form with invalid credentials')
    await loginPage.fillLoginForm('invalid@email.com', 'wrongpassword')

    logger.step('Submit login')
    await loginPage.submitLogin()

    logger.step('Verify error is displayed')
    const isErrorDisplayed = await loginPage.isErrorDisplayed()
    expect(isErrorDisplayed).toBeTruthy()

    logger.info('Invalid credentials test completed')
  })

  test('should remain on login page when fields are empty', async ({ loginPage }) => {
    logger.step('Navigate to login page')
    await loginPage.navigateToPage()

    logger.step('Submit login with empty fields')
    await loginPage.submitLogin()

    logger.step('Verify still on login page')
    const isOnLoginPage = await loginPage.isOnLoginPage()
    expect(isOnLoginPage).toBeTruthy()

    logger.info('Empty fields test completed')
  })

  test('should navigate to signup page from login page', async ({ loginPage }) => {
    logger.step('Navigate to login page')
    await loginPage.navigateToPage()

    logger.step('Click signup link')
    await loginPage.clickSignupLink()

    logger.step('Verify on signup page')
    const currentUrl = loginPage.getCurrentUrl()
    expect(currentUrl).toContain('/signup')

    logger.info('Navigation test completed')
  })
})

test.describe('Login with Existing User', () => {
  test('should login with pre-authenticated fixture', async ({
    authenticatedPage,
    authService,
  }) => {
    logger.step('Verify user is authenticated')
    const isAuthenticated = await authService.verifyAuthentication()
    expect(isAuthenticated).toBeTruthy()

    logger.info('Pre-authenticated test completed')
  })
})
