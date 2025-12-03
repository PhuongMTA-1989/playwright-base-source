/**
 * Signup Test Suite
 * Demonstrates the new structure with fixtures and services
 */

import { test, expect } from '@/fixtures'
import { logger } from '@/utils/Logger'
import { StorageHelper } from '@/utils/StorageHelper'
import { SIGNUP_VALIDATION_TEST_CASES } from '@/data/signup'
import { sleep } from '@/utils/helpers'

test.use({
  video: 'on',
})

test.describe('Signup Tests', { tag: ['@regression', '@demo'] }, () => {
  test.beforeEach(async () => {
    logger.info('Starting signup test')
  })

  test('should signup successfully with valid credentials', async ({ signupPage, testUser }) => {
    // === AAA Pattern(Arrange-Act-Assert) ===
    // Arrange
    logger.step('Step1: goto()')
    await signupPage.goto()

    logger.step('Step2: fillSignupForm')
    const payload = { ...testUser }
    await signupPage.fillSignupForm(payload)

    // Act
    logger.step('Step3: submitForm')
    await signupPage.submitForm()

    // Assert
    logger.step('Verify signup success')
    const isSignedUp = await signupPage.isSuccessfullySignedUp()
    expect(isSignedUp).toBeTruthy()

    logger.step('Verify profile information is displayed')
    const isProfileDisplayed = await signupPage.isProfileInformationDisplayed()
    expect(isProfileDisplayed).toBeTruthy()

    logger.step('Verify profile data matches input')
    const isProfileDataCorrect = await signupPage.verifyProfileData(testUser.name, testUser.email)
    expect(isProfileDataCorrect).toBeTruthy()

    // Save credentials for future use
    StorageHelper.saveUserCredentials('signup-test', testUser)
    signupPage.takeScreenshot('signup-success')
    logger.info('Signup test completed successfully')
  })

  test('should show errors when submitting form with invalid credentials', async ({
    signupPage,
  }) => {
    // Arrange
    logger.step('Step1: goto()')
    await signupPage.goto()
    await signupPage.scrollToSignupForm()

    for (const testCase of SIGNUP_VALIDATION_TEST_CASES) {
      logger.step(`Fill form with ${testCase.name}`)
      if (testCase.ignoreFillForm !== true) {
        await signupPage.fillSignupForm(testCase.payload)
      }
      // Act
      logger.step('Step3: submitForm')
      if (testCase.shouldWaitForApiResponse) {
        await signupPage.submitForm()
      } else {
        await signupPage.clickSignupButton()
      }
      // Assert
      logger.step(`Verify all errors are visible: ${testCase.errors.join(', ')}`)
      for (const error of testCase.errors) {
        const isErrorVisible = await signupPage.isErrorVisible(error)
        expect(isErrorVisible).toBeTruthy()
      }
      logger.step('Wait for 500ms')
      await sleep(1000)
    }
  })
})
