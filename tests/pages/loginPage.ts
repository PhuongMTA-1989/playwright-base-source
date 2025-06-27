import { expect, Locator, Page } from '@playwright/test'
import { BasePage } from './base/basePage'

export class LoginPage extends BasePage {
  readonly usernameInput: Locator
  readonly passwordInput: Locator
  readonly loginButton: Locator
  private errorMessage: Locator

  constructor(page: Page) {
    super(page)

    this.usernameInput = this.page.getByRole('textbox', { name: 'email' })
    this.passwordInput = this.page.getByRole('textbox', { name: 'password' })
    this.loginButton = this.page.getByRole('button', { name: 'Login' })
    this.errorMessage = this.page.locator('[aria-invalid="true"]')
  }

  /**
   * Navigate to login page
   */
  async navigateToPage(): Promise<void> {
    await this.navigateTo(`${this.baseUrl}/login`)
    await this.waitForLoginFormToLoad()
  }

  /**
   * Wait for login form to be fully loaded
   */
  async waitForLoginFormToLoad(): Promise<void> {
    await this.waitForElement(this.usernameInput)
    await this.waitForElement(this.passwordInput)
    await this.waitForElement(this.loginButton)
  }

  async goto() {
    await this.navigateTo('/login')
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username)
    await this.passwordInput.fill(password)
    await this.loginButton.click()
  }

  async waitForLoginSuccess() {
    await this.waitForElementToHide(this.loginButton)
  }

  async assertErrorVisible() {
    await expect(this.errorMessage).toBeVisible()
  }

  async enterCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username)
    await this.passwordInput.fill(password)
  }

  async clickLoginButton(): Promise<void> {
    await this.loginButton.click()
  }

  async isOnLoginPage(): Promise<boolean> {
    const currentUrl = this.page.url()
    return currentUrl.includes('/login') && (await this.loginButton.isVisible())
  }

  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || ''
  }
}
