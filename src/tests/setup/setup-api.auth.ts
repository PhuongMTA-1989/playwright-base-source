/**
 * API Authentication Setup
 * Creates and caches authentication token for API tests
 * Run this setup before API tests that require authentication
 *
 * IMPORTANT: Token Management
 * ============================
 * The authentication token saved to .auth/api-token.json is shared across all API tests.
 * This improves performance by avoiding repeated login requests.
 *
 * Guidelines:
 * -----------
 * 1. Token is automatically validated before reuse
 * 2. Token is refreshed if invalid or expired
 * 3. Set FORCE_REAUTH=true to force fresh token generation
 * 4. Token includes metadata (expiresAt, createdAt) for validation
 *
 * Performance Benefits:
 * --------------------
 * - 🚀 Faster test execution (no repeated logins)
 * - 💰 Reduced API calls
 * - ⚡ Better CI/CD performance
 * - 🔄 Automatic token refresh when needed
 */

import { test as setup } from '@playwright/test'
import * as fs from 'fs'
import { ApiAuthService } from '@/services/ApiAuthService'
import { env } from '@/config/environment.config'
import { logger } from '@/utils/Logger'
import { AUTH_PATHS } from '@/config/constants'

interface ApiTokenData {
  token: string
  createdAt: number
  expiresAt?: number
  email: string
}

/**
 * Check if API token file exists and is valid
 */
function isTokenFileValid(): boolean {
  try {
    if (!fs.existsSync(AUTH_PATHS.API_TOKEN)) {
      return false
    }

    const stats = fs.statSync(AUTH_PATHS.API_TOKEN)

    // Check if file is not empty
    if (stats.size === 0) {
      logger.warn('API token file exists but is empty')
      return false
    }

    // Validate JSON structure
    const tokenData: ApiTokenData = JSON.parse(fs.readFileSync(AUTH_PATHS.API_TOKEN, 'utf-8'))

    // Check if it has required properties
    if (!tokenData.token || !tokenData.createdAt) {
      logger.warn('API token file exists but missing required data')
      return false
    }

    // Check if token is expired (if expiresAt is provided)
    if (tokenData.expiresAt && Date.now() >= tokenData.expiresAt) {
      logger.warn('API token has expired')
      return false
    }

    // Check if token is too old (optional: refresh after 24 hours)
    const maxAge = 24 * 60 * 60 * 1000 // 24 hours
    if (Date.now() - tokenData.createdAt > maxAge) {
      logger.warn('API token is too old, will refresh')
      return false
    }

    return true
  } catch (error) {
    logger.warn(`API token file validation failed: ${error}`)
    return false
  }
}

/**
 * Validate token by making a test API request
 */
async function validateToken(token: string): Promise<boolean> {
  try {
    const context = await ApiAuthService.createContextWithToken(token)

    try {
      // Make a lightweight test request to validate token
      // Using a simple endpoint that requires authentication
      const response = await context.get(`${env.apiUrl}/api/v1/me`, {})

      const isValid = response.ok()
      if (!isValid && response.status() === 401) {
        logger.warn('Token validation failed: Unauthorized (401)')
        return false
      }

      return isValid
    } finally {
      await context.dispose()
    }
  } catch (error) {
    logger.warn(`Token validation error: ${error}`)
    return false
  }
}

/**
 * Load existing token from file
 */
function loadToken(): ApiTokenData | null {
  try {
    if (!fs.existsSync(AUTH_PATHS.API_TOKEN)) {
      return null
    }

    const tokenData: ApiTokenData = JSON.parse(fs.readFileSync(AUTH_PATHS.API_TOKEN, 'utf-8'))

    return tokenData
  } catch (error) {
    logger.warn(`Failed to load token: ${error}`)
    return null
  }
}

/**
 * Save token to file
 */
function saveToken(token: string, email: string): void {
  try {
    // Ensure .auth directory exists
    if (!fs.existsSync(AUTH_PATHS.DIR)) {
      fs.mkdirSync(AUTH_PATHS.DIR, { recursive: true })
      logger.info(`Created .auth directory at: ${AUTH_PATHS.DIR}`)
    }

    const tokenData: ApiTokenData = {
      token,
      createdAt: Date.now(),
      email,
      // Optional: Set expiration if your API provides token expiration
      // expiresAt: Date.now() + (24 * 60 * 60 * 1000), // 24 hours
    }

    fs.writeFileSync(AUTH_PATHS.API_TOKEN, JSON.stringify(tokenData, null, 2))
    logger.info(`✓ API token saved to: ${AUTH_PATHS.API_TOKEN}`)
  } catch (error) {
    logger.error(`Failed to save token: ${error}`)
    throw error
  }
}

setup('authenticate-api', async () => {
  logger.info('=== Starting API Authentication Setup ===')

  // Check if authentication token already exists and is valid
  const forceReauth = process.env.FORCE_REAUTH === 'true'

  if (!forceReauth && isTokenFileValid()) {
    logger.info('✅ API token file already exists and is valid')
    logger.info(`Using existing token from: ${AUTH_PATHS.API_TOKEN}`)

    // Validate token by making a test request
    const tokenData = loadToken()
    if (tokenData) {
      logger.step('Validating existing token')
      const isValid = await validateToken(tokenData.token)

      if (isValid) {
        logger.info('✓ Existing token is valid, skipping login')
        logger.info('💡 To force re-authentication, set FORCE_REAUTH=true')
        return
      } else {
        logger.warn('⚠️  Existing token is invalid, will generate new token')
      }
    }
  }

  if (forceReauth) {
    logger.info('🔄 Force re-authentication enabled')
  } else {
    logger.info('⚠️  API token not found or invalid, proceeding with login')
  }

  try {
    // Step 1: Login via API
    logger.step('Step 1: Login via API to obtain token')
    const token = await ApiAuthService.login({
      email: env.testUser.email,
      password: env.testUser.password,
    })

    if (!token) {
      throw new Error('Failed to obtain authentication token')
    }

    logger.info('✓ Successfully obtained authentication token')

    // Step 2: Validate token
    logger.step('Step 2: Validate token with test request')
    const isValid = await validateToken(token)

    if (!isValid) {
      throw new Error('Token validation failed')
    }

    logger.info('✓ Token validated successfully')

    // Step 3: Save token to file
    logger.step('Step 3: Save token to file for reuse')
    saveToken(token, env.testUser.email)

    logger.info('=== API Authentication Setup Completed Successfully ===')
    logger.info(`✅ Token saved to: ${AUTH_PATHS.API_TOKEN}`)
    logger.info('💡 This token will be reused in all API tests for better performance')
  } catch (error) {
    logger.error(`❌ API authentication setup failed: ${error}`)
    throw error
  }
})
