import { After, Before, setDefaultTimeout } from '@cucumber/cucumber'
import { Browser, Page, chromium } from '@playwright/test'

let page: Page
let browser: Browser

setDefaultTimeout(60000)

Before(async () => {
  try {
    browser = await chromium.launch({
      headless: process.env.HEADLESS !== 'false', // Default to headless unless explicitly set to false
      slowMo: process.env.HEADLESS !== 'false' ? 0 : 100, // No slowMo in headless mode
      args: ['--no-sandbox', '--disable-setuid-sandbox'], // Better compatibility
    })
    page = await browser.newPage()
    // Set default timeout for all actions
    page.setDefaultTimeout(30000)
  } catch (error) {
    console.error('Failed to setup browser:', error)
    throw error
  }
})

After(async (scenario) => {
  try {
    // Take screenshot on failure for debugging
    if (scenario.result?.status === 'FAILED' && page) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      await page.screenshot({
        path: `test-results/failed-${scenario.pickle.name}-${timestamp}.png`,
        fullPage: true,
      })
    }
  } catch (error) {
    console.error('Failed to take screenshot:', error)
  } finally {
    if (browser) {
      await browser.close()
    }
  }
})
export { browser, page }
