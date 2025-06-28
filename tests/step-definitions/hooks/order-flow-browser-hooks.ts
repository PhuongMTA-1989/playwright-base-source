import { After, Before } from '@cucumber/cucumber'
import { Browser, Page, chromium } from '@playwright/test'
import { DataHelper, TestData } from '@/utils/data-helper'

let browser: Browser
let page: Page
let testData: TestData
let userData: any

// Hooks for setup and teardown
Before({ tags: '@order-flow' }, async function () {
  try { 
    browser = await chromium.launch({
      headless: process.env.HEADLESS !== 'false',
      slowMo: process.env.HEADLESS !== 'false' ? 0 : 100,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })
    page = await browser.newPage() 

    // Set default timeout for all actions
    page.setDefaultTimeout(30000)

    // Initialize test data
    testData = DataHelper.createTestData()
    userData = testData.userCredentials

    // Save user credentials at the start of the test
    const credentialsPath = DataHelper.saveUserCredentials(
      "main-flow-order",
      userData
    )
    console.log(`User credentials saved to: ${credentialsPath}`)

    // Enable video recording
    await page.context().tracing.start({ screenshots: true, snapshots: true })
  } catch (error) {
    console.error('Failed to setup browser:', error)
    throw error
  }
})

After({ tags: '@order-flow' }, async function (scenario) {
  try {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    // Take screenshot on failure for debugging
    if (scenario.result?.status === 'FAILED' && page) {
      await page.screenshot({
        path: `test-results/failed-${scenario.pickle.name}-${timestamp}.png`,
        fullPage: true,
      })
    } else {
      await page.screenshot({
        path: `test-results/success-${scenario.pickle.name}-${timestamp}.png`,
        fullPage: true,
      })
    }

    // Save test result data
    const resultPath = DataHelper.saveTestData(
      "main-flow-order",
      testData,
      scenario.result?.status === 'PASSED' ? 'passed' : 'failed'
    )
    console.log(`Test result saved to: ${resultPath}`)

    // Stop tracing and save trace file
    await page.context().tracing.stop({
      path: `test-results/trace-${scenario.pickle.name}-${Date.now()}.zip`
    })
  } catch (error) {
    console.error('Failed to cleanup:', error)
  } finally {
    if (browser) {
      await browser.close()
    }
  }
})

// Export functions to access shared state
export const getPage = () => page
export const getBrowser = () => browser
export const getTestData = () => testData
export const getUserData = () => userData
export const getQuantityOrdered = () => quantityOrdered
export const getCurrentProductStock = () => currentProductStock

// Shared state variables
let quantityOrdered: number = 1
let currentProductStock: number = 0

export const setQuantityOrdered = (quantity: number) => {
  quantityOrdered = quantity
}

export const setCurrentProductStock = (stock: number) => {
  currentProductStock = stock
} 