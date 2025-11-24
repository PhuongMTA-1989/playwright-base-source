/**
 * Ecommerce Page Object
 * Handles product listing page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'
import { ProductDetailPage } from './ProductDetailPage'
import { CartPage } from './CartPage'
import { CheckoutPage } from './CheckoutPage'

export class EcommercePage extends BasePage {
  // Page elements
  private readonly pageHeading: Locator
  private readonly productCards: Locator
  private readonly cartButton: Locator
  private readonly cartBadge: Locator

  constructor(page: Page) {
    super(page)

    // Initialize locators - Updated to match actual page structure with data-testid
    this.pageHeading = this.page.getByRole('heading', { name: /featured products/i })
    // Products use data-testid pattern: product-card-1, product-card-2, etc.
    this.productCards = this.page.locator('[data-testid^="product-card-"]')
    this.cartButton = this.page.locator('a[href="/cart"]')
    this.cartBadge = this.cartButton.locator('text=/^\\d+$/')
  }

  /**
   * Navigate to ecommerce page
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.ECOMMERCE)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for ecommerce page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    // Wait for main content to load
    await this.page.waitForLoadState('domcontentloaded')

    // Wait for products to be visible using data-testid
    await this.waitForVisible(this.pageHeading)
    await this.waitForVisible(this.productCards.first())
    // await this.page.waitForSelector('[data-testid^="product-card-"]', { timeout: 10000 })
  }

  async scrollToProductList(): Promise<void> {
    // await this.elementActions.scrollIntoView(this.productCards)
    // await this.elementActions.scrollIntoView(this.productCards.first())
    await this.productCards.first().scrollIntoViewIfNeeded()
  }

  /**
   * Get product card by index
   * @param index - Product index (0-based)
   */
  private getProductCard(index: number): Locator {
    return this.productCards.nth(index)
  }

  /**
   * Get product card by product ID
   * @param productId - Product ID (1, 2, 3, etc.)
   */
  private getProductCardById(productId: number): Locator {
    return this.page.getByTestId(`product-card-${productId}`)
  }

  /**
   * Click on a product by index
   * @param index - Product index (0-based)
   */
  async clickProduct(index: number = 0): Promise<void> {
    const productCard = this.getProductCard(index)
    await this.waitForVisible(productCard)
    await this.elementActions.click(productCard)
  }

  /**
   * Click on a product by ID
   * @param productId - Product ID (1, 2, 3, etc.)
   */
  async clickProductById(productId: number): Promise<void> {
    const productCard = this.getProductCardById(productId)
    await this.waitForVisible(productCard)
    await this.elementActions.click(productCard)
  }

  /**
   * Get total number of products
   */
  async getProductCount(): Promise<number> {
    await this.waitForVisible(this.productCards.first())
    return await this.productCards.count()
  }

  /**
   * Click cart button to navigate to cart
   */
  async clickCartButton(): Promise<void> {
    await this.elementActions.click(this.cartButton)
  }

  /**
   * Get cart item count from badge
   */
  async getCartItemCount(): Promise<number> {
    if (await this.elementActions.isVisible(this.cartBadge)) {
      const badgeText = await this.elementActions.getText(this.cartBadge)
      return parseInt(badgeText, 10) || 0
    }
    return 0
  }

  /**
   * Check if page is displayed successfully
   */
  async isDisplaySuccessfully(): Promise<boolean> {
    const elements = [this.pageHeading, this.productCards.first()]
    return this.checkElementsVisible(elements)
  }

  /**
   * Get product name by index
   * @param index - Product index (0-based)
   */
  async getProductName(index: number): Promise<string> {
    const productCard = this.getProductCard(index)
    // Get the image alt text or the parent container text
    const productImg = productCard.locator('img')
    return (await productImg.getAttribute('alt')) || ''
  }

  /**
   * Get product price by index
   * @param index - Product index (0-based)
   */
  async getProductPrice(index: number): Promise<string> {
    const productCard = this.getProductCard(index)
    // Price is in the next sibling text content
    const parentContainer = productCard.locator('..')
    const text = await parentContainer.textContent()
    const priceMatch = text?.match(/\$[\d.]+/)
    return priceMatch ? priceMatch[0] : ''
  }

  /**
   * Get ProductDetailPage instance for current page
   */
  async getProductDetailPage(): Promise<ProductDetailPage> {
    return new ProductDetailPage(this.page)
  }

  /**
   * Get CartPage instance for current page
   */
  async getCartPage(): Promise<CartPage> {
    return new CartPage(this.page)
  }

  /**
   * Get CheckoutPage instance for current page
   */
  async getCheckoutPage(): Promise<CheckoutPage> {
    return new CheckoutPage(this.page)
  }

  /**
   * Add product to cart by id
   * @param productName - Product name to search for
   * @param quantity - Quantity to add
   */
  async addProductToCartById(productId: number, quantity: number): Promise<void> {
    // await this.page.getByText(productName).first().click()
    // Find and click product by name
    await this.clickProductById(productId)

    // Wait for product detail page to load
    await this.page.waitForLoadState('networkidle')

    // Create product detail page instance
    const productDetailPage = new ProductDetailPage(this.page)

    // Set quantity
    await productDetailPage.setQuantity(quantity)

    // Add to cart
    await productDetailPage.addToCart()

    // Wait for cart update
    await this.page.waitForTimeout(1000)
  }

  /**
   * Clear all items from cart
   * Navigates to cart page and clears all items
   */
  async clearCart(): Promise<void> {
    // Navigate to cart page
    await this.clickCartButton()

    // Wait for navigation and page load
    await this.page.waitForURL(/\/cart/, { timeout: 10000 })
    await this.page.waitForLoadState('domcontentloaded')
    await this.page.waitForLoadState('networkidle')

    // Get cart page instance and clear cart
    const cartPage = await this.getCartPage()
    await cartPage.clearCart()

    // Wait for cart to be cleared
    await this.page.waitForTimeout(500)
  }
}
