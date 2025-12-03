/**
 * E-commerce Order Flow Tests
 * Tests for complete order flow from browsing products to order confirmation
 */

import { test, expect } from '@/fixtures'
import { logger } from '@/utils/Logger'
import { sleep } from '@/utils/helpers'

test.use({
  video: 'on',
})

test.describe('E-commerce Order Flow', () => {
  test.describe('Product Browsing', () => {
    test('should display ecommerce page with products', async ({ ecommercePage }) => {
      logger.step('Navigate to ecommerce page')
      await ecommercePage.goto()

      logger.step('Verify page is displayed successfully')
      expect(await ecommercePage.isDisplaySuccessfully()).toBeTruthy()

      logger.step('Verify products are displayed')
      const productCount = await ecommercePage.getProductCount()
      expect(productCount).toBeGreaterThan(0)
    })

    test('should navigate to product detail page', async ({ ecommercePage }) => {
      logger.step('Navigate to ecommerce page')
      await ecommercePage.goto()

      logger.step('Get product name from listing')
      const productName = await ecommercePage.getProductName(0)

      logger.step('Click on first product')
      await ecommercePage.clickProduct(0)

      logger.step('Verify navigation to product detail page')
      await ecommercePage.getPage().waitForURL(/.*\/product\/.*/)
    })
  })

  test.describe('Complete Order Flow', { tag: '@regression' }, () => {
    test('should complete full order flow: add 2 products, verify cart, checkout and verify order', async ({
      ecommercePage,
      testProducts,
    }) => {
      const product1 = testProducts.STORY_BOOK_COLLECTION
      const product2 = testProducts.EDUCATIONAL_TABLET

      const deliveryAddress = {
        fullName: 'nguyen duc xinh',
        phone: '0905111222',
        city: 'Da nang',
        state: 'Hoa Xuan',
        postalCode: '555555',
        addressLine1: 'Nguyen Van Linh',
        setAsDefault: true,
      }

      // ===== PHASE 1: Clear Cart =====
      logger.step('Phase 1: Clear existing cart items')
      await ecommercePage.goto()
      expect(await ecommercePage.isDisplaySuccessfully()).toBeTruthy()
      await ecommercePage.clearCart()

      // ===== PHASE 2: Add Products to Cart =====
      logger.step(`Phase 2.1: Navigate to ecommerce page`)
      await ecommercePage.goto()
      expect(await ecommercePage.isDisplaySuccessfully()).toBeTruthy()
      await ecommercePage.scrollToProductList()
      await sleep(500)
      await ecommercePage.takeScreenshot('ecommerce-page')

      logger.step(`Phase 2.2: Add ${product1.quantity} of ${product1.name}`)
      await ecommercePage.addProductToCartById(product1.id, product1.quantity)

      logger.step('Phase 2.3: Return to ecommerce page')
      await ecommercePage.goto()
      expect(await ecommercePage.isDisplaySuccessfully()).toBeTruthy()

      logger.step(`Phase 2.4: Add ${product2.quantity} of ${product2.name}`)
      await ecommercePage.addProductToCartById(product2.id, product2.quantity)

      // ===== PHASE 3: Verify Cart Items =====
      logger.step('Phase 3.1: Navigate to cart page')
      const cartPage = await ecommercePage.getCartPage()
      await cartPage.goto()
      expect(await cartPage.isDisplaySuccessfully()).toBeTruthy()

      logger.step('Phase 3.2: Verify number of cart items')
      const cartItems = await cartPage.getAllCartItems()
      expect(cartItems.length).toBe(2)
      logger.info(`✓ Cart contains ${cartItems.length} items`)

      logger.step('Phase 3.3: Verify Product 1 details in cart')
      const item1Details = await cartPage.getCartItemDetails(cartItems[0])
      expect(item1Details.name).toContain(product1.name)
      expect(item1Details.quantity).toBe(product1.quantity)
      expect(item1Details.price).toContain(product1.price.toFixed(2))
      logger.info(`✓ Product 1: ${item1Details.name}, Qty: ${item1Details.quantity}`)

      logger.step('Phase 3.4: Verify Product 2 details in cart')
      const item2Details = await cartPage.getCartItemDetails(cartItems[1])
      expect(item2Details.name).toContain(product2.name)
      expect(item2Details.quantity).toBe(product2.quantity)
      expect(item2Details.price).toContain(product2.price.toFixed(2))
      logger.info(`✓ Product 2: ${item2Details.name}, Qty: ${item2Details.quantity}`)

      logger.step('Phase 3.5: Verify order summary calculations')
      const expectedSubtotal =
        product1.price * product1.quantity + product2.price * product2.quantity
      const orderSummary = await cartPage.getOrderSummary()
      expect(orderSummary.subtotal).toBe(expectedSubtotal)
      logger.info(`✓ Subtotal: $${orderSummary.subtotal} (Expected: $${expectedSubtotal})`)

      logger.step('Phase 3.6: Verify tax and total amounts are visible')
      expect(await cartPage.isTaxAmountVisible()).toBeTruthy()
      expect(await cartPage.isTotalAmountVisible()).toBeTruthy()

      await ecommercePage.takeScreenshot('cart-verification-complete')

      // ===== PHASE 4: Checkout Process =====
      logger.step('Phase 4.1: Proceed to checkout')
      const checkoutPageInstance = await ecommercePage.getCheckoutPage()
      await cartPage.proceedToCheckout()
      await ecommercePage.getPage().waitForURL(/.*\/checkout/, { timeout: 5000 })
      await ecommercePage.getPage().waitForTimeout(1000)

      logger.step('Phase 4.2: Check if address already exists or fill delivery address')
      const changeButton = ecommercePage.getPage().getByRole('button', { name: 'Change' })
      const hasExistingAddress = await changeButton.isVisible({ timeout: 2000 }).catch(() => false)

      if (!hasExistingAddress) {
        logger.info('Filling new delivery address')
        await checkoutPageInstance.selectAndFillAddress(deliveryAddress)
      } else {
        logger.info('Using existing saved address')
      }

      logger.step('Phase 4.3: Select Cash on Delivery payment')
      await checkoutPageInstance.selectCashOnDelivery()

      logger.step('Phase 4.4: Place Order')
      await checkoutPageInstance.placeOrder()

      // ===== PHASE 5: Verify Order =====
      logger.step('Phase 5.1: Navigate to Orders page')
      await checkoutPageInstance.clickViewOrders()

      logger.step('Phase 5.2: Verify My Orders page is displayed')
      const myOrdersHeading = ecommercePage.getPage().getByRole('heading', { name: 'My Orders' })
      await expect(myOrdersHeading).toBeVisible()

      logger.step('Phase 5.3: Open order details')
      await ecommercePage.getPage().getByTestId('view-details-button').first().click()
      await ecommercePage.getPage().waitForTimeout(1000)

      logger.step('Phase 5.4: Verify delivery address phone number')
      await expect(ecommercePage.getPage().getByText(deliveryAddress.phone)).toBeVisible()
      logger.info(`✓ Phone verified: ${deliveryAddress.phone}`)

      logger.step('Phase 5.5: Verify order subtotal is visible')
      const orderSubtotal = ecommercePage.getPage().getByTestId('order-subtotal')
      await expect(orderSubtotal).toBeVisible()

      logger.step('Phase 5.6: Navigate back to Ecommerce')
      await ecommercePage.getPage().getByRole('link', { name: 'Logo Nix Demo EC' }).click()
      await ecommercePage.getPage().waitForTimeout(1000)

      await ecommercePage.takeScreenshot('order-flow-complete')

      logger.step('✅ Full order flow test completed successfully!')
      logger.info('='.repeat(50))
      logger.info('Test Summary:')
      logger.info(`  - Added ${product1.quantity} x ${product1.name}`)
      logger.info(`  - Added ${product2.quantity} x ${product2.name}`)
      logger.info(`  - Subtotal: $${expectedSubtotal}`)
      logger.info(`  - Order placed and verified successfully`)
      logger.info('='.repeat(50))
    })
  })
})
