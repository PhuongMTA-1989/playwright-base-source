/**
 * Account Page Object
 * Handles account page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'

export class AccountPage extends BasePage {
  // Page heading
  private readonly profileHeading: Locator

  // Input fields
  private readonly nameInput: Locator
  private readonly emailInput: Locator

  // User info display
  private readonly mainContent: Locator

  // Logout
  private readonly userDropdownButton: Locator
  private readonly logoutMenuItem: Locator

  constructor(page: Page) {
    super(page)

    // Initialize locators
    this.profileHeading = this.page.getByRole('heading', { name: 'My Profile' })
    this.nameInput = this.page.locator('input[name="name"]')
    this.emailInput = this.page.locator('input[name="email"]')
    this.mainContent = this.page.getByRole('main')
    this.userDropdownButton = this.page.getByTestId('user-dropdown-button')
    this.logoutMenuItem = this.page.getByRole('menuitem', { name: 'Logout' })
  }

  /**
   * Navigate to account page
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.ACCOUNT)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for account page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.waitForVisible(this.profileHeading)
  }

  /**
   * Check if profile heading is visible
   */
  async isProfileHeadingVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.profileHeading)
  }

  /**
   * Check if user name heading is visible
   * @param userName - The expected user name to check
   */
  async isUserNameHeadingVisible(userName: string): Promise<boolean> {
    const userNameHeading = this.page.getByRole('heading', { name: userName })
    return await this.elementActions.isVisible(userNameHeading)
  }

  /**
   * Get name input value
   */
  async getNameValue(): Promise<string> {
    return await this.getInputValue(this.nameInput)
  }

  /**
   * Get email input value
   */
  async getEmailValue(): Promise<string> {
    return await this.getInputValue(this.emailInput)
  }

  /**
   * Get main content locator for assertions
   */
  getMainContent(): Locator {
    return this.mainContent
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
}
