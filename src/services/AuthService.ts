/**
 * Authentication Service
 * Handles all authentication-related business logic
 * Following Single Responsibility Principle
 */

import { Page } from '@playwright/test'
import { LoginCredentials, SignupData, UserCredentials, AuthState } from '../types'
import { LoginPage } from '../pages/LoginPage'
import { SignupPage } from '../pages/SignupPage'

export class AuthService {
  private loginPage: LoginPage
  private signupPage: SignupPage
  private authState: AuthState

  constructor(private readonly page: Page) {
    this.loginPage = new LoginPage(page)
    this.signupPage = new SignupPage(page)
    this.authState = { isAuthenticated: false }
  }

  /**
   * Perform login with credentials
   * @param credentials - Login credentials
   * @returns Authentication state
   */
  async login(credentials: LoginCredentials): Promise<AuthState> {
    try {
      await this.loginPage.navigateToPage()
      await this.loginPage.fillLoginForm(credentials.email, credentials.password)
      await this.loginPage.submitLogin()
      await this.loginPage.waitForLoginSuccess()

      this.authState = {
        isAuthenticated: true,
        user: {
          email: credentials.email,
          username: credentials.email,
        },
      }

      return this.authState
    } catch (error) {
      this.authState = { isAuthenticated: false }
      throw new Error(`Login failed: ${error}`)
    }
  }

  /**
   * Perform signup with user data
   * @param signupData - Signup data
   * @returns Authentication state
   */
  async signup(signupData: SignupData): Promise<AuthState> {
    try {
      await this.signupPage.navigateToPage()
      await this.signupPage.fillSignupForm(
        signupData.email,
        signupData.password,
        signupData.confirmPassword || signupData.password,
      )
      await this.signupPage.submitSignup()
      await this.signupPage.waitForSignupSuccess()

      this.authState = {
        isAuthenticated: true,
        user: {
          email: signupData.email,
          username: signupData.email,
        },
      }

      return this.authState
    } catch (error) {
      this.authState = { isAuthenticated: false }
      throw new Error(`Signup failed: ${error}`)
    }
  }

  /**
   * Perform logout
   */
  async logout(): Promise<void> {
    try {
      // Logout logic varies by application
      // This is a generic implementation
      await this.page.getByRole('button', { name: /logout|sign out/i }).click()
      this.authState = { isAuthenticated: false }
    } catch (error) {
      throw new Error(`Logout failed: ${error}`)
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.authState.isAuthenticated
  }

  /**
   * Get current authentication state
   */
  getAuthState(): AuthState {
    return this.authState
  }

  /**
   * Quick login - direct navigation without UI steps
   * Useful for test setup
   */
  async quickLogin(credentials: LoginCredentials): Promise<void> {
    await this.page.goto(`${this.loginPage['baseUrl']}/login`)
    await this.loginPage.fillLoginForm(credentials.email, credentials.password)
    await this.loginPage.submitLogin()
    await this.loginPage.waitForLoginSuccess()

    this.authState = {
      isAuthenticated: true,
      user: {
        email: credentials.email,
        username: credentials.email,
      },
    }
  }

  /**
   * Login using stored authentication state
   * @param storagePath - Path to storage state file
   */
  async loginWithStorageState(storagePath: string): Promise<void> {
    try {
      await this.page.context().storageState({ path: storagePath })
      this.authState = { isAuthenticated: true }
    } catch (error) {
      throw new Error(`Failed to load storage state: ${error}`)
    }
  }

  /**
   * Save authentication state to file
   * @param storagePath - Path to save storage state
   */
  async saveAuthState(storagePath: string): Promise<void> {
    try {
      await this.page.context().storageState({ path: storagePath })
    } catch (error) {
      throw new Error(`Failed to save storage state: ${error}`)
    }
  }

  /**
   * Verify user is logged in by checking for profile elements
   */
  async verifyAuthentication(): Promise<boolean> {
    try {
      const profileElements = [
        this.page.locator('text=Profile'),
        this.page.locator('text=Welcome'),
        this.page.locator('[data-testid="profile-section"]'),
        this.page.getByRole('button', { name: /logout/i }),
      ]

      for (const element of profileElements) {
        if (await element.isVisible({ timeout: 5000 })) {
          this.authState.isAuthenticated = true
          return true
        }
      }

      this.authState.isAuthenticated = false
      return false
    } catch {
      this.authState.isAuthenticated = false
      return false
    }
  }

  /**
   * Complete signup and login flow
   * @param credentials - User credentials
   */
  async signupAndLogin(credentials: UserCredentials): Promise<AuthState> {
    // Signup
    await this.signup({
      email: credentials.email,
      password: credentials.password,
    })

    // Verify signup success
    const isAuthenticated = await this.verifyAuthentication()

    if (!isAuthenticated) {
      throw new Error('Signup verification failed')
    }

    return this.authState
  }
}
