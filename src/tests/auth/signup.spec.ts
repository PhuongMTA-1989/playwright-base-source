/**
 * Signup Test Suite
 * Demonstrates the new structure with fixtures and services
 */

import { test, expect } from '../../fixtures'
import { logger } from '../../utils/Logger'
import { StorageHelper } from '../../utils/StorageHelper'
import { DataGeneratorService } from '../../services/DataGeneratorService'

test.describe('Signup Tests', () => {
  test.beforeEach(async () => {
    logger.info('Starting signup test')
  })

  test('should signup successfully with valid credentials', async ({
    signupPage,
    authService,
    testUser,
  }) => {
    logger.step('Step1: goto()')
    await signupPage.goto()

    logger.step('Step2: fillSignupForm')
    await signupPage.fillSignupForm(testUser.username, testUser.email, testUser.password)

    logger.step('Step3: submitForm')
    await signupPage.submitForm()

    logger.step('Verify signup success')
    const isSignedUp = await signupPage.isSuccessfullySignedUp()
    expect(isSignedUp).toBeTruthy()

    logger.step('Verify profile information is displayed')
    const isProfileDisplayed = await signupPage.isProfileInformationDisplayed()
    expect(isProfileDisplayed).toBeTruthy()

    logger.step('Verify profile data matches input')
    const isProfileDataCorrect = await signupPage.verifyProfileData(
      testUser.username,
      testUser.email,
    )
    expect(isProfileDataCorrect).toBeTruthy()

    // Save credentials
    StorageHelper.saveUserCredentials('signup-test', testUser)

    logger.info('Signup test completed successfully')
  })

  test('should show error with invalid email format', async ({ signupPage }) => {
    logger.step('Step1: goto()')
    await signupPage.goto()

    logger.step('Fill signup form with invalid email')
    const invalidEmail = DataGeneratorService.generateInvalidEmail()
    await signupPage.fillSignupForm('test', invalidEmail, 'password123')

    logger.step('Step3: submitForm')
    await signupPage.submitForm()

    logger.step('Verify error is visible')
    const isErrorVisible = await signupPage.isErrorMessageVisible()
    expect(isErrorVisible).toBeTruthy()

    logger.step('Verify still on signup page')
    const currentUrl = signupPage.getCurrentUrl()
    expect(currentUrl).toContain('/signup')

    logger.info('Invalid email test completed')
  })

  test('should show error with mismatched passwords', async ({ signupPage, testUser }) => {
    logger.step('Step1: goto()')
    await signupPage.goto()

    logger.step('Fill signup form with mismatched passwords')
    await signupPage.fillSignupForm(
      testUser.username,
      testUser.email,
      testUser.password,
      'differentPassword',
    )

    logger.step('Step3: submitForm')
    await signupPage.submitForm()

    logger.step('Verify error is visible')
    const isErrorVisible = await signupPage.isErrorMessageVisible()
    expect(isErrorVisible).toBeTruthy()

    logger.info('Mismatched passwords test completed')
  })

  test('complete signup and login flow', async ({ signupPage, testUser }) => {
    logger.step('Step1: goto()')
    await signupPage.goto()

    logger.step('Complete signup')
    await signupPage.fillSignupForm(testUser.username, testUser.email, testUser.password)
    await signupPage.submitForm()

    logger.step('Verify signup success')
    const isSignedUp = await signupPage.isSuccessfullySignedUp()
    expect(isSignedUp).toBeTruthy()

    logger.step('Logout')
    await signupPage.logout()
    await new Promise((resolve) => setTimeout(resolve, 2000))

    logger.step('Login with same credentials')
    await signupPage.clickSignInMenu()
    await signupPage.fillLoginForm(testUser.email, testUser.password)
    await signupPage.clickLoginButton()

    logger.step('Verify login success')
    const isLoggedIn = await signupPage.isSuccessfullyLoggedIn()
    expect(isLoggedIn).toBeTruthy()

    await signupPage.gotoAccountPage()

    logger.step('Verify profile displayed after login')
    const isProfileDisplayed = await signupPage.isProfileInformationDisplayed()
    expect(isProfileDisplayed).toBeTruthy()

    logger.step('Verify profile data matches input after login')
    const isProfileDataCorrect = await signupPage.verifyProfileData(
      testUser.username,
      testUser.email,
    )
    expect(isProfileDataCorrect).toBeTruthy()

    // Save test result
    StorageHelper.saveTestResult({
      testName: 'signup-login-flow',
      timestamp: new Date().toISOString(),
      status: 'passed',
      userCredentials: testUser,
    })

    logger.info('Signup and login flow test completed')
  })
})
