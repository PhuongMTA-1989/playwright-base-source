/**
 * Authentication Setup
 * Creates authenticated session and saves it for reuse in tests
 * Run this setup before tests that require authentication
 * 
 * IMPORTANT: Token Invalidation
 * ============================
 * The authentication state saved to .auth/user.json contains a token that is
 * shared across all tests. If ANY test performs a logout operation, the API
 * will delete this token, making it invalid for all other tests.
 * 
 * Guidelines:
 * -----------
 * 1. Tests that need to test logout MUST use a fresh browser context:
 *    test.use({ storageState: { cookies: [], origins: [] } })
 * 
 * 2. These tests should perform their own login before logout
 * 
 * 3. Never call logout() in a test that uses the shared auth state
 * 
 * 4. If you need to force re-authentication, set FORCE_REAUTH=true
 */

import { test as setup, expect } from '@playwright/test'
import * as fs from 'fs'
import { LoginPage } from '@/pages/LoginPage'
import { AuthService } from '@/services/AuthService'
import { baseAccount } from '@/data/auth'
import { logger } from '@/utils/Logger'
import { AUTH_PATHS } from '@/config/constants'

// Ensure .auth directory exists
if (!fs.existsSync(AUTH_PATHS.DIR)) {
  fs.mkdirSync(AUTH_PATHS.DIR, { recursive: true })
  logger.info(`Created .auth directory at: ${AUTH_PATHS.DIR}`)
}

/**
 * Check if authentication file exists and is valid
 */
function isAuthFileValid(): boolean {
  try {
    if (!fs.existsSync(AUTH_PATHS.USER)) {
      return false
    }

    const stats = fs.statSync(AUTH_PATHS.USER)

    // Check if file is not empty
    if (stats.size === 0) {
      logger.warn('Auth file exists but is empty')
      return false
    }

    // Validate JSON structure
    const authData = JSON.parse(fs.readFileSync(AUTH_PATHS.USER, 'utf-8'))

    // Check if it has required properties (cookies or origins)
    if (!authData.cookies && !authData.origins) {
      logger.warn('Auth file exists but missing required authentication data')
      return false
    }

    return true
  } catch (error) {
    logger.warn(`Auth file validation failed: ${error}`)
    return false
  }
}

setup('authenticate', async ({ page }) => {
  logger.info('Starting authentication setup')

  // Check if authentication file already exists and is valid
  const forceReauth = process.env.FORCE_REAUTH === 'true'

  if (!forceReauth && isAuthFileValid()) {
    logger.info('✅ Authentication file already exists and is valid')
    logger.info(`Using existing auth state from: ${AUTH_PATHS.USER}`)
    logger.info('💡 To force re-authentication, set FORCE_REAUTH=true')
    return
  }

  if (forceReauth) {
    logger.info('🔄 Force re-authentication enabled')
  } else {
    logger.info('⚠️  Authentication file not found or invalid, proceeding with login')
  }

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

    logger.info(`✅ Authentication setup completed. Auth state saved to: ${AUTH_PATHS.USER}`)
  } catch (error) {
    logger.error(`❌ Authentication setup failed: ${error}`)
    throw error
  }
})
