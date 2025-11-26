/**
 * E-commerce Order Flow Tests
 * Tests for complete order flow from browsing products to order confirmation
 */

import { test, expect } from '@/fixtures'
import { logger } from '@/utils/Logger'

test.use({
  video: 'on',
})

test.describe('Cart Management', () => {
  test('should display correct cart items after adding products', async ({
    ecommercePage,
    testProducts,
  }) => {
    // Test data
    const product1 = testProducts.STORY_BOOK_COLLECTION
    const product2 = testProducts.EDUCATIONAL_TABLET

    // clear cart items if existing
    logger.step('Step 1: Navigate to ecommerce page')
    await ecommercePage.goto()
    expect(await ecommercePage.isDisplaySuccessfully()).toBeTruthy()
    logger.step('Step 1: Clear cart items')
    await ecommercePage.clearCart()

    logger.step('Step 1: Navigate to ecommerce page')
    await ecommercePage.goto()
    expect(await ecommercePage.isDisplaySuccessfully()).toBeTruthy()

    logger.step(`Step 2: Add ${product1.quantity} of ${product1.name}`)
    await ecommercePage.addProductToCartById(product1.id, product1.quantity)

    await ecommercePage.goto()
    expect(await ecommercePage.isDisplaySuccessfully()).toBeTruthy()

    logger.step(`Step 3: Add ${product2.quantity} of ${product2.name}`)
    await ecommercePage.addProductToCartById(product2.id, product2.quantity)

    logger.step('Step 4: Navigate to cart page')
    const cartPage = await ecommercePage.getCartPage()
    logger.step('Step 4: Navigate to cart page@1')
    await cartPage.goto()
    logger.step('Step 4: Navigate to cart page@2')
    expect(await cartPage.isDisplaySuccessfully()).toBeTruthy()
    logger.step('Step 4: Navigate to cart page@3')

    logger.step('Step 5: Verify number of cart items')
    const cartItems = await cartPage.getAllCartItems()
    expect(cartItems.length).toBe(2)

    logger.step('Step 6: Verify Product 1 details in cart')
    const item1Details = await cartPage.getCartItemDetails(cartItems[0])
    expect(item1Details.name).toContain(product1.name)
    expect(item1Details.quantity).toBe(product1.quantity)
    expect(item1Details.price).toContain(product1.price.toFixed(2))

    logger.step('Step 7: Verify Product 2 details in cart')
    const item2Details = await cartPage.getCartItemDetails(cartItems[1])
    expect(item2Details.name).toContain(product2.name)
    expect(item2Details.quantity).toBe(product2.quantity)
    expect(item2Details.price).toContain(product2.price.toFixed(2))

    logger.step('Step 8: Verify order summary calculations')
    const expectedSubtotal = product1.price * product1.quantity + product2.price * product2.quantity
    const orderSummary = await cartPage.getOrderSummary()
    expect(orderSummary.subtotal).toBe(expectedSubtotal)

    logger.step('Step 9: Verify tax and total amounts are visible')
    expect(await cartPage.isTaxAmountVisible()).toBeTruthy()
    expect(await cartPage.isTotalAmountVisible()).toBeTruthy()

    logger.step('✅ Cart verification completed successfully!')
  })
})
