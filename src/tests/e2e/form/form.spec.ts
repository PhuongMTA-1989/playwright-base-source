/**
 * Form Test Suite
 * Demonstrates form submission with various input types
 */

import { ROUTES } from '@/config/constants'
import { validFormData, FORM_VALIDATION_TEST_CASES } from '@/data/form'
import { test, expect } from '@/fixtures'
import { logger } from '@/utils/Logger'
import { sleep } from '@/utils/helpers'

test.use({
  video: 'on',
})

test.describe('Form Submission Tests', () => {
  test.beforeEach(async () => {
    logger.info('Starting form test')
  })

  test('should submit form successfully with valid data', async ({ formPage }) => {
    // === AAA Pattern (Arrange-Act-Assert) ===
    // Arrange
    logger.step('Step1: goto()')
    await formPage.goto()

    logger.step('Step2: fillForm')
    const formData = {
      username: validFormData.username,
      email: validFormData.email,
      bio: validFormData.bio,
      gender: validFormData.gender as 'male' | 'female' | 'other',
      role: validFormData.role as 'admin' | 'user' | 'guest',
      newsletter: true,
      notifications: true,
      contactMethod: validFormData.contactMethod as 'email' | 'phone' | 'sms',
      termsAccepted: true,
      profilePicture: validFormData.profilePicture,
      nativeDob: validFormData.nativeDob,
      // Skip libDob for now - will be updated later
      // libDob: validFormData.libDob,
    }
    await formPage.fillForm(formData)
    await sleep(1000)

    // scroll to Submit button
    await formPage.scrollToSubmitButton()
    await sleep(1000)
    await formPage.takeScreenshot('form-submit-button-scrolled')

    // Act
    logger.step('Step3: submitForm')
    await formPage.submitForm()
    await formPage.scrollToTop()

    // Assert
    logger.step('Verify form submission success')
    const isSubmitted = await formPage.isSuccessfullySubmitted()
    expect(isSubmitted).toBeTruthy()

    logger.step('Verify submitted data is displayed correctly')
    const verifyData = {
      Username: validFormData.username,
      Email: validFormData.email,
      Bio: validFormData.bio,
      Gender: validFormData.gender,
      Role: validFormData.role,
      Newsletter: 'Yes',
      Notifications: 'Yes',
      'Contact Method': validFormData.contactMethod,
      'Terms Accepted': 'Yes',
    }
    const isDataCorrect = await formPage.verifySubmittedData(verifyData)
    expect(isDataCorrect).toBeTruthy()

    await sleep(2000)
    await formPage.takeScreenshot('form-submit-success')
    logger.info('Form submission test completed successfully')
  })
})
