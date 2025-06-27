import { After, Before, Given, Then, When } from '@cucumber/cucumber'
import { Browser, Page, chromium, expect } from '@playwright/test'
import { LoginPage } from '../pages/loginPage'

let browser: Browser
let page: Page
let loginPage: LoginPage

// Hooks for setup and teardown
Before({ tags: '@login' }, async function () {
  try {
    browser = await chromium.launch({
      headless: process.env.HEADLESS !== 'false', // Default to headless unless explicitly set to false
      slowMo: process.env.HEADLESS !== 'false' ? 0 : 100, // No slowMo in headless mode
      args: ['--no-sandbox', '--disable-setuid-sandbox'], // Better compatibility
    })
    page = await browser.newPage()

    // Set default timeout for all actions
    page.setDefaultTimeout(30000)

    loginPage = new LoginPage(page)
  } catch (error) {
    console.error('Failed to setup browser:', error)
    throw error
  }
})

After({ tags: '@login' }, async function (scenario) {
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

// Given steps (setup/preconditions)
Given('I am on the login page', async function () {
  await loginPage.navigateToPage()
  await loginPage.waitForLoginFormToLoad()
})

// When steps (actions)
When(
  'I enter username {string} and password {string}',
  async function (username: string, password: string) {
    // Handle <empty> values from feature file
    const actualUsername = username === '<empty>' ? '' : username
    const actualPassword = password === '<empty>' ? '' : password

    await loginPage.enterCredentials(actualUsername, actualPassword)
  },
)

When('I click the login button', async function () {
  await loginPage.clickLoginButton()
})

// Then steps (assertions/verifications)
Then('I should be successfully logged in', { timeout: 60000 }, async function () {
  // Wait a moment for navigation to complete
  await page.waitForTimeout(2000)

  // Debug: Log the current URL
  const currentUrl = page.url()
  console.log('Current URL after login:', currentUrl)

  // Verify successful login by checking URL using baseUrl
  const expectedUrl = loginPage.getBaseUrl()
  await expect(page).toHaveURL(expectedUrl, { timeout: 15000 })
})

Then('I should see the dashboard', async function () {
  // Wait for dashboard elements to be visible with timeout
  const dashboardLocator = page.getByRole('heading', { name: 'Dummy Features' })
  await expect(dashboardLocator).toBeVisible({ timeout: 15000 })
})

Then('I should see an error message', async function () {
  // Check for generic error message with better locator strategy
  const errorLocator = page.locator('text=The provided credentials are incorrect.')

  await expect(errorLocator).toBeVisible({ timeout: 10000 })
})

Then('I should see validation error messages', async function () {
  // Check for validation-specific error messages
  const emailError = page.locator('text=Invalid email')
  const passwordError = page.locator('text=String must contain at least 1 character(s)')
  const requiredFieldError = page.locator('text=This field is required')
  const emailRequiredError = page.locator('text=Email is required')
  const passwordRequiredError = page.locator('text=Password is required')

  // At least one validation error should be visible
  const anyError = emailError
    .or(passwordError)
    .or(requiredFieldError)
    .or(emailRequiredError)
    .or(passwordRequiredError)
    .or(page.locator('.field-error'))
    .or(page.locator('[role="alert"]'))
    .first()

  await expect(anyError).toBeVisible({ timeout: 10000 })
})

Then('I should remain on the login page', async function () {
  // Verify we're still on the login page
  await expect(page).toHaveURL(/.*\/login/, { timeout: 5000 })

  // Additional check to ensure login form is still visible
  const loginForm = page
    .locator('form')
    .or(page.locator('[data-testid="login-form"]'))
    .or(page.locator('input[type="email"]'))
    .first()
  await expect(loginForm).toBeVisible({ timeout: 5000 })
})
