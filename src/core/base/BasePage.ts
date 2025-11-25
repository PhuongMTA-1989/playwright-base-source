import { Locator, Page } from '@playwright/test'
import { env } from '../../config/environment.config'
import { TIMEOUTS } from '../../config/constants'
import { WaitForState } from '../../types'
import { ElementActions } from '../actions/ElementActions'
import { WaitActions } from '../actions/WaitActions'
import { logger } from '../../utils/Logger'

export abstract class BasePage {
  protected readonly page: Page
  protected readonly baseUrl: string

  protected readonly elementActions: ElementActions
  protected readonly waitActions: WaitActions

  // Base Locators
  protected readonly errorMessage: Locator

  constructor(page: Page) {
    this.page = page
    this.baseUrl = env.baseUrl
    this.elementActions = new ElementActions(page)
    this.waitActions = new WaitActions(page)

    this.errorMessage = this.page.locator('[data-testid="form-error"]')
  }

  /**
   * Get the underlying page object
   * This is useful when you need to access Playwright's page methods directly
   */
  public getPage(): Page {
    return this.page
  }

  /**
   * Navigate to a specific path
   * @param path - Relative or absolute path
   */
  async navigateTo(path: string): Promise<void> {
    const fullUrl = this.resolveUrl(path)
    await this.page.goto(fullUrl, {
      waitUntil: 'domcontentloaded',
      timeout: env.timeout.navigation,
    })
    await this.waitForPageLoad()
  }

  /**
   * Resolve URL - converts relative path to absolute URL
   * @param path - Relative or absolute path
   */
  protected resolveUrl(path: string): string {
    if (path.startsWith('http')) {
      return path
    }
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    return `${this.baseUrl}${normalizedPath}`
  }

  // Element interactions with built-in waits
  async click(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' })
    await locator.click()
  }

  async fill(locator: Locator, text: string): Promise<void> {
    await locator.waitFor({ state: 'visible' })
    await locator.clear()
    await locator.fill(text)
  }

  async selectOption(locator: Locator, value: string): Promise<void> {
    await locator.waitFor({ state: 'visible' })
    await locator.selectOption(value)
  }

  async check(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' })
    if (!(await locator.isChecked())) {
      await locator.check()
    }
  }

  async uncheck(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' })
    if (await locator.isChecked()) {
      await locator.uncheck()
    }
  }

  /**
   * Wait for page to fully load
   */
  protected async waitForPageLoad(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.MEDIUM }),
    ])
  }

  /**
   * Wait for element to be in a specific state
   * @param locator - Element locator
   * @param state - Desired state
   * @param timeout - Custom timeout
   */
  protected async waitForElement(
    locator: Locator,
    state: WaitForState = 'visible',
    timeout: number = TIMEOUTS.MEDIUM,
  ): Promise<void> {
    await locator.waitFor({ state, timeout })
  }

  /**
   * Wait for element to be visible
   * @param locator - Element locator
   * @param timeout - Custom timeout
   */
  protected async waitForVisible(locator: Locator, timeout?: number): Promise<void> {
    await this.waitForElement(locator, 'visible', timeout)
  }

  /**
   * Wait for element to be hidden
   * @param locator - Element locator
   * @param timeout - Custom timeout
   */
  protected async waitForHidden(locator: Locator, timeout?: number): Promise<void> {
    await this.waitForElement(locator, 'hidden', timeout)
  }

  /**
   * Check if element is visible
   * @param locator - Element locator
   * @param timeout - Custom timeout
   */
  protected async isVisible(locator: Locator, timeout: number = TIMEOUTS.SHORT): Promise<boolean> {
    try {
      await locator.waitFor({ state: 'visible', timeout })
      return true
    } catch {
      return false
    }
  }

  /**
   * Get page title
   */
  async getPageTitle(): Promise<string> {
    return await this.page.title()
  }

  /**
   * Get current URL
   */
  getCurrentUrl(): string {
    return this.page.url()
  }

  /**
   * Check if current URL contains specific path
   * @param path - Path to check
   */
  isOnPage(path: string): boolean {
    return this.getCurrentUrl().includes(path)
  }

  /**
   * Reload current page
   */
  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' })
    await this.waitForPageLoad()
  }

  /**
   * Go back to previous page
   */
  async goBack(): Promise<void> {
    await this.page.goBack({ waitUntil: 'domcontentloaded' })
    await this.waitForPageLoad()
  }

  /**
   * Take screenshot
   * @param name - Screenshot name
   */
  async takeScreenshot(name: string): Promise<Buffer> {
    return await this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true })
  }

  /**
   * Abstract method to navigate to page's default URL
   * Must be implemented by child classes
   */
  abstract goto(): Promise<void>

  /**
   * Check if error is displayed
   */
  async isErrorDisplayed(): Promise<boolean> {
    return await this.elementActions.isVisible(this.errorMessage)
  }

  /**
   * Check if a specific error message is visible
   * @param errorMessage - The exact error message text to check
   * @returns true if the error message is visible, false otherwise
   */
  async isErrorVisible(errorMessage: string): Promise<boolean> {
    const errorLocator = this.page.getByText(errorMessage, { exact: true })
    return await this.elementActions.isVisible(errorLocator)
  }

  /**
   * Get all visible error messages
   * @returns Array of all visible error message texts
   */
  async getAllVisibleErrorMessages(): Promise<string[]> {
    const errorMessages: string[] = []
    const allErrors = this.page.locator('[data-testid="form-error"]')
    const count = await allErrors.count()

    for (let i = 0; i < count; i++) {
      const error = allErrors.nth(i)
      if (await error.isVisible({ timeout: TIMEOUTS.SHORT })) {
        const text = await error.textContent()
        if (text) {
          errorMessages.push(text.trim())
        }
      }
    }
    return errorMessages
  }

  /**
   * Get error message for a specific field
   * @param fieldName - Name of the field (e.g., 'name', 'email', 'password')
   * @returns The error message text if visible, null otherwise
   */
  async getFieldError(fieldName: string): Promise<string | null> {
    // Find the input field by name or label
    const fieldInput = this.page
      .locator(`input[name="${fieldName}"], input[placeholder*="${fieldName}"]`)
      .first()

    // Find the error message near this field (within the same form item container)
    const formItem = fieldInput.locator('..').locator('..') // Go up to form-item container
    const errorInField = formItem.locator('[data-testid="form-error"]').first()

    if (await errorInField.isVisible({ timeout: TIMEOUTS.SHORT })) {
      const text = await errorInField.textContent()
      return text ? text.trim() : null
    }
    return null
  }

  /**
   * Check if any error message is visible (general check)
   */
  public async isErrorMessageVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.errorMessage)
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    return await this.elementActions.getText(this.errorMessage)
  }

  /**
   * Check if signup button is enabled
   */
  async isElementEnabled(locator: Locator): Promise<boolean> {
    return await this.elementActions.isEnabled(locator)
  }

  /**
   * Get element value
   * @param locator - Element locator
   * @returns The value of the input element
   */
  async getInputValue(locator: Locator): Promise<string> {
    return await this.elementActions.getValue(locator)
  }

  /**
   * Check if profile information is displayed
   */
  async checkElementsVisible(elements: Locator[]): Promise<boolean> {
    for (const element of elements) {
      try {
        if (await element.isVisible({ timeout: TIMEOUTS.SHORT })) {
          logger.info(`Element found: ${element}`)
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
   * Wait for successful login
   */
  async waitForClickButtonDone(button: Locator, buttonLoading?: Locator): Promise<void> {
    const CHECK_LOADING_VISIBLE = false
    try {
      if (buttonLoading) {
        logger.info('Wait for button to be visible')
        if (CHECK_LOADING_VISIBLE) {
          // E.g Check if "Signing up..." button appears
          await buttonLoading.waitFor({ state: 'visible', timeout: TIMEOUTS.SHORT })
          const buttonText = await buttonLoading.textContent()
          logger.info(`Button changed to "${buttonText}"`)
        }
        // Wait for the loading state to complete (button disappears or changes)
        // await buttonLoading.waitFor({ state: 'hidden', timeout: TIMEOUTS.LONG })
        await this.waitForHidden(buttonLoading, TIMEOUTS.LONG)
        logger.info('Button hidden')
      }
    } catch (error) {
      // E.g If "Signing up..." button doesn't appear, just wait for original button to be hidden
      logger.info('Waiting for button to be hidden')
      await this.waitForHidden(button, TIMEOUTS.LONG)
    }

    // Ensure page is ready after button click
    await this.waitActions.waitForPageReady()
  }

  // waitForLoadState('networkidle')
  async waitForNetworkIdle(): Promise<void> {
    return this.page.waitForLoadState('networkidle')
  }

  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded()
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => {
      // @ts-expect-error Playwright provides window/document in page context
      window.scrollTo(0, document.documentElement.scrollHeight)
    })
  }

  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => {
      // @ts-expect-error Playwright provides window/document in page context
      window.scrollTo(0, 0)
    })
  }
}
