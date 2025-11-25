/**
 * Signup Page Object
 * Handles signup page interactions
 */

import { Locator, Page, expect } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES, SELECTORS } from '../config/constants'
import { logger } from '../utils/Logger'

export class SignupPage extends BasePage {
  // Form elements
  private readonly nameInput: Locator
  private readonly emailInput: Locator
  private readonly passwordInput: Locator
  private readonly confirmPasswordInput: Locator
  private readonly signupButton: Locator
  private readonly signupLoadingButton: Locator

  constructor(page: Page) {
    super(page)

    // Initialize locators
    this.nameInput = this.page.getByRole('textbox', { name: 'name' })
    this.emailInput = this.page.getByRole('textbox', { name: 'email' })
    this.passwordInput = this.page.getByRole('textbox', { name: 'Password *', exact: true })
    this.confirmPasswordInput = this.page.getByRole('textbox', { name: 'Confirm Password *' })
    this.signupButton = this.page.getByRole('main').getByRole('button', { name: 'Sign up' })
    this.signupLoadingButton = this.page.getByRole('button', { name: 'Signing up...' })
  }

  /**
   * Unified entry to open the signup form from the homepage
   * Step1: goto()
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.SIGNUP)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for signup page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.waitForVisible(this.nameInput)
    await this.waitForVisible(this.emailInput)
    await this.waitForVisible(this.passwordInput)
    await this.waitForVisible(this.confirmPasswordInput)
    await this.waitForVisible(this.signupButton)
  }

  /**
   * Fill signup form
   * @param name - User name
   * @param email - User email
   * @param password - User password
   * @param confirmPassword - Confirm password (defaults to password)
   */
  async fillSignupForm(params: {
    name?: string
    email?: string
    password?: string
    confirmPassword?: string
  }): Promise<void> {
    const { name = '', email = '', password = '', confirmPassword = '' } = params
    await this.elementActions.fill(this.nameInput, name)
    await this.elementActions.fill(this.emailInput, email)
    await this.elementActions.fill(this.passwordInput, password)
    await this.elementActions.fill(this.confirmPasswordInput, confirmPassword)
  }

  /**
   * Click signup button
   */
  async clickSignupButton(): Promise<void> {
    await this.elementActions.click(this.signupButton)
  }

  /**
   * Submit signup form
   */
  async submitSignup(): Promise<void> {
    await this.clickSignupButton()

    // Wait for button text to change to "Signing up..."
    await this.page.waitForTimeout(500) // Small delay to ensure state change

    // Wait for the signup process to complete
    // only valid validation must wait for signup success
    if (await this.isErrorMessageVisible()) {
      return
    }
    await this.waitForSignupSuccess()
  }

  /**
   * Alias for simpler test flow naming
   * Step3: submitForm()
   */
  async submitForm(): Promise<void> {
    await this.submitSignup()
  }

  /**
   * Perform complete signup action
   * @param name - User name
   * @param email - User email
   * @param password - User password
   * @param confirmPassword - Confirm password
   */
  async signup(params: {
    name?: string
    email?: string
    password?: string
    confirmPassword?: string
  }): Promise<void> {
    await this.fillSignupForm(params)
    await this.submitSignup()
  }

  /**
   * Wait for successful signup
   */
  async waitForSignupSuccess(): Promise<void> {
    return this.waitForClickButtonDone(this.signupButton, this.signupLoadingButton)
  }

  /**
   * Check if successfully signed up
   */
  async isSuccessfullySignedUp(): Promise<boolean> {
    const isOnAccountPage = this.isOnPage(ROUTES.ACCOUNT)
    if (!isOnAccountPage) return false

    const profileElements = [
      this.page.getByRole('heading', { name: 'Personal Information', exact: true }),
      this.page.locator(SELECTORS.DATA_TESTID.PROFILE_SECTION),
    ]

    return this.checkElementsVisible(profileElements)
  }

  /**
   * Check if profile information is displayed
   */
  async isProfileInformationDisplayed(): Promise<boolean> {
    const elements = [
      this.page.getByRole('heading', { name: 'My Profile', exact: true }),
      this.page.getByRole('heading', { name: 'Personal Information', exact: true }),
      this.page.getByRole('heading', { name: 'Profile Picture', exact: true }),
      this.page.locator(SELECTORS.DATA_TESTID.USER_INFO),
    ]
    return this.checkElementsVisible(elements)
  }

  /**
   * Verify profile information displays correct data
   * @param expectedName - Expected name value
   * @param expectedEmail - Expected email value
   */
  async verifyProfileData(expectedName: string, expectedEmail: string): Promise<boolean> {
    try {
      await expect(this.page.locator('input[name="name"]')).toHaveValue(expectedName)
      await expect(this.page.locator('input[name="email"]')).toHaveValue(expectedEmail)
      return true
    } catch (error) {
      logger.step(`Error verifying profile data: ${error}`)
      return false
    }
  }

  // Signup-only page object. Sign-in related actions were removed by design.
  /**
   * Click sign up link
   */
  async clickSignUpLink(): Promise<void> {
    const signupLink = this.page.getByRole('link', { name: 'Sign up', exact: true })
    await this.elementActions.click(signupLink)
  }

  async scrollToSignupForm(): Promise<void> {
    await this.scrollIntoView(this.signupButton)
  }

  /**
   * Clear signup form
   */
  async clearForm(): Promise<void> {
    await this.elementActions.clear(this.nameInput)
    await this.elementActions.clear(this.emailInput)
    await this.elementActions.clear(this.passwordInput)
    await this.elementActions.clear(this.confirmPasswordInput)
  }
}
