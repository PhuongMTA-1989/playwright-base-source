/**
 * Checkout Page Object
 * Handles checkout page interactions including address and payment
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'

export class CheckoutPage extends BasePage {
  // Page elements
  private readonly selectAddressButton: Locator
  private readonly fullNameInput: Locator
  private readonly phoneInput: Locator
  private readonly cityInput: Locator
  private readonly stateInput: Locator
  private readonly postalCodeInput: Locator
  private readonly addressLine1Input: Locator
  private readonly setAsDefaultCheckbox: Locator
  private readonly saveAddressButton: Locator
  private readonly cashOnDeliveryOption: Locator
  private readonly placeOrderButton: Locator
  private readonly proceedToCheckoutButton: Locator
  private readonly viewOrdersButton: Locator

  constructor(page: Page) {
    super(page)

    // Initialize locators
    this.selectAddressButton = this.page.getByRole('button', { name: 'Select Address' })
    this.fullNameInput = this.page.getByRole('textbox', { name: 'Full Name' })
    this.phoneInput = this.page.getByRole('textbox', { name: 'Phone' })
    this.cityInput = this.page.getByRole('textbox', { name: 'City' })
    this.stateInput = this.page.getByRole('textbox', { name: 'State' })
    this.postalCodeInput = this.page.getByRole('textbox', { name: 'Postal Code' })
    this.addressLine1Input = this.page.getByRole('textbox', { name: 'Address Line 1' })
    this.setAsDefaultCheckbox = this.page.getByText('Set as default address')
    this.saveAddressButton = this.page.getByRole('button', { name: 'Save Address' })
    this.cashOnDeliveryOption = this.page.getByText('Cash on Delivery')
    this.placeOrderButton = this.page.getByRole('button', { name: 'Place Order' })
    this.proceedToCheckoutButton = this.page.getByRole('button', { name: 'Proceed to Checkout' })
    this.viewOrdersButton = this.page.getByRole('button', { name: 'View Orders' })
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout')
    await this.waitForPageToLoad()
  }

  /**
   * Wait for checkout page to be fully loaded
   */
  async waitForPageToLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded')
    // Wait for either proceed to checkout button or place order button
    await Promise.race([
      this.proceedToCheckoutButton.waitFor({ state: 'visible', timeout: 5000 }),
      this.placeOrderButton.waitFor({ state: 'visible', timeout: 5000 }),
    ]).catch(() => {
      // Continue if neither appears immediately
    })
  }

  /**
   * Click proceed to checkout button (from cart)
   */
  async clickProceedToCheckout(): Promise<void> {
    await this.elementActions.click(this.proceedToCheckoutButton)
    await this.page.waitForTimeout(1000)
  }

  /**
   * Click select address button to open address form
   */
  async clickSelectAddress(): Promise<void> {
    await this.elementActions.click(this.selectAddressButton)
    await this.page.waitForTimeout(500)
  }

  /**
   * Fill delivery address form
   * @param address - Address details
   */
  async fillDeliveryAddress(address: {
    fullName: string
    phone: string
    city: string
    state: string
    postalCode: string
    addressLine1: string
    setAsDefault?: boolean
  }): Promise<void> {
    await this.elementActions.fill(this.fullNameInput, address.fullName)
    await this.elementActions.fill(this.phoneInput, address.phone)
    await this.elementActions.fill(this.cityInput, address.city)
    await this.elementActions.fill(this.stateInput, address.state)
    await this.elementActions.fill(this.postalCodeInput, address.postalCode)
    await this.elementActions.fill(this.addressLine1Input, address.addressLine1)

    if (address.setAsDefault) {
      await this.elementActions.click(this.setAsDefaultCheckbox)
    }
  }

  /**
   * Save address
   */
  async saveAddress(): Promise<void> {
    await this.elementActions.click(this.saveAddressButton)
    await this.page.waitForTimeout(1000)
  }

  /**
   * Select address and fill form
   * @param address - Address details
   */
  async selectAndFillAddress(address: {
    fullName: string
    phone: string
    city: string
    state: string
    postalCode: string
    addressLine1: string
    setAsDefault?: boolean
  }): Promise<void> {
    // Check if Select Address button exists, if not, address form might already be visible
    const selectAddressVisible = await this.selectAddressButton
      .isVisible({ timeout: 3000 })
      .catch(() => false)

    if (selectAddressVisible) {
      await this.clickSelectAddress()
    }

    await this.fillDeliveryAddress(address)

    // Check if Save Address button exists
    const saveAddressVisible = await this.saveAddressButton
      .isVisible({ timeout: 3000 })
      .catch(() => false)

    if (saveAddressVisible) {
      await this.saveAddress()
    }
  }

  /**
   * Select Cash on Delivery payment method
   */
  async selectCashOnDelivery(): Promise<void> {
    // Find the Cash on Delivery radio button
    const cashOnDeliveryRadio = this.page.getByRole('radio', { name: 'Cash on Delivery' })
    await this.elementActions.click(cashOnDeliveryRadio)
    await this.page.waitForTimeout(500)
  }

  /**
   * Place order
   */
  async placeOrder(): Promise<void> {
    await this.elementActions.click(this.placeOrderButton)
    await this.page.waitForTimeout(2000)
  }

  /**
   * Click View Orders button after order placement
   */
  async clickViewOrders(): Promise<void> {
    await this.elementActions.click(this.viewOrdersButton)
    await this.page.waitForTimeout(1000)
  }

  /**
   * Complete checkout flow with address and payment
   * @param address - Delivery address details
   */
  async completeCheckout(address: {
    fullName: string
    phone: string
    city: string
    state: string
    postalCode: string
    addressLine1: string
    setAsDefault?: boolean
  }): Promise<void> {
    await this.selectAndFillAddress(address)
    await this.selectCashOnDelivery()
    await this.placeOrder()
  }

  /**
   * Check if page is displayed successfully
   */
  async isDisplaySuccessfully(): Promise<boolean> {
    try {
      await this.page.waitForSelector(
        'button:has-text("Place Order"), button:has-text("Proceed to Checkout")',
        {
          timeout: 5000,
        },
      )
      return true
    } catch (error) {
      return false
    }
  }
}
