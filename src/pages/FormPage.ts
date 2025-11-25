/**
 * Form Page Object
 * Handles form demo page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'
import { logger } from '../utils/Logger'

export class FormPage extends BasePage {
  // Form elements - Text inputs
  private readonly usernameInput: Locator
  private readonly emailInput: Locator
  private readonly bioTextarea: Locator

  // Form elements - Radio buttons (Shadcn)
  private readonly genderMaleRadio: Locator
  private readonly genderFemaleRadio: Locator
  private readonly genderOtherRadio: Locator

  // Form elements - Select dropdown
  private readonly roleSelect: Locator

  // Form elements - Checkboxes (Shadcn)
  private readonly newsletterCheckbox: Locator
  private readonly notificationsSwitch: Locator

  // Form elements - Native HTML inputs
  private readonly contactMethodEmailRadio: Locator
  private readonly contactMethodPhoneRadio: Locator
  private readonly contactMethodSmsRadio: Locator
  private readonly termsCheckbox: Locator
  private readonly profilePictureInput: Locator
  private readonly nativeDobInput: Locator

  // Form elements - Lib date picker
  private readonly libDobInput: Locator
  private readonly libDobButton: Locator

  // Form buttons
  private readonly submitButton: Locator

  // Success page elements
  private readonly successHeading: Locator
  private readonly submittedDataTable: Locator
  private readonly backToFormButton: Locator

  constructor(page: Page) {
    super(page)

    // Initialize text input locators
    this.usernameInput = this.page.getByPlaceholder('Enter your username')
    this.emailInput = this.page.getByPlaceholder('Enter your email')
    this.bioTextarea = this.page.getByPlaceholder('Tell us about yourself')

    // Initialize gender radio buttons (Shadcn) - use button with value attribute
    this.genderMaleRadio = this.page.locator('button[role="radio"][value="male"]')
    this.genderFemaleRadio = this.page.locator('button[role="radio"][value="female"]')
    this.genderOtherRadio = this.page.locator('button[role="radio"][value="other"]')

    // Initialize role select
    this.roleSelect = this.page.getByRole('combobox')

    // Initialize checkboxes (Shadcn)
    this.newsletterCheckbox = this.page
      .locator('div')
      .filter({ hasText: /^Subscribe to newsletterReceive updates about new features$/ })
      .getByRole('checkbox')
    this.notificationsSwitch = this.page
      .locator('div')
      .filter({ hasText: /^NotificationsReceive notifications about your account$/ })
      .getByRole('switch')

    // Initialize native contact method radio buttons (need to filter by parent text to avoid gender radios)
    this.contactMethodEmailRadio = this.page
      .locator('label')
      .filter({ hasText: /^Email$/ })
      .locator('input[type="radio"]')
    this.contactMethodPhoneRadio = this.page
      .locator('label')
      .filter({ hasText: /^Phone$/ })
      .locator('input[type="radio"]')
    this.contactMethodSmsRadio = this.page
      .locator('label')
      .filter({ hasText: /^SMS$/ })
      .locator('input[type="radio"]')

    // Initialize native terms checkbox (use parent text to identify)
    this.termsCheckbox = this.page
      .locator('div')
      .filter({ hasText: /^I accept the terms and conditions/ })
      .locator('input[type="checkbox"]')
      .first()

    // Initialize file input
    this.profilePictureInput = this.page.locator('input[type="file"]')

    // Initialize date inputs
    // Native DOB input - first input[type="date"] on the page
    this.nativeDobInput = this.page.locator('input[type="date"]').first()
    // Lib DOB manual input - second input[type="date"] on the page
    this.libDobInput = this.page.locator('input[type="date"]').nth(1)
    // Find Lib date picker button by finding the container with the label, then the button
    this.libDobButton = this.page
      .locator('div')
      .filter({ hasText: 'Date of Birth (Lib)' })
      .getByRole('button')
      .first()

    // Initialize form button
    this.submitButton = this.page.getByRole('button', { name: 'Submit' })

    // Initialize success page elements
    this.successHeading = this.page.getByRole('heading', {
      name: 'Form Submitted Successfully!',
    })
    this.submittedDataTable = this.page.locator('table')
    this.backToFormButton = this.page.getByRole('button', { name: 'Back to Form' })
  }

  /**
   * Navigate to form demo page
   * Step1: goto()
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.FORM_DEMO)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for form page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.waitForVisible(this.usernameInput)
    await this.waitForVisible(this.emailInput)
    await this.waitForVisible(this.submitButton)
  }

  /**
   * Fill text inputs
   */
  async fillTextInputs(params: { username?: string; email?: string; bio?: string }): Promise<void> {
    const { username = '', email = '', bio = '' } = params
    if (username) await this.elementActions.fill(this.usernameInput, username)
    if (email) await this.elementActions.fill(this.emailInput, email)
    if (bio) await this.elementActions.fill(this.bioTextarea, bio)
  }

  /**
   * Select gender
   */
  async selectGender(gender: 'male' | 'female' | 'other'): Promise<void> {
    logger.step(`Clicking gender radio: ${gender}`)
    const genderMap = {
      male: this.genderMaleRadio,
      female: this.genderFemaleRadio,
      other: this.genderOtherRadio,
    }
    await this.elementActions.click(genderMap[gender])
    logger.step(`Gender ${gender} selected`)
  }

  /**
   * Select role from dropdown
   */
  async selectRole(role: 'admin' | 'user' | 'guest'): Promise<void> {
    logger.step('Opening role dropdown')
    await this.elementActions.click(this.roleSelect)
    await this.page.waitForTimeout(300)

    // Select from listbox
    const roleMap = {
      admin: 'Admin',
      user: 'User',
      guest: 'Guest',
    }
    logger.step(`Selecting role: ${roleMap[role]}`)
    await this.page.locator('[role="listbox"]').locator(`text=${roleMap[role]}`).first().click()
    logger.step(`Role ${role} selected`)
  }

  /**
   * Toggle newsletter checkbox
   */
  async toggleNewsletter(checked: boolean): Promise<void> {
    const isChecked = await this.newsletterCheckbox.isChecked()
    if (isChecked !== checked) {
      await this.elementActions.click(this.newsletterCheckbox)
    }
  }

  /**
   * Toggle notifications switch
   */
  async toggleNotifications(enabled: boolean): Promise<void> {
    const isEnabled = await this.notificationsSwitch.isChecked()
    if (isEnabled !== enabled) {
      await this.elementActions.click(this.notificationsSwitch)
    }
  }

  /**
   * Select contact method (native radio)
   */
  async selectContactMethod(method: 'email' | 'phone' | 'sms'): Promise<void> {
    logger.step(`Selecting contact method: ${method}`)
    const methodMap = {
      email: this.contactMethodEmailRadio,
      phone: this.contactMethodPhoneRadio,
      sms: this.contactMethodSmsRadio,
    }
    await this.elementActions.click(methodMap[method])
    logger.step(`Contact method ${method} selected`)
  }

  /**
   * Accept terms and conditions
   */
  async acceptTerms(accept: boolean): Promise<void> {
    logger.step(`${accept ? 'Accepting' : 'Declining'} terms and conditions`)
    const isChecked = await this.termsCheckbox.isChecked()
    if (isChecked !== accept) {
      await this.termsCheckbox.click()
      logger.step(`Terms checkbox ${accept ? 'checked' : 'unchecked'}`)
    } else {
      logger.step(`Terms already ${accept ? 'checked' : 'unchecked'}, skipping`)
    }
  }

  /**
   * Upload profile picture
   */
  async uploadProfilePicture(filePath: string): Promise<void> {
    logger.step(`Uploading profile picture: ${filePath}`)
    await this.profilePictureInput.setInputFiles(filePath)
    logger.step('Profile picture uploaded')
  }

  /**
   * Set native date of birth
   */
  async setNativeDob(date: string): Promise<void> {
    logger.step(`Setting native date of birth: ${date}`)
    await this.elementActions.fill(this.nativeDobInput, date)
    logger.step('Native DOB set')
  }

  /**
   * Set lib date of birth using manual input
   * Much simpler and more reliable than calendar interaction
   */
  async setLibDob(date: Date): Promise<void> {
    logger.step(`Setting lib date of birth: ${date.toDateString()}`)

    // Format date as YYYY-MM-DD for input[type="date"]
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const dateString = `${year}-${month}-${day}`

    logger.step(`Filling lib DOB input with: ${dateString}`)
    await this.elementActions.fill(this.libDobInput, dateString)
    logger.step('Lib DOB set successfully')
  }

  /**
   * Fill complete form
   * Step2: fillForm()
   */
  async fillForm(params: {
    username?: string
    email?: string
    bio?: string
    gender?: 'male' | 'female' | 'other'
    role?: 'admin' | 'user' | 'guest'
    newsletter?: boolean
    notifications?: boolean
    contactMethod?: 'email' | 'phone' | 'sms'
    termsAccepted?: boolean
    profilePicture?: string
    nativeDob?: string
    libDob?: Date
  }): Promise<void> {
    const {
      username,
      email,
      bio,
      gender,
      role,
      newsletter = false,
      notifications = false,
      contactMethod,
      termsAccepted = false,
      profilePicture,
      nativeDob,
      libDob,
    } = params

    // Fill text inputs one by one with logging
    if (username) {
      logger.step(`Fill username: ${username}`)
      await this.elementActions.fill(this.usernameInput, username)
    }

    if (email) {
      logger.step(`Fill email: ${email}`)
      await this.elementActions.fill(this.emailInput, email)
    }

    if (bio) {
      logger.step(`Fill bio: ${bio.substring(0, 50)}...`)
      await this.elementActions.fill(this.bioTextarea, bio)
    }

    // Select gender
    if (gender) {
      logger.step(`Select gender: ${gender}`)
      await this.selectGender(gender)
    }

    // Select role
    if (role) {
      logger.step(`Select role: ${role}`)
      await this.selectRole(role)
    }

    // Toggle newsletter
    logger.step(`Toggle newsletter: ${newsletter}`)
    await this.toggleNewsletter(newsletter)

    // Toggle notifications
    logger.step(`Toggle notifications: ${notifications}`)
    await this.toggleNotifications(notifications)

    // Select contact method
    if (contactMethod) {
      logger.step(`Select contact method: ${contactMethod}`)
      await this.selectContactMethod(contactMethod)
    }

    // Accept terms
    if (termsAccepted !== undefined) {
      logger.step(`Accept terms: ${termsAccepted}`)
      await this.acceptTerms(termsAccepted)
    }

    // Upload profile picture
    if (profilePicture) {
      logger.step(`Upload profile picture: ${profilePicture}`)
      await this.uploadProfilePicture(profilePicture)
    }

    // Set native date of birth
    if (nativeDob) {
      logger.step(`Set native DOB: ${nativeDob}`)
      await this.setNativeDob(nativeDob)
    }

    // Set lib date of birth
    if (libDob) {
      logger.step(`Set lib DOB: ${libDob.toDateString()}`)
      await this.setLibDob(libDob)
    }

    logger.step('Form filling completed')
  }

  /**
   * Click submit button
   */
  async clickSubmitButton(): Promise<void> {
    await this.elementActions.click(this.submitButton)
  }

  /**
   * Submit form and wait for response
   * Step3: submitForm()
   */
  async submitForm(): Promise<void> {
    await this.clickSubmitButton()
    await this.page.waitForTimeout(1000) // Wait for form submission processing
  }

  /**
   * Check if form submitted successfully
   */
  async isSuccessfullySubmitted(): Promise<boolean> {
    try {
      await this.waitForVisible(this.successHeading)
      return await this.elementActions.isVisible(this.submittedDataTable)
    } catch {
      return false
    }
  }

  /**
   * Get submitted data from success page
   */
  async getSubmittedData(field: string): Promise<string | null> {
    try {
      const row = this.page.locator('tr', { has: this.page.locator(`td:has-text("${field}")`) })
      const valueCell = row.locator('td').nth(1)
      return await valueCell.textContent()
    } catch {
      return null
    }
  }

  /**
   * Verify submitted data on success page
   */
  async verifySubmittedData(expectedData: Record<string, string>): Promise<boolean> {
    try {
      for (const [field, expectedValue] of Object.entries(expectedData)) {
        const actualValue = await this.getSubmittedData(field)
        if (actualValue?.trim() !== expectedValue.trim()) {
          logger.error(`Field "${field}": expected "${expectedValue}", got "${actualValue}"`)
          return false
        }
      }
      return true
    } catch (error) {
      logger.error(`Error verifying submitted data: ${error}`)
      return false
    }
  }

  /**
   * Click back to form button
   */
  async clickBackToForm(): Promise<void> {
    await this.elementActions.click(this.backToFormButton)
    await this.waitForPageToLoad()
  }

  /**
   * Clear form
   */
  async clearForm(): Promise<void> {
    await this.elementActions.clear(this.usernameInput)
    await this.elementActions.clear(this.emailInput)
    await this.elementActions.clear(this.bioTextarea)
  }

  async scrollToSubmitButton(): Promise<void> {
    await this.scrollIntoView(this.submitButton)
  }
}
