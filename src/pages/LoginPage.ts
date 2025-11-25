/**
 * Login Page Object
 * Handles login page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'

export class LoginPage extends BasePage {
  // Form elements
  private readonly emailInput: Locator
  private readonly passwordInput: Locator
  private readonly loginButton: Locator
  private readonly loginLoadingButton: Locator
  private readonly signupLink: Locator
  private readonly forgotPasswordLink: Locator
  private readonly userDropdownButton: Locator

  private readonly logoutMenuItem: Locator

  constructor(page: Page) {
    super(page)

    // Initialize locators
    this.emailInput = this.page.getByRole('textbox', { name: 'Email *' })
    this.passwordInput = this.page.getByRole('textbox', {
      name: 'Password *',
      exact: true,
    })
    this.loginButton = this.page.getByRole('button', { name: 'Login' })
    this.loginLoadingButton = this.page.getByRole('button', { name: 'Logging in...' })
    this.signupLink = this.page.getByRole('main').getByRole('link', { name: 'Sign up' })

    this.forgotPasswordLink = this.page.getByRole('link', { name: /forgot password/i })
    this.userDropdownButton = this.page.getByTestId('user-dropdown-button')
    this.logoutMenuItem = this.page.getByRole('menuitem', { name: 'Logout' })
  }

  /**
   * Unified entry to open the signup form from the homepage
   * Step1: goto()
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.LOGIN)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for login page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.waitForVisible(this.emailInput)
    await this.waitForVisible(this.passwordInput)
    await this.waitForVisible(this.loginButton)
  }

  /**
   * Fill login form with credentials
   * @param email - User email
   * @param password - User password
   */
  async fillLoginForm(params: { email?: string; password?: string }): Promise<void> {
    const { email = '', password = '' } = params
    await this.elementActions.fill(this.emailInput, email)
    await this.elementActions.fill(this.passwordInput, password)
  }

  /**
   * Click login button
   */
  async clickLoginButton(): Promise<void> {
    await this.elementActions.click(this.loginButton)
  }

  /**
   * Submit login form
   */
  async submitLogin(): Promise<void> {
    await this.clickLoginButton()

    // Wait for button text to change to "Signing up..."
    await this.page.waitForTimeout(500) // Small delay to ensure state change

    // Wait for the signup process to complete
    // only valid validation must wait for signup success
    if (await this.isErrorMessageVisible()) {
      return
    }

    await this.waitForLoginSuccess()
  }

  /**
   * Alias for simpler test flow naming
   * Step3: submitForm()
   */
  async submitForm(): Promise<void> {
    await this.submitLogin()
  }

  /**
   * Perform complete login action
   * @param email - User email
   * @param password - User password
   */
  async login(params: { email: string; password: string }): Promise<void> {
    const { email, password } = params
    await this.fillLoginForm({ email, password })
    await this.submitLogin()
  }

  /**
   * Wait for successful login
   */
  async waitForLoginSuccess(): Promise<void> {
    return this.waitForClickButtonDone(this.loginButton, this.loginLoadingButton)
  }

  /**
   * Check if successfully signed up
   */
  async isSuccessfullyLoggedIn(): Promise<boolean> {
    const elements = [this.userDropdownButton]

    return this.checkElementsVisible(elements)
  }

  /**
   * Click signup link
   */
  async clickSignupLink(): Promise<void> {
    if (await this.elementActions.isVisible(this.signupLink)) {
      await this.elementActions.click(this.signupLink)
    }
  }

  /**
   * Click forgot password link
   */
  async clickForgotPasswordLink(): Promise<void> {
    if (await this.elementActions.isVisible(this.forgotPasswordLink)) {
      await this.elementActions.click(this.forgotPasswordLink)
    }
  }

  /**
   * Clear login form
   */
  async clearForm(): Promise<void> {
    await this.elementActions.clear(this.emailInput)
    await this.elementActions.clear(this.passwordInput)
  }

  /**
   * Logout from account
   */
  async logout(): Promise<void> {
    await this.elementActions.click(this.userDropdownButton)
    await this.elementActions.click(this.logoutMenuItem)
    // Wait for logout to complete
    await this.page.waitForURL(/login|signup|^\/$/)
  }

  /**
   * Check if user is logged out
   * Verifies that user dropdown is not visible (user is on login/signup page)
   */
  async isLoggedOut(): Promise<boolean> {
    // Check if we're on login or signup page
    const currentUrl = this.page.url()
    const isOnAuthPage = /login|signup|^\/$/.test(currentUrl)

    // Check if user dropdown is not visible
    const isUserDropdownHidden = !(await this.elementActions.isVisible(this.userDropdownButton))

    return isOnAuthPage && isUserDropdownHidden
  }
}
