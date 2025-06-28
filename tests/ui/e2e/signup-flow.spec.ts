import { test, expect } from '@playwright/test'
import { SignupPage } from '../../pages/signupPage'
import { DataHelper, UserCredentials } from '../../../utils/data-helper'

test.describe('Complete Signup Flow', () => {
  let signupPage: SignupPage
  let testCredentials: UserCredentials

  test.beforeEach(async ({ page }) => {
    signupPage = new SignupPage(page)
    testCredentials = DataHelper.generateDynamicUser()
  })

  test('Complete signup process with profile verification', async ({ page }) => {
    // Step 1: Navigate to homepage
    await signupPage.navigateToHomepage()
    await page.waitForLoadState('networkidle')

    // Step 2: Start signup process
    await signupPage.clickSignInButton()
    await signupPage.clickSignUpLink()

    // Step 3: Fill signup form
    await signupPage.fillSignupForm(
      testCredentials.email,
      testCredentials.password,
      testCredentials.password
    )

    // Step 4: Submit signup
    await signupPage.clickSignUpButton()

    // Step 5: Verify successful signup
    const isSignedUp = await signupPage.isSuccessfullySignedUp()
    expect(isSignedUp).toBeTruthy()

    // Step 6: Verify profile information is displayed
    const isProfileDisplayed = await signupPage.isProfileInformationDisplayed()
    expect(isProfileDisplayed).toBeTruthy()

    // Save credentials for potential reuse
    DataHelper.saveUserCredentials('signup-flow-test', testCredentials)
  })

  test('Complete signup to login flow with profile verification', async ({ page }) => {
    // Step 1: Navigate to homepage
    await signupPage.navigateToHomepage()
    await page.waitForLoadState('networkidle')

    // Step 2: Start signup process
    await signupPage.clickSignInButton()
    await signupPage.clickSignUpLink()

    // Step 3: Fill signup form
    await signupPage.fillSignupForm(
      testCredentials.email,
      testCredentials.password,
      testCredentials.password
    )

    // Step 4: Submit signup
    await signupPage.clickSignUpButton()

    // Step 5: Verify successful signup
    const isSignedUp = await signupPage.isSuccessfullySignedUp()
    expect(isSignedUp).toBeTruthy()

    // Step 6: Verify profile information is displayed
    const isProfileDisplayed = await signupPage.isProfileInformationDisplayed()
    expect(isProfileDisplayed).toBeTruthy()

    // Step 7: Logout
    await signupPage.logout()
    await page.waitForTimeout(2000)

    // Step 8: Login with same credentials
    await signupPage.clickSignInButton()
    await signupPage.fillLoginForm(
      testCredentials.email,
      testCredentials.password
    )
    await signupPage.clickLoginButton()

    // Step 9: Verify successful login
    const isLoggedIn = await signupPage.isSuccessfullyLoggedIn()
    expect(isLoggedIn).toBeTruthy()

    // Step 10: Verify profile information is displayed again
    const isProfileDisplayedAfterLogin = await signupPage.isProfileInformationDisplayed()
    expect(isProfileDisplayedAfterLogin).toBeTruthy()

    // Save credentials for potential reuse
    DataHelper.saveUserCredentials('signup-login-flow-test', testCredentials)
  })

  test('Signup with invalid email format should show error', async ({ page }) => {
    // Step 1: Navigate to homepage
    await signupPage.navigateToHomepage()
    await page.waitForLoadState('networkidle')

    // Step 2: Start signup process
    await signupPage.clickSignInButton()
    await signupPage.clickSignUpLink()

    // Step 3: Fill signup form with invalid email
    await signupPage.fillSignupForm(
      'invalid-email',
      'password123',
      'password123'
    )

    // Step 4: Submit signup
    await signupPage.clickSignUpButton()

    // Step 5: Verify error message is shown
    const isErrorVisible = await signupPage.isErrorMessageVisible()
    expect(isErrorVisible).toBeTruthy()

    // Step 6: Verify we remain on signup page
    const currentUrl = page.url()
    expect(currentUrl).toContain('/signup')
  })

  test('Signup with mismatched passwords should show error', async ({ page }) => {
    // Step 1: Navigate to homepage
    await signupPage.navigateToHomepage()
    await page.waitForLoadState('networkidle')

    // Step 2: Start signup process
    await signupPage.clickSignInButton()
    await signupPage.clickSignUpLink()

    // Step 3: Fill signup form with mismatched passwords
    await signupPage.fillSignupForm(
      'test@email.com',
      'password123',
      'differentpassword'
    )

    // Step 4: Submit signup
    await signupPage.clickSignUpButton()

    // Step 5: Verify error message is shown
    const isErrorVisible = await signupPage.isErrorMessageVisible()
    expect(isErrorVisible).toBeTruthy()

    // Step 6: Verify we remain on signup page
    const currentUrl = page.url()
    expect(currentUrl).toContain('/signup')
  })

  test('Login with non-existent credentials should show error', async ({ page }) => {
    // Step 1: Navigate to homepage
    await signupPage.navigateToHomepage()
    await page.waitForLoadState('networkidle')

    // Step 2: Start login process
    await signupPage.clickSignInButton()

    // Step 3: Fill login form with invalid credentials
    await signupPage.fillLoginForm(
      'nonexistent@email.com',
      'wrongpassword'
    )

    // Step 4: Submit login
    await signupPage.clickLoginButton()

    // Step 5: Verify error message is shown
    const isErrorVisible = await signupPage.isErrorMessageVisible()
    expect(isErrorVisible).toBeTruthy()

    // Step 6: Verify we remain on login page
    const currentUrl = page.url()
    expect(currentUrl).toContain('/login')
  })
}) 