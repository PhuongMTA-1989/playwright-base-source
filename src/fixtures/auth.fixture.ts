/**
 * Authentication Fixtures
 * Provides authentication-specific fixtures
 */

import { test as base, Page } from '@playwright/test'
import { AuthService } from '../services/AuthService'
import { DataGeneratorService } from '../services/DataGeneratorService'
import { UserCredentials, AuthState } from '../types'
import { AUTH_PATHS } from '../config/constants'
import * as fs from 'fs'
import * as path from 'path'

interface AuthFixtures {
  authService: AuthService
  authenticatedUser: { credentials: UserCredentials; authState: AuthState }
  authStoragePath: string
}

/**
 * Auth-specific test fixtures
 */
export const authTest = base.extend<AuthFixtures>({
  /**
   * Auth Service fixture
   */
  authService: async ({ page }, use) => {
    const authService = new AuthService(page)
    await use(authService)
  },

  /**
   * Authenticated User fixture - creates and logs in a user
   */
  authenticatedUser: async ({ page }, use) => {
    const credentials = DataGeneratorService.generateUserCredentials()
    const authService = new AuthService(page)

    // Signup and login
    const authState = await authService.signup({
      email: credentials.email,
      password: credentials.password,
    })

    await use({ credentials, authState })

    // Cleanup
    try {
      await authService.logout()
    } catch {
      // Ignore cleanup errors
    }
  },

  /**
   * Auth Storage Path fixture - provides path for storing auth state
   */
  authStoragePath: async ({ page }, use) => {
    // Ensure directory exists
    if (!fs.existsSync(AUTH_PATHS.DIR)) {
      fs.mkdirSync(AUTH_PATHS.DIR, { recursive: true })
    }

    const storagePath = path.join(AUTH_PATHS.DIR, `auth-${Date.now()}.json`)

    await use(storagePath)

    // Cleanup: remove storage file after test
    try {
      if (fs.existsSync(storagePath)) {
        fs.unlinkSync(storagePath)
      }
    } catch {
      // Ignore cleanup errors
    }
  },
})

/**
 * Helper to setup authenticated session with storage state
 */
export async function setupAuthenticatedSession(
  page: Page,
  storagePath?: string,
): Promise<UserCredentials> {
  const credentials = DataGeneratorService.generateUserCredentials()
  const authService = new AuthService(page)

  // Signup
  await authService.signup({
    email: credentials.email,
    password: credentials.password,
  })

  // Save auth state if path provided
  if (storagePath) {
    await authService.saveAuthState(storagePath)
  }

  return credentials
}

/**
 * Helper to load authenticated session from storage state
 */
export async function loadAuthenticatedSession(page: Page, storagePath: string): Promise<void> {
  const authService = new AuthService(page)
  await authService.loginWithStorageState(storagePath)
}

export { expect } from '@playwright/test'
