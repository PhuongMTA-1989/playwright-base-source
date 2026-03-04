import { Locator, Page } from '@playwright/test'
import { env } from '../../config/environment.config'
import { TIMEOUTS } from '../../config/constants'
import { WaitForState } from '../../types'
import { ElementActions } from '../actions/ElementActions'
import { WaitActions } from '../actions/WaitActions'

export abstract class BasePage {
  protected readonly page: Page
  protected readonly baseUrl: string

  protected readonly elementActions: ElementActions
  protected readonly waitActions: WaitActions

  constructor(page: Page) {
    this.page = page
    this.baseUrl = env.baseUrl
    this.elementActions = new ElementActions(page)
    this.waitActions = new WaitActions(page)
  }

  public getPage(): Page {
    return this.page
  }

  async navigateTo(path: string): Promise<void> {
    const fullUrl = this.resolveUrl(path)
    await this.page.goto(fullUrl, {
      waitUntil: 'domcontentloaded',
      timeout: env.timeout.navigation,
    })
    await this.waitForPageLoad()
  }

  protected resolveUrl(path: string): string {
    if (path.startsWith('http')) {
      return path
    }

    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    return `${this.baseUrl}${normalizedPath}`
  }

  async click(locator: Locator): Promise<void> {
    await locator.waitFor({ state: 'visible' })
    await locator.click()
  }

  async fill(locator: Locator, text: string): Promise<void> {
    await locator.waitFor({ state: 'visible' })
    await locator.fill(text)
  }

  protected async waitForPageLoad(): Promise<void> {
    await Promise.all([
      this.page.waitForLoadState('domcontentloaded'),
      this.page.waitForLoadState('networkidle', { timeout: TIMEOUTS.MEDIUM }),
    ])
  }

  protected async waitForElement(
    locator: Locator,
    state: WaitForState = 'visible',
    timeout: number = TIMEOUTS.MEDIUM,
  ): Promise<void> {
    await locator.waitFor({ state, timeout })
  }

  async getPageTitle(): Promise<string> {
    return this.page.title()
  }

  getCurrentUrl(): string {
    return this.page.url()
  }

  isOnPage(path: string): boolean {
    return this.getCurrentUrl().includes(path)
  }

  async reload(): Promise<void> {
    await this.page.reload({ waitUntil: 'domcontentloaded' })
    await this.waitForPageLoad()
  }

  async takeScreenshot(name: string): Promise<Buffer> {
    return this.page.screenshot({ path: `screenshots/${name}.png`, fullPage: true })
  }

  abstract goto(): Promise<void>
}
