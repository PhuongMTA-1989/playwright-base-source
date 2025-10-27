/**
 * Login Page Object
 * Handles login page interactions
 * Following Single Responsibility Principle
 */

import { Locator, Page, expect } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ElementActions } from '../core/actions/ElementActions'
import { WaitActions } from '../core/actions/WaitActions'
import { ROUTES, SELECTORS, TIMEOUTS } from '../config/constants'

export class LoginPage extends BasePage {
  // Locators
  private readonly emailInput: Locator
  private readonly passwordInput: Locator
  private readonly loginButton: Locator
  private readonly errorMessage: Locator
  private readonly signupLink: Locator
  private readonly forgotPasswordLink: Locator

  // Actions
  private readonly elementActions: ElementActions
  private readonly waitActions: WaitActions

  constructor(page: Page) {
    super(page)

    // Initialize locators
    this.emailInput = this.page.getByRole(SELECTORS.ROLE.TEXTBOX, { name: 'Email *' })
    this.passwordInput = this.page.getByRole(SELECTORS.ROLE.TEXTBOX, {
      name: 'Password *',
      exact: true,
    })
    this.loginButton = this.page.getByRole(SELECTORS.ROLE.BUTTON, { name: 'Login' })
    this.errorMessage = this.page.locator('[aria-invalid="true"]')
    this.signupLink = this.page.getByRole(SELECTORS.ROLE.LINK, { name: /sign up/i })
    this.forgotPasswordLink = this.page.getByRole(SELECTORS.ROLE.LINK, { name: /forgot password/i })

    // Initialize actions
    this.elementActions = new ElementActions(page)
    this.waitActions = new WaitActions(page)
  }

  /**
   * Navigate to login page
   */
  async navigateToPage(): Promise<void> {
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
  async fillLoginForm(email: string, password: string): Promise<void> {
    await this.elementActions.fill(this.emailInput, email)
    await this.elementActions.fill(this.passwordInput, password)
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
  }

  /**
   * Perform complete login action
   * @param email - User email
   * @param password - User password
   */
  async login(email: string, password: string): Promise<void> {
    await this.fillLoginForm(email, password)
    await this.submitLogin()
  }

  /**
   * Wait for successful login
   */
  async waitForLoginSuccess(): Promise<void> {
    await this.waitForHidden(this.loginButton, TIMEOUTS.LONG)
    await this.waitActions.waitForPageReady()
  }

  /**
   * Check if on login page
   */
  async isOnLoginPage(): Promise<boolean> {
    return this.isOnPage(ROUTES.LOGIN) && (await this.elementActions.isVisible(this.loginButton))
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    return await this.elementActions.getText(this.errorMessage)
  }

  /**
   * Check if error is displayed
   */
  async isErrorDisplayed(): Promise<boolean> {
    return await this.elementActions.isVisible(this.errorMessage)
  }

  /**
   * Assert error is visible
   */
  async assertErrorVisible(): Promise<void> {
    await expect(this.errorMessage).toBeVisible()
  }

  /**
   * Assert error message contains text
   * @param expectedText - Expected error text
   */
  async assertErrorMessageContains(expectedText: string): Promise<void> {
    const errorText = await this.getErrorMessage()
    expect(errorText).toContain(expectedText)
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
   * Check if email field is visible
   */
  async isEmailFieldVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.emailInput)
  }

  /**
   * Check if password field is visible
   */
  async isPasswordFieldVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.passwordInput)
  }

  /**
   * Check if login button is enabled
   */
  async isLoginButtonEnabled(): Promise<boolean> {
    return await this.elementActions.isEnabled(this.loginButton)
  }

  /**
   * Get email field value
   */
  async getEmailValue(): Promise<string> {
    return await this.elementActions.getValue(this.emailInput)
  }

  /**
   * Get password field value
   */
  async getPasswordValue(): Promise<string> {
    return await this.elementActions.getValue(this.passwordInput)
  }
}
