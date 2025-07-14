import { DataHelper, TestData } from '@/utils/data-helper'
import { expect, test } from '@playwright/test'
import { debugPending, waitForButtonSubmission } from '@/utils/helpers'

test.use({
  video: {
    mode: 'on',
    size: { width: 1280, height: 720 },
  },
})


// Test data variables - using DataHelper
const testData: TestData = DataHelper.createTestData()

test.describe('E-commerce Order Flow', () => {
  let currentProductStock: number = 0
  let quantityOrdered: number = 0

  test('Complete end-to-end order flow', async ({ page }) => {
    // Background: Navigate to e-commerce homepage
    await page.goto(`${testData.baseUrl}ecommerce`)
    await expect(page).toHaveURL(`${testData.baseUrl}ecommerce`)

    // Scenario 1: Complete user signup process
    console.log('=== Starting Signup Process ===')
    
    // Ensure logged out by checking if sign in button is visible
    await page.getByRole('button', { name: 'Sign in' }).waitFor({ state: 'visible' })
    
    // Click sign in and navigate to signup
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.getByRole('link', { name: 'Sign up' }).click()
    
    // Fill signup form
    await debugPending(page)
    await page.getByRole('textbox', { name: 'Name *' }).fill(testData.userCredentials.username)
    await page.getByRole('textbox', { name: 'Email *' }).fill(testData.userCredentials.email)
    await page.getByRole('textbox', { name: 'Password *', exact: true }).fill(testData.password)
    await page.getByRole('textbox', { name: 'Confirm Password *' }).fill(testData.password)
    
    // Submit signup
    await page.getByRole('button', { name: 'Sign up' }).click()
    await waitForButtonSubmission(page, 'Sign up', 'Signing up...')
    
    // Verify signup success
    await expect(page.getByRole('main').locator('input[type="text"]')).toHaveValue(testData.userCredentials.username)
    await expect(page.locator('input[type="email"]')).toHaveValue(testData.userCredentials.email)
    
    // Logout
    await page.screenshot({ path: 'screenshots/logout-before.png' })
    await page.getByTestId('user-dropdown-button').waitFor({ state: 'visible' })
    await page.getByTestId('user-dropdown-button').click()
    await page.getByRole('menuitem', { name: 'Logout' }).click()
    await page.getByRole('menuitem', { name: 'Logout' }).waitFor({ state: 'hidden' })
    await page.screenshot({ path: 'screenshots/logout-after.png' })
    
    // Login with same credentials
    await page.getByRole('textbox', { name: 'Email *' }).click()
    await page.getByRole('textbox', { name: 'Email *' }).fill(testData.userCredentials.email)
    await page.getByRole('textbox', { name: 'Email *' }).press('Tab')
    await page.getByRole('textbox', { name: 'Password *' }).fill(testData.password)
    await page.getByRole('button', { name: 'Login' }).click()
    await waitForButtonSubmission(page, 'Login', 'Logging in...')
    
    // Go to profile page and verify
    await page.getByTestId('user-dropdown-button').waitFor({ state: 'visible' })
    await page.getByTestId('user-dropdown-button').click()
    await page.getByRole('menuitem', { name: 'My Account' }).click()
    await page.getByRole('menuitem', { name: 'My Account' }).waitFor({ state: 'hidden' })
    
    await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible()
    await expect(page.locator('input[name="name"]')).toHaveValue(testData.userCredentials.username)
    await expect(page.locator('input[name="email"]')).toHaveValue(testData.userCredentials.email)
    
    console.log('=== Signup and Login Complete ===')

    // Scenario 2: Add product to cart
    console.log('=== Starting Shopping Process ===')
    
    // Navigate to shopping page
    await page.goto(`${testData.baseUrl}ecommerce`)
    await expect(page).toHaveURL(`${testData.baseUrl}ecommerce`)
    
    // Wait for featured products to be visible
    await page.getByTestId('featured-products-title').waitFor({ state: 'visible' })
    
    // Capture initial product stock
    const productStock = await page.getByTestId(`product-stock-${testData.productId}`)
    const productStockText = await productStock.innerText()
    currentProductStock = Number(productStockText.replace('items available', '').trim())
    console.log(`Initial product stock: ${currentProductStock}`)
    
    // Select product and increase quantity
    await page.getByTestId(`product-card-${testData.productId}`).click()
    quantityOrdered = 3
    for (let i = 1; i < quantityOrdered; i++) {
      await page.getByTestId('quantity-increase-button').click()
    }
    
    // Add to cart
    await page.getByRole('button', { name: 'Add to Cart' }).click()
    await page.getByRole('banner').waitFor({ state: 'visible' })
    await page.getByTestId('cart-link').click()
    
    // Verify cart
    await expect(page.getByTestId('quantity-input')).toHaveValue(quantityOrdered.toString())
    
    console.log('=== Shopping Complete ===')

    // Scenario 3: Complete checkout process
    console.log('=== Starting Checkout Process ===')
    
    // Proceed to checkout
    await page.getByRole('button', { name: 'Proceed to Checkout' }).click()
    await page.getByRole('button', { name: 'Proceed to Checkout' }).waitFor({ state: 'hidden' })
    
    // Fill delivery address
    await page.getByRole('button', { name: 'Select Address' }).click()
    await page.getByRole('textbox', { name: 'Full Name' }).fill(testData.fullName)
    await page.getByRole('textbox', { name: 'Full Name' }).press('Tab')
    await page.getByRole('textbox', { name: 'Phone' }).fill(testData.phone)
    await page.getByRole('textbox', { name: 'Phone' }).press('Tab')
    await page.getByRole('textbox', { name: 'City' }).fill(testData.city)
    await page.getByRole('textbox', { name: 'City' }).press('Tab')
    await page.getByRole('textbox', { name: 'State' }).fill(testData.state)
    await page.getByRole('textbox', { name: 'State' }).press('Tab')
    await page.getByRole('textbox', { name: 'Postal Code' }).fill(testData.postalCode)
    await page.getByRole('textbox', { name: 'Postal Code' }).press('Tab')
    await page.getByRole('textbox', { name: 'Address Line 1' }).fill(testData.addressLine1)
    await page.getByRole('checkbox', { name: 'Set as default address' }).check()
    await page.getByRole('button', { name: 'Save Address' }).click()
    
    // Select payment method
    await page.getByRole('radio', { name: 'Cash on Delivery' }).click()
    
    // Place order
    await page.getByRole('button', { name: 'Place Order' }).click()
    await page.getByRole('button', { name: 'Place Order' }).waitFor({ state: 'hidden' })
    
    // Verify order success
    await expect(page.getByRole('heading', { name: 'Order Confirmed!' })).toBeVisible()
    
    // Navigate to My Orders
    await expect(page.getByRole('button', { name: 'View Orders' })).toBeVisible()
    await page.getByRole('button', { name: 'View Orders' }).click()
    await page.getByRole('button', { name: 'View Orders' }).waitFor({ state: 'hidden' })
    await expect(page.getByRole('heading', { name: 'My Orders' })).toBeVisible()
    await expect(page).toHaveURL(/user\/orders/)
    
    console.log('=== Checkout Complete ===')

    // Scenario 4: View and verify order details
    console.log('=== Starting Order Verification ===')
    
    // View order details
    await page.getByRole('button', { name: 'View Details' }).click()
    await page.getByRole('button', { name: 'View Details' }).waitFor({ state: 'hidden' })
    
    // Verify order details
    await expect(page.getByTestId('status-badge')).toContainText('Pending')
    await expect(page.getByTestId(`item-quantity-${testData.productId}`)).toContainText(`x${quantityOrdered}`)
    await page.screenshot({ path: 'screenshots/order-quantity.png' })
    await expect(page.getByTestId('shipping-address-name')).toContainText(testData.fullName)
    await expect(page.getByTestId('order-total')).toBeVisible()
    
    console.log('=== Order Verification Complete ===')

    // Scenario 5: Verify product stock after order
    console.log('=== Starting Stock Verification ===')
    
    // Return to shopping page
    await page.reload()
    await page.goto(testData.baseUrl + 'ecommerce')
    
    // Verify stock reduction
    if (currentProductStock > 0) {
      const updatedProductStock = await page.getByTestId(`product-stock-${testData.productId}`)
      const updatedStockText = await updatedProductStock.innerText()
      const expectedStock = currentProductStock - quantityOrdered
      await expect(updatedStockText).toContain(`${expectedStock} items available`)
      console.log(`Stock reduced from ${currentProductStock} to ${expectedStock}`)
    } else {
      console.log('Skipping stock verification - no order was placed')
    }
    
    console.log('=== Stock Verification Complete ===')
    
    // Save test data
    DataHelper.saveTestData('Complete E-commerce Order Flow', testData, 'passed')
    
    console.log('=== All Scenarios Completed Successfully ===')
  })
})
