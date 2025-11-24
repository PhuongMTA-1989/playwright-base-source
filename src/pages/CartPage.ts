/**
 * Cart Page Object
 * Handles shopping cart page interactions
 */

import { Locator, Page } from '@playwright/test'
import { BasePage } from '../core/base/BasePage'
import { ROUTES } from '../config/constants'

export class CartPage extends BasePage {
  // Page elements
  private readonly pageHeading: Locator
  private readonly cartItems: Locator
  private readonly continueShoppingButton: Locator
  private readonly checkoutButton: Locator
  private readonly emptyCartMessage: Locator
  private readonly totalPrice: Locator
  private readonly subtotalPrice: Locator

  constructor(page: Page) {
    super(page)

    // Initialize locators
    this.pageHeading = this.page.getByRole('heading', { name: /shopping cart/i })
    this.cartItems = this.page.locator('[data-testid="cart-item"]')
    this.continueShoppingButton = this.page.getByRole('button', { name: /continue shopping/i })
    this.checkoutButton = this.page.getByRole('button', { name: /checkout|proceed to checkout/i })
    this.emptyCartMessage = this.page.getByText(/your cart is empty|no items in cart/i)
    this.totalPrice = this.page.locator('[data-testid="cart-total"]')
    this.subtotalPrice = this.page.locator('[data-testid="cart-subtotal"]')
  }

  /**
   * Navigate to cart page
   */
  async goto(): Promise<void> {
    await this.navigateTo(ROUTES.CART)
    await this.waitForPageToLoad()
  }

  /**
   * Wait for cart page to be fully loaded
   */
  private async waitForPageToLoad(): Promise<void> {
    await this.waitForVisible(this.pageHeading, 1000)
    // Wait for either cart items or empty message
    await Promise.race([
      this.waitForVisible(this.cartItems.first(), 1000),
      this.waitForVisible(this.emptyCartMessage, 1000),
    ]).catch(() => {
      // If neither appears, continue anyway
    })
  }

  /**
   * Get cart item by index
   * @param index - Item index (0-based)
   */
  private getCartItem(index: number): Locator {
    return this.cartItems.nth(index)
  }

  /**
   * Get total number of items in cart
   */
  async getCartItemCount(): Promise<number> {
    try {
      await this.waitForVisible(this.cartItems.first())
      return await this.cartItems.count()
    } catch {
      return 0
    }
  }

  /**
   * Check if cart is empty
   */
  async isCartEmpty(): Promise<boolean> {
    return await this.elementActions.isVisible(this.emptyCartMessage)
  }

  /**
   * Get item name by index
   * @param index - Item index (0-based)
   */
  async getItemName(index: number): Promise<string> {
    const item = this.getCartItem(index)
    const itemName = item.locator('[data-testid="cart-item-name"]')
    return await this.elementActions.getText(itemName)
  }

  /**
   * Get item quantity by index
   * @param index - Item index (0-based)
   */
  async getItemQuantity(index: number): Promise<number> {
    const item = this.getCartItem(index)
    const quantityInput = item.locator('[data-testid="cart-item-quantity"]')
    const value = await this.elementActions.getValue(quantityInput)
    return parseInt(value, 10) || 0
  }

  /**
   * Get all cart items using data-testid pattern
   * Matches cart-item-{id} pattern
   */
  async getAllCartItems(): Promise<Locator[]> {
    // Wait for page to be in stable state
    await this.page.waitForLoadState('domcontentloaded')

    // Check if cart is empty first
    const isEmpty = await this.isCartEmpty()
    if (isEmpty) {
      return []
    }

    // Wait for cart items to be visible and get them
    try {
      // Wait for at least one cart item to be present
      await this.page.waitForSelector('[data-testid^="cart-item-"]', {
        state: 'visible',
        timeout: 5000,
      })

      const items = await this.page.getByTestId(/^cart-item-\d+$/).all()
      // console.log('getAllCartItems found:', items.length, 'items')
      return items
    } catch (error) {
      // console.log('No cart items found or timeout:', error)
      return []
    }
  }

  /**
   * Get cart item details by locator
   * @param cartItem - Cart item locator
   */
  async getCartItemDetails(cartItem: Locator): Promise<{
    name: string
    quantity: number
    price: string
  }> {
    const name = (await cartItem.getByTestId('cart-item-name').textContent()) || ''
    const quantityInput = cartItem.getByTestId(/^cart-item-quantity-\d+$/)
    const quantityValue = await quantityInput.inputValue()
    const quantity = parseInt(quantityValue, 10) || 0
    const price = (await cartItem.getByTestId('cart-item-price').textContent()) || ''

    return { name, quantity, price }
  }

  /**
   * Get order summary details
   */
  async getOrderSummary(): Promise<{
    subtotal: number
    tax: string
    total: string
  }> {
    const subtotalText = await this.page.getByTestId('subtotal-amount').textContent()
    const subtotal = parseFloat(subtotalText?.replace('$', '') || '0')
    const tax = (await this.page.getByTestId('tax-amount').textContent()) || ''
    const total = (await this.page.getByTestId('total-amount').textContent()) || ''

    return { subtotal, tax, total }
  }

  /**
   * Verify if tax amount is visible
   */
  async isTaxAmountVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.page.getByTestId('tax-amount'))
  }

  /**
   * Verify if total amount is visible
   */
  async isTotalAmountVisible(): Promise<boolean> {
    return await this.elementActions.isVisible(this.page.getByTestId('total-amount'))
  }

  /**
   * Get item price by index
   * @param index - Item index (0-based)
   */
  async getItemPrice(index: number): Promise<string> {
    const item = this.getCartItem(index)
    const itemPrice = item.locator('[data-testid="cart-item-price"]')
    return await this.elementActions.getText(itemPrice)
  }

  /**
   * Update item quantity
   * @param index - Item index (0-based)
   * @param quantity - New quantity
   */
  async updateItemQuantity(index: number, quantity: number): Promise<void> {
    const item = this.getCartItem(index)
    const quantityInput = item.locator('[data-testid="cart-item-quantity"]')
    await this.elementActions.fill(quantityInput, quantity.toString())
    await this.page.waitForTimeout(500) // Wait for update
  }

  /**
   * Remove item from cart by index
   * @param index - Item index (0-based)
   */
  async removeItem(index: number): Promise<void> {
    const items = await this.getAllCartItems()
    if (index < 0 || index >= items.length) {
      throw new Error(`Invalid cart item index: ${index}`)
    }

    const item = items[index]
    // Extract cart item ID from data-testid="cart-item-{id}"
    const testId = await item.getAttribute('data-testid')
    const cartItemId = testId?.replace('cart-item-', '')

    if (!cartItemId) {
      throw new Error('Could not find cart item ID')
    }

    const removeButton = this.page.getByTestId(`cart-item-remove-${cartItemId}`)
    await this.elementActions.click(removeButton)
    await this.page.waitForTimeout(500) // Wait for removal
  }

  /**
   * Remove item from cart by cart item ID
   * @param cartItemId - Cart item ID
   */
  async removeItemById(cartItemId: number): Promise<void> {
    const removeButton = this.page.getByTestId(`cart-item-remove-${cartItemId}`)
    await this.elementActions.click(removeButton)
    await this.page.waitForTimeout(500) // Wait for removal and UI update
  }

  /**
   * Get subtotal price
   */
  async getSubtotal(): Promise<string> {
    if (await this.elementActions.isVisible(this.subtotalPrice)) {
      return await this.elementActions.getText(this.subtotalPrice)
    }
    return '0'
  }

  /**
   * Get total price
   */
  async getTotal(): Promise<string> {
    return await this.elementActions.getText(this.totalPrice)
  }

  /**
   * Click continue shopping button
   */
  async clickContinueShopping(): Promise<void> {
    await this.elementActions.click(this.continueShoppingButton)
  }

  /**
   * Click checkout button
   */
  async clickCheckout(): Promise<void> {
    await this.elementActions.click(this.checkoutButton)
    // Wait for navigation to checkout page
    await this.page.waitForURL(/checkout/)
  }

  /**
   * Proceed to checkout
   */
  async proceedToCheckout(): Promise<void> {
    await this.clickCheckout()
  }

  /**
   * Check if page is displayed successfully
   */
  async isDisplaySuccessfully(): Promise<boolean> {
    const elements = [this.pageHeading]
    return this.checkElementsVisible(elements)
  }

  /**
   * Clear all items from cart
   * Removes all items one by one until cart is empty
   */
  async clearCart(): Promise<void> {
    // console.log('CartPage: Current URL:', this.page.url())

    // Wait for page to be loaded
    await this.page.waitForLoadState('domcontentloaded')

    // Take a screenshot for debugging
    await this.page.screenshot({ path: 'test-results/debug-cart-before-clear.png', fullPage: true })

    // Check if already empty
    const isEmptyBefore = await this.isCartEmpty()
    // console.log('CartPage: Cart is empty?', isEmptyBefore)

    if (isEmptyBefore) {
      // console.log('CartPage: Cart already empty, skipping clear')
      return
    }

    // Get all cart items and remove them
    let cartItems = await this.getAllCartItems()
    // console.log('CartPage: Initial cart items count:', cartItems.length)

    let iterationCount = 0
    const maxIterations = 20 // Prevent infinite loop

    while (cartItems.length > 0 && iterationCount < maxIterations) {
      iterationCount++
      // console.log(`CartPage: Iteration ${iterationCount}, cart items: ${cartItems.length}`)

      // Always remove the first item (since indices shift after each removal)
      const firstItem = cartItems[0]
      const testId = await firstItem.getAttribute('data-testid')
      const cartItemId = testId?.replace('cart-item-', '')
      // console.log('CartPage: Removing cart item ID:', cartItemId)

      if (cartItemId) {
        await this.removeItemById(parseInt(cartItemId))
        // Wait for cart to update after removal
        await this.page.waitForTimeout(1000)

        // Wait for the item to be removed from DOM
        await this.page
          .waitForSelector(`[data-testid="cart-item-${cartItemId}"]`, {
            state: 'detached',
            timeout: 5000,
          })
          .catch(() => {
            // console.log(`CartPage: Timeout waiting for cart-item-${cartItemId} to be removed`)
          })
      }

      // Get updated cart items list
      cartItems = await this.getAllCartItems()
      // console.log('CartPage: Updated cart items count:', cartItems.length)

      // Safety check to prevent infinite loop
      if (cartItems.length === 0) {
        // console.log('CartPage: All items removed successfully')
        break
      }
    }

    if (iterationCount >= maxIterations) {
      console.warn('CartPage: Reached max iterations, stopping clear cart')
    }

    // Verify cart is empty
    const isEmpty = await this.isCartEmpty()

    if (!isEmpty) {
      // If still not empty, try one more time with the index-based approach
      const remainingCount = await this.getCartItemCount()

      if (remainingCount > 0) {
        for (let i = 0; i < remainingCount; i++) {
          await this.removeItem(0) // Always remove first item
          await this.page.waitForTimeout(500)
        }
      }
    }
  }
}
