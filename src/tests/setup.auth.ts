/**
 * Authentication Setup
 * Creates authenticated session and saves it for reuse in tests
 * Run this setup before tests that require authentication
 */

import { test as setup, expect } from '@playwright/test'
import * as fs from 'fs'
import { LoginPage } from '../pages/LoginPage'
import { AuthService } from '../services/AuthService'
import { baseAccount } from '../data/auth'
import { logger } from '../utils/Logger'
import { AUTH_PATHS } from '../config/constants'

// Ensure .auth directory exists
if (!fs.existsSync(AUTH_PATHS.DIR)) {
  fs.mkdirSync(AUTH_PATHS.DIR, { recursive: true })
  logger.info(`Created .auth directory at: ${AUTH_PATHS.DIR}`)
}

setup('authenticate', async ({ page }) => {
  logger.info('Starting authentication setup')

  // Initialize page objects and services
  const loginPage = new LoginPage(page)
  const authService = new AuthService(page)

  try {
    // Step 1: Navigate to login page
    logger.step('1. Navigate to login page')
    await loginPage.goto()

    // Step 2: Perform login with base account credentials
    logger.step('2. Perform login with base account')
    await authService.login({
      email: baseAccount.email,
      password: baseAccount.password,
    })

    // Step 3: Verify authentication was successful
    logger.step('3. Verify authentication success')
    const isAuthenticated = await authService.verifyAuthentication()
    expect(isAuthenticated).toBeTruthy()

    // Step 4: Wait for user dropdown to be visible (confirms login completed)
    logger.step('4. Wait for user dropdown to be visible')
    const userDropdownButton = page.getByTestId('user-dropdown-button')
    await expect(userDropdownButton).toBeVisible({ timeout: 10000 })

    // Step 5: Save authentication state to file for reuse
    logger.info('Save authentication state to file')
    await page.context().storageState({ path: AUTH_PATHS.USER })

    logger.info(`Authentication setup completed. Auth state saved to: ${AUTH_PATHS.USER}`)
  } catch (error) {
    logger.error(`Authentication setup failed: ${error}`)
    throw error
  }
})
