import { expect, Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'

export class ExamplePage extends BasePage {
  readonly heading: Locator

  constructor(page: Page) {
    super(page)
    this.heading = page.getByRole('heading', { level: 1 })
  }

  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.HOME)
  }

  async expectHeadingVisible(): Promise<void> {
    await expect(this.heading).toBeVisible()
  }
}
