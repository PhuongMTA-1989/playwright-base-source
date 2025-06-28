import { expect, Locator, Page } from '@playwright/test'
import { BasePage } from './base/basePage'

export class SignupPage extends BasePage {
  readonly emailInput: Locator
  readonly passwordInput: Locator
  readonly confirmPasswordInput: Locator
  readonly signupButton: Locator
  readonly signInLink: Locator
  readonly signupLink: Locator
  readonly profileSection: Locator
  readonly logoutButton: Locator
  private errorMessage: Locator

  constructor(page: Page) {
    super(page)

    this.emailInput = this.page.getByRole('textbox', { name: 'email' })
    this.passwordInput = this.page.getByRole('textbox', { name: 'password' })
    this.confirmPasswordInput = this.page.getByRole('textbox', { name: 'confirm password' })
    this.signupButton = this.page.getByRole('button', { name: 'Sign up' })
    this.signInLink = this.page.getByRole('link', { name: 'Sign in' })
    this.signupLink = this.page.getByRole('link', { name: 'Sign up' })
    this.profileSection = this.page.locator('[data-testid="profile-section"]').or(this.page.locator('text=Profile'))
    this.logoutButton = this.page.getByRole('button', { name: 'Logout' }).or(this.page.getByRole('link', { name: 'Logout' }))
    this.errorMessage = this.page.locator('[aria-invalid="true"]')
  }

  /**
   * Navigate to signup page
   */
  async navigateToPage(): Promise<void> {
    await this.navigateTo(`${this.baseUrl}/signup`)
    await this.waitForSignupFormToLoad()
  }

  /**
   * Navigate to homepage
   */
  async navigateToHomepage(): Promise<void> {
    await this.navigateTo(this.baseUrl)
  }

  /**
   * Wait for signup form to be fully loaded
   */
  async waitForSignupFormToLoad(): Promise<void> {
    await this.waitForElement(this.emailInput)
    await this.waitForElement(this.passwordInput)
    await this.waitForElement(this.confirmPasswordInput)
    await this.waitForElement(this.signupButton)
  }

  /**
   * Click the Sign in button (usually on homepage)
   */
  async clickSignInButton(): Promise<void> {
    const signInButton = this.page.getByRole('button', { name: 'Sign in' })
    await signInButton.click()
  }

  /**
   * Click the Sign up link (usually on login page)
   */
  async clickSignUpLink(): Promise<void> {
    await this.signupLink.click()
  }

  /**
   * Fill in the signup form with provided credentials
   */
  async fillSignupForm(email: string, password: string, confirmPassword?: string): Promise<void> {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.confirmPasswordInput.fill(confirmPassword || password)
  }

  /**
   * Click the Sign up button
   */
  async clickSignUpButton(): Promise<void> {
    await this.signupButton.click()
  }

  /**
   * Wait for successful signup
   */
  async waitForSignupSuccess(): Promise<void> {
    // Wait for navigation away from signup form
    await this.waitForElementToHide(this.signupButton)
  }

  /**
   * Check if user is successfully signed up by looking for profile elements
   */
  async isSuccessfullySignedUp(): Promise<boolean> {
    try {
      // Wait for either profile section or dashboard elements
      const profileElements = [
        this.page.locator('text=Profile'),
        this.page.locator('text=Welcome'),
        this.page.locator('text=Dummy Features'),
        this.page.locator('[data-testid="profile-section"]'),
        this.page.locator('.profile-section')
      ]
      
      for (const element of profileElements) {
        if (await element.isVisible({ timeout: 5000 })) {
          return true
        }
      }
      return false
    } catch {
      return false
    }
  }

  /**
   * Check if profile information is displayed correctly
   */
  async isProfileInformationDisplayed(): Promise<boolean> {
    try {
      // Look for common profile elements
      const profileElements = [
        this.page.locator('text=Profile'),
        this.page.locator('text=Welcome'),
        this.page.locator('text=Account'),
        this.page.locator('[data-testid="user-info"]'),
        this.page.locator('.user-info')
      ]
      
      for (const element of profileElements) {
        if (await element.isVisible({ timeout: 5000 })) {
          return true
        }
      }
      return false
    } catch {
      return false
    }
  }

  /**
   * Logout from the account
   */
  async logout(): Promise<void> {
    try {
      // Try different logout button selectors
      const logoutSelectors = [
        this.page.getByRole('button', { name: 'Logout' }),
        this.page.getByRole('link', { name: 'Logout' }),
        this.page.locator('text=Logout'),
        this.page.locator('[data-testid="logout-button"]'),
        this.page.locator('.logout-button')
      ]
      
      for (const selector of logoutSelectors) {
        if (await selector.isVisible({ timeout: 2000 })) {
          await selector.click()
          break
        }
      }
    } catch (error) {
      console.log('Logout button not found, user might already be logged out')
    }
  }

  /**
   * Fill in the login form with credentials
   */
  async fillLoginForm(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
  }

  /**
   * Click the Login button
   */
  async clickLoginButton(): Promise<void> {
    const loginButton = this.page.getByRole('button', { name: 'Login' })
    await loginButton.click()
  }

  /**
   * Check if user is successfully logged in
   */
  async isSuccessfullyLoggedIn(): Promise<boolean> {
    try {
      // Wait for navigation to complete
      await this.page.waitForTimeout(2000)
      
      // Check if we're on the main page (not login/signup page)
      const currentUrl = this.page.url()
      if (currentUrl.includes('/login') || currentUrl.includes('/signup')) {
        return false
      }
      
      // Look for dashboard or profile elements
      const dashboardElements = [
        this.page.locator('text=Dummy Features'),
        this.page.locator('text=Profile'),
        this.page.locator('text=Welcome'),
        this.page.locator('[data-testid="dashboard"]')
      ]
      
      for (const element of dashboardElements) {
        if (await element.isVisible({ timeout: 5000 })) {
          return true
        }
      }
      return false
    } catch {
      return false
    }
  }

  /**
   * Get error message text
   */
  async getErrorMessage(): Promise<string> {
    return (await this.errorMessage.textContent()) || ''
  }

  /**
   * Check if error message is visible
   */
  async isErrorMessageVisible(): Promise<boolean> {
    return await this.errorMessage.isVisible()
  }
} 