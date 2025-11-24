/**
 * Product Detail Page Object
 * Handles product detail page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'

export class ProductDetailPage extends BasePage {
  // Page elements
  private readonly productName: Locator
  private readonly productPrice: Locator
  private readonly productDescription: Locator
  private readonly quantityInput: Locator
  private readonly decreaseQtyButton: Locator
  private readonly increaseQtyButton: Locator
  private readonly addToCartButton: Locator
  private readonly buyNowButton: Locator
  private readonly backButton: Locator
  private readonly cartButton: Locator
  private readonly successMessage: Locator

  constructor(page: Page) {
    super(page)

    // Initialize locators - Updated to match actual page structure with data-testid
    this.productName = this.page.locator('h1')
    this.productPrice = this.page.locator('text=/\\$[\\d.]+/')
    this.productDescription = this.page.locator('p.description, .product-description')
    this.quantityInput = this.page.getByTestId('quantity-input')
    // await page.getByTestId('quantity-input').fill('2')
    this.decreaseQtyButton = this.page.getByTestId('quantity-decrease-button')
    this.increaseQtyButton = this.page.getByTestId('quantity-increase-button')
    this.addToCartButton = this.page.getByRole('button', { name: /add to cart/i })
    this.buyNowButton = this.page.getByTestId('buy-now-button')
    this.backButton = this.page.getByRole('link', { name: /back|return|home|ecommerce/i })
    this.cartButton = this.page.locator('a[href="/cart"]')
    this.successMessage = this.page.locator('.success-message, [role="alert"]')
  }

  /**
   * Navigate to product detail page
   * Note: This is typically accessed by clicking a product from the ecommerce page
   */
  async goto(): Promise<void> {
    // Product detail pages are accessed via product clicks, not direct navigation
    await this.waitForPageToLoad()
  }

  /**
   * Wait for product detail page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded')
    await this.page.waitForSelector('h1', { timeout: 10000 })
    await this.page.waitForSelector('button:has-text("Add to Cart")', { timeout: 10000 })
  }

  /**
   * Get product name
   */
  async getProductName(): Promise<string> {
    return await this.elementActions.getText(this.productName)
  }

  /**
   * Get product price
   */
  async getProductPrice(): Promise<string> {
    return await this.elementActions.getText(this.productPrice)
  }

  /**
   * Get product description
   */
  async getProductDescription(): Promise<string> {
    return await this.elementActions.getText(this.productDescription)
  }

  /**
   * Get current quantity value
   */
  async getQuantity(): Promise<number> {
    const value = await this.elementActions.getValue(this.quantityInput)
    return parseInt(value, 10) || 1
  }

  /**
   * Set quantity using input field
   * @param quantity - Quantity to set
   */
  async setQuantity(quantity: number): Promise<void> {
    await this.quantityInput.fill(quantity.toString())
  }

  /**
   * Increase quantity by clicking + button
   * @param times - Number of times to click (default: 1)
   */
  async increaseQuantity(times: number = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      await this.increaseQtyButton.click()
      await this.page.waitForTimeout(200) // Small delay between clicks
    }
  }

  /**
   * Decrease quantity by clicking - button
   * @param times - Number of times to click (default: 1)
   */
  async decreaseQuantity(times: number = 1): Promise<void> {
    for (let i = 0; i < times; i++) {
      await this.elementActions.click(this.decreaseQtyButton)
      await this.page.waitForTimeout(200) // Small delay between clicks
    }
  }

  /**
   * Add product to cart
   */
  async addToCart(): Promise<void> {
    await this.elementActions.click(this.addToCartButton)
    // Wait for the action to complete
    await this.page.waitForTimeout(500)
  }

  /**
   * Click Buy Now button
   */
  async buyNow(): Promise<void> {
    await this.elementActions.click(this.buyNowButton)
    // Wait for navigation to cart
    await this.page.waitForTimeout(500)
  }

  /**
   * Check if success message is visible
   */
  async isSuccessMessageVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.successMessage)
  }

  /**
   * Get success message text
   */
  async getSuccessMessage(): Promise<string> {
    return await this.elementActions.getText(this.successMessage)
  }

  /**
   * Click back button to return to product listing
   */
  async clickBackButton(): Promise<void> {
    await this.elementActions.click(this.backButton)
  }

  /**
   * Click cart button to navigate to cart
   */
  async clickCartButton(): Promise<void> {
    await this.elementActions.click(this.cartButton)
  }

  /**
   * Check if page is displayed successfully
   */
  async isDisplaySuccessfully(): Promise<boolean> {
    try {
      await this.page.waitForSelector('h1', { timeout: 5000 })
      await this.page.waitForSelector('button:has-text("Add to Cart")', { timeout: 5000 })
      return true
    } catch (error) {
      return false
    }
  }

  /**
   * Complete flow: Set quantity and add to cart
   * @param quantity - Quantity to add
   */
  async setQuantityAndAddToCart(quantity: number): Promise<void> {
    await this.setQuantity(quantity)
    await this.addToCart()
  }
}
