/**
 * Signup Page Object
 * Handles signup page interactions
 * Following Single Responsibility Principle
 */

import { Locator, Page, expect } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ElementActions } from '../core/actions/ElementActions'
import { WaitActions } from '../core/actions/WaitActions'
import { ROUTES, SELECTORS, TIMEOUTS } from '../config/constants'
import { logger } from '../utils/Logger'

export class SignupPage extends BasePage {
  // Locators
  // Locators@Layouts
  private readonly signInMenuButton: Locator
  private readonly userDropdown: Locator
  private readonly logoutButton: Locator
  private readonly myAccountButton: Locator
  // Layouts@form
  private readonly nameInput: Locator
  private readonly emailInput: Locator
  private readonly passwordInput: Locator
  private readonly confirmPasswordInput: Locator
  private readonly signupButton: Locator
  private readonly signInButton: Locator
  private readonly googleSignInButton: Locator
  private readonly signInLink: Locator
  private readonly errorMessage: Locator
  private readonly profileSection: Locator

  // Actions
  private readonly elementActions: ElementActions
  private readonly waitActions: WaitActions

  constructor(page: Page) {
    super(page)

    // Initialize locators
    this.signInMenuButton = this.page.getByRole(SELECTORS.ROLE.BUTTON, {
      name: 'Sign in',
      exact: true,
    })
    this.nameInput = this.page.getByRole(SELECTORS.ROLE.TEXTBOX, { name: 'Name *' })
    this.emailInput = this.page.getByRole(SELECTORS.ROLE.TEXTBOX, { name: 'Email *' })
    this.passwordInput = this.page.getByRole(SELECTORS.ROLE.TEXTBOX, {
      name: 'Password *',
      exact: true,
    })
    this.confirmPasswordInput = this.page.getByRole(SELECTORS.ROLE.TEXTBOX, {
      name: 'Confirm Password *',
      exact: true,
    })
    this.signupButton = this.page.getByRole(SELECTORS.ROLE.BUTTON, { name: 'Sign up' })
    this.signInButton = this.page.getByRole(SELECTORS.ROLE.BUTTON, { name: 'Login' })
    this.googleSignInButton = this.page.getByRole(SELECTORS.ROLE.BUTTON, {
      name: 'Sign in with Google',
    })
    this.signInLink = this.page.getByRole(SELECTORS.ROLE.LINK, { name: 'Login here' })

    this.errorMessage = this.page.locator('[data-testid="form-error"]')
    this.profileSection = this.page
      .locator(SELECTORS.DATA_TESTID.PROFILE_SECTION)
      .or(this.page.locator('text=Profile'))
    this.userDropdown = this.page.getByTestId('user-dropdown-button')
    this.logoutButton = this.page.getByRole('menuitem', { name: 'Logout' })
    this.myAccountButton = this.page.getByRole('button', { name: 'My Account' })
    // Initialize actions
    this.elementActions = new ElementActions(page)
    this.waitActions = new WaitActions(page)
  }

  /**
   * Unified entry to open the signup form from the homepage
   * Step1: goto()
   */
  async goto(): Promise<void> {
    await this.navigateToHomepage()
    await this.clickSignInButton()
    await this.clickSignUpLink()
    await this.waitForPageToLoad()
  }

  /**
   * Navigate to signup page
   */
  async navigateToPage(): Promise<void> {
    await this.navigateTo(ROUTES.SIGNUP)
    await this.waitForPageToLoad()
  }

  /**
   * Navigate to homepage
   */
  async navigateToHomepage(): Promise<void> {
    await this.navigateTo(ROUTES.HOME)
    await this.waitForPageLoad()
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
  async fillSignupForm(
    name: string,
    email: string,
    password: string,
    confirmPassword?: string,
  ): Promise<void> {
    await this.elementActions.fill(this.nameInput, name)
    await this.elementActions.fill(this.emailInput, email)
    await this.elementActions.fill(this.passwordInput, password)
    await this.elementActions.fill(this.confirmPasswordInput, confirmPassword || password)
  }

  /**
   * Enter name
   * @param name - User name
   */
  async enterName(name: string): Promise<void> {
    await this.elementActions.fill(this.nameInput, name)
  }

  /**
   * Enter email
   * @param email - User email
   */
  async enterEmail(email: string): Promise<void> {
    await this.elementActions.fill(this.emailInput, email)
  }

  /**
   * Enter password
   * @param password - User password
   */
  async enterPassword(password: string): Promise<void> {
    await this.elementActions.fill(this.passwordInput, password)
  }

  /**
   * Enter confirm password
   * @param confirmPassword - Confirm password
   */
  async enterConfirmPassword(confirmPassword: string): Promise<void> {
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
  async signup(
    name: string,
    email: string,
    password: string,
    confirmPassword?: string,
  ): Promise<void> {
    await this.fillSignupForm(name, email, password, confirmPassword)
    await this.submitSignup()
  }

  /**
   * Click Google sign in button
   */
  async clickGoogleSignInButton(): Promise<void> {
    await this.elementActions.click(this.googleSignInButton)
  }

  /**
   * Wait for successful signup
   */
  async waitForSignupSuccess(): Promise<void> {
    // Wait for the button to show "Signing up..." state (if visible)
    const signingUpButton = this.page.getByRole(SELECTORS.ROLE.BUTTON, { name: /signing up/i })

    try {
      // Check if "Signing up..." button appears
      await signingUpButton.waitFor({ state: 'visible', timeout: TIMEOUTS.SHORT })
      logger.step('Signup button changed to "Signing up..."')

      // Wait for the loading state to complete (button disappears or changes)
      await signingUpButton.waitFor({ state: 'hidden', timeout: TIMEOUTS.LONG })
    } catch (error) {
      // If "Signing up..." button doesn't appear, just wait for original button to be hidden
      logger.step('Waiting for signup button to be hidden')
      await this.waitForHidden(this.signupButton, TIMEOUTS.LONG)
    }

    // Ensure page is ready after signup
    await this.waitActions.waitForPageReady()
  }

  /**
   * Check if successfully signed up
   */
  async isSuccessfullySignedUp(): Promise<boolean> {
    // await page.getByRole('heading', { name: 'My Profile' }).click();
    const profileElements = [
      // this.page.getByRole('heading', { name: 'My Profile', exact: true }),
      this.page.getByRole('heading', { name: 'Personal Information', exact: true }),
      // this.page.locator(SELECTORS.DATA_TESTID.PROFILE_SECTION),
    ]

    for (const element of profileElements) {
      if (await element.isVisible({ timeout: TIMEOUTS.SHORT })) {
        logger.step('Profile information is displayed1')
        return true
      }
      logger.step('Profile information is displayed0')
    }
    return false
  }

  /**
   * Check if profile information is displayed
   */
  async isProfileInformationDisplayed(): Promise<boolean> {
    const profileElements = [
      this.page.getByRole('heading', { name: 'My Profile' }),
      this.page.getByRole('heading', { name: 'Personal Information' }),
      this.page.getByRole('heading', { name: 'Profile Picture' }),
      this.page.locator('text=Welcome').first(),
      this.page.locator('text=Account').first(),
      this.page.locator(SELECTORS.DATA_TESTID.USER_INFO),
    ]

    for (const element of profileElements) {
      try {
        if (await element.isVisible({ timeout: TIMEOUTS.SHORT })) {
          logger.step(`Profile element found: ${element}`)
          return true
        }
      } catch (error) {
        // Continue to next element if this one fails
        continue
      }
    }
    return false
  }

  /**
   * Verify profile information displays correct data
   * @param expectedName - Expected name value
   * @param expectedEmail - Expected email value
   */
  async verifyProfileData(expectedName: string, expectedEmail: string): Promise<boolean> {
    try {
      // Wait for profile page to be visible
      await this.page.waitForTimeout(1000)

      // Try to find input fields with name and email
      const nameInputSelectors = [
        this.page.locator('input[name="name"]'),
        this.page.locator('input[placeholder*="name" i]'),
        this.page.getByLabel(/name/i),
      ]

      const emailInputSelectors = [
        this.page.locator('input[name="email"]'),
        this.page.locator('input[type="email"]'),
        this.page.getByLabel(/email/i),
      ]

      let nameMatches = false
      let emailMatches = false

      // Check name field
      for (const selector of nameInputSelectors) {
        try {
          if (await selector.isVisible({ timeout: TIMEOUTS.SHORT })) {
            const value = await selector.inputValue()
            logger.step(`Found name field with value: ${value}`)
            if (value === expectedName) {
              nameMatches = true
              break
            }
          }
        } catch (error) {
          continue
        }
      }

      // Check email field
      for (const selector of emailInputSelectors) {
        try {
          if (await selector.isVisible({ timeout: TIMEOUTS.SHORT })) {
            const value = await selector.inputValue()
            logger.step(`Found email field with value: ${value}`)
            if (value === expectedEmail) {
              emailMatches = true
              break
            }
          }
        } catch (error) {
          continue
        }
      }

      // Also check for displayed text (not just input fields)
      if (!nameMatches || !emailMatches) {
        const pageContent = await this.page.textContent('body')
        if (pageContent?.includes(expectedName)) {
          logger.step(`Found name "${expectedName}" in page content`)
          nameMatches = true
        }
        if (pageContent?.includes(expectedEmail)) {
          logger.step(`Found email "${expectedEmail}" in page content`)
          emailMatches = true
        }
      }

      logger.step(`Profile data verification - Name: ${nameMatches}, Email: ${emailMatches}`)
      return nameMatches && emailMatches
    } catch (error) {
      logger.step(`Error verifying profile data: ${error}`)
      return false
    }
  }

  /**
   * Get displayed profile name
   */
  async getProfileName(): Promise<string | null> {
    const nameSelectors = [
      this.page.locator('input[name="name"]'),
      this.page.locator('input[placeholder*="name" i]'),
      this.page.getByLabel(/name/i),
    ]

    for (const selector of nameSelectors) {
      try {
        if (await selector.isVisible({ timeout: TIMEOUTS.SHORT })) {
          return await selector.inputValue()
        }
      } catch (error) {
        continue
      }
    }
    return null
  }

  /**
   * Get displayed profile email
   */
  async getProfileEmail(): Promise<string | null> {
    const emailSelectors = [
      this.page.locator('input[name="email"]'),
      this.page.locator('input[type="email"]'),
      this.page.getByLabel(/email/i),
    ]

    for (const selector of emailSelectors) {
      try {
        if (await selector.isVisible({ timeout: TIMEOUTS.SHORT })) {
          return await selector.inputValue()
        }
      } catch (error) {
        continue
      }
    }
    return null
  }

  /**
   * Click sign in link
   */
  async clickSignInLink(): Promise<void> {
    if (await this.elementActions.isVisible(this.signInLink)) {
      await this.elementActions.click(this.signInLink)
    }
  }

  /**
   * Click sign in button (on homepage)
   */
  async clickSignInMenu(): Promise<void> {
    await this.elementActions.click(this.signInMenuButton)
  }

  /**
   * Click sign in button (on homepage)
   */
  async gotoAccountPage(): Promise<void> {
    await this.elementActions.click(this.userDropdown)
    await this.elementActions.click(this.myAccountButton)
  }

  /**
   * Click sign in button (on homepage)
   */
  async clickSignInButton(): Promise<void> {
    await this.elementActions.click(this.signInMenuButton)
    await this.elementActions.click(this.signInButton)
  }

  /**
   * Click sign up link
   */
  async clickSignUpLink(): Promise<void> {
    const signupLink = this.page.getByRole(SELECTORS.ROLE.LINK, { name: /sign up/i })
    await this.elementActions.click(signupLink)
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    await this.elementActions.click(this.userDropdown)
    await this.elementActions.click(this.logoutButton)
  }

  /**
   * Fill login form (for login after signup)
   * @param email - User email
   * @param password - User password
   */
  async fillLoginForm(email: string, password: string): Promise<void> {
    await this.elementActions.fill(this.emailInput, email)
    await this.elementActions.fill(this.passwordInput, password)
  }

  /**
   * Click login button
   */
  async clickLoginButton(): Promise<void> {
    const loginButton = this.page.getByRole(SELECTORS.ROLE.BUTTON, { name: /login/i })
    await this.elementActions.click(loginButton)
  }

  /**
   * Check if successfully logged in
   */
  async isSuccessfullyLoggedIn(): Promise<boolean> {
    await this.page.waitForTimeout(2000)

    const currentUrl = this.getCurrentUrl()
    if (currentUrl.includes('/login') || currentUrl.includes('/signup')) {
      return false
    }

    const dashboardElements = [
      this.page.locator('text=Dummy Features'),
      this.page.locator('text=Profile'),
      this.page.locator('text=Welcome'),
      this.page.locator(SELECTORS.DATA_TESTID.DASHBOARD),
    ]

    for (const element of dashboardElements) {
      if (await element.isVisible({ timeout: TIMEOUTS.SHORT })) {
        return true
      }
    }
    return false
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    return await this.elementActions.getText(this.errorMessage)
  }

  /**
   * Check if error message is visible
   */
  async isErrorMessageVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.errorMessage)
  }

  /**
   * Assert error is visible
   */
  async assertErrorVisible(): Promise<void> {
    await expect(this.errorMessage).toBeVisible()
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

  /**
   * Check if signup button is enabled
   */
  async isSignupButtonEnabled(): Promise<boolean> {
    return await this.elementActions.isEnabled(this.signupButton)
  }
}
