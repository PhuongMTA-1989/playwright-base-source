import { DataHelper, TestData } from '@/utils/data-helper'
import { After, Before } from '@cucumber/cucumber'
import { Browser, Page, chromium, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import { FileHelper } from '../../../utils/file-helper'
import { sleep, waitForButtonSubmission } from '../../../utils/helpers'

let browser: Browser
let page: Page
let testData: TestData
let userData: any

export const authFile = path.join(__dirname, '../playwright/.auth/user.json')

export const ensureAuthFileExists = async () => {
  FileHelper.ensureDirectoryExists(path.dirname(authFile))
  if (!fs.existsSync(authFile)) {
    fs.writeFileSync(authFile, '{}')
  }
}

export const cleanAuthStorage = async () => {
  console.log('cleanAuthStorage')
  FileHelper.ensureDirectoryExists(path.dirname(authFile))
  fs.writeFileSync(authFile, '{}')
}

// Hooks for setup and teardown
Before({ tags: '@order-flow' }, async function () {
  try {
    await ensureAuthFileExists()
    browser = await chromium.launch({
      headless: process.env.HEADLESS !== 'false',
      slowMo: process.env.HEADLESS !== 'false' ? 0 : 100,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    })
    const context = await browser.newContext({
      storageState: authFile,
      recordVideo: {
        dir: 'test-results/videos',
      },
    })
    page = await context.newPage()
    // page = await browser.newPage()

    // Set default timeout for all actions
    page.setDefaultTimeout(30000)

    // Initialize test data
    testData = DataHelper.createTestData()
    userData = testData.userCredentials

    // Save user credentials at the start of the test
    const credentialsPath = DataHelper.saveUserCredentials('main-flow-order', userData)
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
      'main-flow-order',
      testData,
      scenario.result?.status === 'PASSED' ? 'passed' : 'failed',
    )
    console.log(`Test result saved to: ${resultPath}`)

    // Stop tracing and save trace file
    await page.context().tracing.stop({
      path: `test-results/trace-${scenario.pickle.name}-${Date.now()}.zip`,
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

export const ensureLoggedOut = async (targetPage: Page) => {
  const startPage = targetPage.url()
  if (startPage.includes('ecommerce')) {
    await expect(page.getByTestId('featured-products-title')).toBeVisible()
  } else {
    // for home
    await expect(page.getByTestId('dummy-features-title')).toBeVisible()
  }
  const isLogged = await targetPage.getByTestId('user-dropdown-button').isVisible()
  console.log('isLogged', isLogged)
  if (isLogged) {
    await targetPage.getByTestId('user-dropdown-button').click()
    await targetPage.getByRole('menuitem', { name: 'Logout' }).click()
    await targetPage.getByRole('menuitem', { name: 'Logout' }).waitFor({ state: 'hidden' })
    await targetPage.getByTestId('user-dropdown-button').waitFor({ state: 'hidden' })
    const testData = getTestData()
    await targetPage.goto(testData.baseUrl)
    await expect(targetPage).toHaveURL(testData.baseUrl)
  }
}

export const waitForButtonSubmit = async (targetPage: Page, buttonText: string) => {
  // Handle different button states for form submission buttons
  if (['Sign up', 'Login', 'Place Order'].includes(buttonText)) {
    console.log(`Waiting for ${buttonText} button to complete submission`)
    const buttons = [
      ['Sign up', 'Signing up...'],
      ['Login', 'Logging in...'],
      ['Place Order', 'Placing Order...'],
    ]

    for (const [button, loadingText] of buttons) {
      if (buttonText === button) {
        await waitForButtonSubmission(targetPage, button, loadingText)
      }
    }
  } else if (['Proceed to Checkout', 'Save Address', 'Continue Shopping'].includes(buttonText)) {
    // For buttons that don't change text but still need to wait for completion
    console.log(`Waiting for ${buttonText} button to complete action`)
    await waitForButtonSubmission(targetPage, buttonText, null) // Uses original buttonText as loadingText
  }
  console.log(`Button clicked ${buttonText} - DONE`)
  await sleep(500)
  await targetPage.screenshot({ path: 'screenshots/signup-form.png' })
}

export const navigateToPage = async (targetPage: Page, pageName: string) => {
  const mappingTitle = {
    'My Orders': { path: 'user/orders', label: 'My Orders' },
    'Shopping Cart': { path: 'cart', label: 'Shopping Cart' },
    'Order Confirmed!': { path: 'order-confirmed', label: 'Order Confirmed!' },
  }
  const matchItem = mappingTitle[pageName as keyof typeof mappingTitle]
  console.log('matchItem', matchItem)
  await targetPage.goto(`${testData.baseUrl}${matchItem.path}`)
  await expect(targetPage.getByRole('heading', { name: matchItem.label })).toBeVisible()
}
