import { Page } from '@playwright/test'

// Utility function for debugging
export const debugPending = async (page: Page) => {
  const DEBUG_MODE = process.env.DEBUG_MODE === 'true'
  if (DEBUG_MODE) {
    await page.waitForTimeout(500)
  }
}

export const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Wait for form submission button to complete its loading state
 * @param page - Playwright page object
 * @param buttonText - The original button text (e.g., "Sign up", "Login", "Place Order")
 * @param loadingText - The loading state text (e.g., "Signing up...", "Logging in...", "Placing Order..."). If null, uses buttonText
 */
export const waitForButtonSubmission = async (page: Page, buttonText: string, loadingText?: string | null) => {
  const actualLoadingText = loadingText || buttonText
  
  try {
    // Wait for button to show loading state
    await page.getByRole('button', { name: actualLoadingText }).waitFor({ state: 'visible', timeout: 5000 })
    console.log(`Button is in loading state: ${actualLoadingText}`)
    
    // Wait for either success (button disappears) or error (button returns to original text)
    await Promise.race([
      page.getByRole('button', { name: actualLoadingText }).waitFor({ state: 'hidden', timeout: 10000 }),
      page.getByRole('button', { name: buttonText }).waitFor({ state: 'visible', timeout: 10000 })
    ])
  } catch (error) {
    console.log('Button state change not detected, continuing...')
  }
}