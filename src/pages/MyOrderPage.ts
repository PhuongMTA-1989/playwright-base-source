/**
 * My Order Page Object
 * Handles orders page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'

export class MyOrderPage extends BasePage {
  // Page heading
  // Navigation buttons
  private readonly profileButton: Locator
  private readonly ordersButton: Locator

  constructor(page: Page) {
    super(page)

    // Navigation buttons
    this.ordersButton = this.page.getByRole('button', { name: 'Order History' })
    this.profileButton = this.page.getByRole('button', { name: 'My Profile' })
  }

  /**
   * Navigate to orders page
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.ORDERS)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for orders page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.waitForVisible(this.ordersButton)
    await this.waitForVisible(this.profileButton)
  }

  /**
   * Check if successfully signed up
   */
  async isDisplaySuccessfully(): Promise<boolean> {
    const elements = [this.ordersButton, this.profileButton]

    return this.checkElementsVisible(elements)
  }

  /**
   * Click Profile button
   */
  async clickProfileButton(): Promise<void> {
    await this.elementActions.click(this.profileButton)
  }

  /**
   * Click Orders button
   */
  async clickOrdersButton(): Promise<void> {
    await this.elementActions.click(this.ordersButton)
  }
}
