/**
 * API Authentication Service
 * Handles authentication for API testing
 */

import { APIRequestContext, request as playwrightRequest } from '@playwright/test'
import { logger } from '@/utils/Logger'
import { env } from '@/config/environment.config'

interface LoginCredentials {
  email: string
  password: string
}

interface AuthResponse {
  token?: string
  access_token?: string
  accessToken?: string
  token_type?: string
  user?: {
    id: string
    email: string
    name: string
  }
}

export class ApiAuthService {
  private apiContext: APIRequestContext | null = null
  private authToken: string | null = null

  /**
   * Create a new API request context with authentication
   */
  async createAuthenticatedContext(credentials: LoginCredentials): Promise<APIRequestContext> {
    logger.info('Creating authenticated API context')

    // Create initial context for login
    const tempContext = await playwrightRequest.newContext({
      baseURL: env.apiUrl,
      extraHTTPHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    })

    try {
      // Perform login
      logger.step('Logging in via API')
      const loginResponse = await tempContext.post(`${env.apiUrl}/auth/login`, {
        data: credentials,
      })

      if (!loginResponse.ok()) {
        throw new Error(
          `Login failed with status ${loginResponse.status()}: ${await loginResponse.text()}`,
        )
      }

      const authData: AuthResponse = await loginResponse.json()
      this.authToken = authData.token || authData.access_token || authData.accessToken || null

      if (!this.authToken) {
        throw new Error('No authentication token received from login')
      }

      logger.info('✓ Successfully authenticated via API')

      // Dispose temporary context
      await tempContext.dispose()

      // Create new authenticated context
      this.apiContext = await playwrightRequest.newContext({
        baseURL: env.apiUrl,
        extraHTTPHeaders: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.authToken}`,
        },
      })

      return this.apiContext
    } catch (error) {
      await tempContext.dispose()
      throw error
    }
  }

  /**
   * Get the authentication token
   */
  getAuthToken(): string | null {
    return this.authToken
  }

  /**
   * Get the current API context
   */
  getApiContext(): APIRequestContext | null {
    return this.apiContext
  }

  /**
   * Dispose the API context
   */
  async dispose(): Promise<void> {
    if (this.apiContext) {
      await this.apiContext.dispose()
      this.apiContext = null
      this.authToken = null
      logger.info('API context disposed')
    }
  }

  /**
   * Login and get auth token
   */
  static async login(credentials: LoginCredentials): Promise<string> {
    logger.step('Logging in to get auth token')

    const context = await playwrightRequest.newContext({
      baseURL: env.apiUrl,
      extraHTTPHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    })

    try {
      const response = await context.post(`${env.apiUrl}/api/v1/auth/login`, {
        data: credentials,
      })

      if (!response.ok()) {
        throw new Error(`Login failed with status ${response.status()}`)
      }

      const authData: AuthResponse = await response.json()
      const token = authData.access_token

      if (!token) {
        throw new Error('No authentication token received')
      }

      logger.info('✓ Successfully obtained auth token')
      return token
    } finally {
      await context.dispose()
    }
  }

  /**
   * Create API context with token
   */
  static async createContextWithToken(token: string): Promise<APIRequestContext> {
    return await playwrightRequest.newContext({
      baseURL: env.apiUrl,
      extraHTTPHeaders: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    })
  }
}
