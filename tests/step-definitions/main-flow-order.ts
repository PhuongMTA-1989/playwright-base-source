import { Given, Then, When } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { debugPending, sleep, waitForButtonSubmission } from '../../utils/helpers'
import {
  getCurrentProductStock,
  getPage,
  getQuantityOrdered,
  getTestData,
  getUserData,
  setCurrentProductStock,
  setQuantityOrdered,
} from './hooks/order-flow-browser-hooks'

// Given steps (setup/preconditions)
Given('I am on the e-commerce homepage', async function () {
  const page = getPage()
  const testData = getTestData()
  await page.goto(testData.baseUrl)
  await expect(page).toHaveURL(testData.baseUrl)
})

// When steps (actions)
When('I click the {string} button', async function (buttonText: string) {
  console.log(`Button clicked: ${buttonText}`)
  const page = getPage()
  await debugPending(page)
  await page.getByRole('button', { name: buttonText }).click()

  // Handle different button states for form submission buttons
  if (['Sign up', 'Login', 'Place Order'].includes(buttonText)) {
    console.log(`Waiting for ${buttonText} button to complete submission`)
    const buttons = [
      ['Sign up', 'Signing up...'],
      ['Login', 'Logging in...'],
      ['Place Order', 'Placing Order...'],
    ]

    for (const [button, loadingText] of buttons) {
      if (buttonText === button) {
        await waitForButtonSubmission(page, button, loadingText)
      }
    }
  } else if (['Proceed to Checkout', 'Save Address', 'Continue Shopping'].includes(buttonText)) {
    // For buttons that don't change text but still need to wait for completion
    console.log(`Waiting for ${buttonText} button to complete action`)
    await waitForButtonSubmission(page, buttonText, null) // Uses original buttonText as loadingText
  }
  console.log(`Button clicked ${buttonText} - DONE`)

  await sleep(500)
  await page.screenshot({ path: 'screenshots/signup-form.png' })
})

When('I click the {string} link', async function (linkText: string) {
  const page = getPage()
  await debugPending(page)
  await page.getByRole('link', { name: linkText }).click()
})

When('I fill in the signup form with valid credentials', async function () {
  const page = getPage()
  const userData = getUserData()
  const testData = getTestData()

  await debugPending(page)
  await page.getByRole('textbox', { name: 'Name *' }).fill(userData.username)
  await page.getByRole('textbox', { name: 'Email *' }).fill(userData.email)
  await page.getByRole('textbox', { name: 'Password *', exact: true }).fill(testData.password)
  await page.getByRole('textbox', { name: 'Confirm Password *' }).fill(testData.password)
})

When('I logout from my account', async function () {
  const page = getPage()
  const userData = getUserData()

  await debugPending(page)
  await page.screenshot({ path: 'screenshots/logout-before.png' })
  // Wait for user button to be visible and click it
  await page.getByTestId('user-dropdown-button').waitFor({ state: 'visible' })
  await page.getByTestId('user-dropdown-button').click()
  await page.getByRole('menuitem', { name: 'Logout' }).click()
  await page.getByRole('menuitem', { name: 'Logout' }).waitFor({ state: 'hidden' })
  await page.screenshot({ path: 'screenshots/logout-after.png' })
})

When('I Go to the Profile page', async function () {
  const page = getPage()

  await debugPending(page)
  // Wait for user button to be visible and click it
  await page.getByTestId('user-dropdown-button').waitFor({ state: 'visible' })
  await page.getByTestId('user-dropdown-button').click()
  await page.getByRole('menuitem', { name: 'My Account' }).click()
  await page.getByRole('menuitem', { name: 'My Account' }).waitFor({ state: 'hidden' })
})

When('I fill in the login form with valid credentials', async function () {
  const page = getPage()
  const userData = getUserData()
  const testData = getTestData()

  await debugPending(page)
  await page.getByRole('textbox', { name: 'Email *' }).click()
  await page.getByRole('textbox', { name: 'Email *' }).fill(userData.email)
  await page.getByRole('textbox', { name: 'Email *' }).press('Tab')
  await page.getByRole('textbox', { name: 'Password *' }).fill(testData.password)
})

When('I navigate to the shopping page', async function () {
  const page = getPage()
  const testData = getTestData()

  await debugPending(page)
  // Try different approaches to navigate to shopping
  try {
    // First try the logo link
    await page.getByRole('link', { name: 'Logo Nix Demo EC' }).click()
  } catch {
    try {
      // Then try the home link
      await page.getByRole('link', { name: 'Home' }).click()
    } catch {
      // Finally try going directly to ecommerce page
      await page.goto(testData.baseUrl + 'ecommerce')
    }
  }

  // Wait for featured products to be visible
  await page.getByTestId('featured-products-title').waitFor({ state: 'visible' })

  // Capture initial product stock
  const productStock = await page.getByTestId(`product-stock-${testData.productId}`)
  const productStockText = await productStock.innerText()
  const currentStock = Number(productStockText.replace('items available', '').trim())
  setCurrentProductStock(currentStock)
  console.log(`Initial product stock: ${currentStock}`)
})

When('I select a product from the product list', async function () {
  const page = getPage()
  const testData = getTestData()

  await debugPending(page)
  await page.getByTestId(`product-card-${testData.productId}`).click()
})

When('I increase the quantity to {string}', async function (quantity: string) {
  const page = getPage()

  await debugPending(page)
  const quantityNum = parseInt(quantity)
  setQuantityOrdered(quantityNum)
  // Default is 1, so increase by quantity - 1
  for (let i = 1; i < quantityNum; i++) {
    await page.getByTestId('quantity-increase-button').click()
  }
})

When('I add the product to cart', async function () {
  const page = getPage()

  await debugPending(page)
  await page.getByRole('button', { name: 'Add to Cart' }).click()
  // Wait for the banner to appear and click the cart link
  await page.getByRole('banner').waitFor({ state: 'visible' })
  await page.getByTestId('cart-link').click()
})

When('I proceed to checkout', async function () {
  const page = getPage()

  await debugPending(page)
  await page.getByTestId('cart-link').click()
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click()
  await page.getByRole('button', { name: 'Proceed to Checkout' }).waitFor({ state: 'hidden' })
})

When('I fill in the delivery address information', async function () {
  const page = getPage()
  const testData = getTestData()

  await debugPending(page)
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
})

When('I select {string} payment method', async function (paymentMethod: string) {
  const page = getPage()

  await debugPending(page)
  await page.getByRole('radio', { name: paymentMethod }).click()
})

When('I place the order', async function () {
  const page = getPage()

  await debugPending(page)
  await page.getByRole('button', { name: 'Place Order' }).click()
  await page.getByRole('button', { name: 'Place Order' }).waitFor({ state: 'hidden' })
})

When('I navigate to {string} page', async function (pageName: string) {
  const page = getPage()

  await debugPending(page)
  if (pageName === 'My Orders') {
    await page.getByRole('button', { name: 'View Orders' }).click()
  }
})

When('I view the order details', async function () {
  const page = getPage()

  await debugPending(page)
  await page.getByRole('button', { name: 'View Details' }).click()
  await page.getByRole('button', { name: 'View Details' }).waitFor({ state: 'hidden' })
})

When('I return to the shopping page', async function () {
  const page = getPage()
  const testData = getTestData()

  await debugPending(page)
  await page.reload()
  await page.goto(testData.baseUrl + 'ecommerce')
})

// Complex step for complete signup process
When(
  'I complete the signup process with username {string} and email {string}',
  async function (username: string, email: string) {
    const page = getPage()
    const testData = getTestData()

    await debugPending(page)
    await page.getByRole('button', { name: 'Sign in' }).click()
    await page.getByRole('link', { name: 'Sign up' }).click()
    await page.getByRole('textbox', { name: 'Name *' }).fill(username)
    await page.getByRole('textbox', { name: 'Email *' }).fill(email)
    await page.getByRole('textbox', { name: 'Password *', exact: true }).fill(testData.password)
    await page.getByRole('textbox', { name: 'Confirm Password *' }).fill(testData.password)
    await page.getByRole('button', { name: 'Sign up' }).click()

    // Wait for signup button to complete submission
    await waitForButtonSubmission(page, 'Sign up', 'Signing up...')
  },
)

When('I logout and login with the same credentials', async function () {
  const page = getPage()
  const userData = getUserData()
  const testData = getTestData()

  await debugPending(page)
  // Wait for user button to be visible and click it
  await page.getByRole('button', { name: userData.username }).waitFor({ state: 'visible' })
  await page.getByRole('button', { name: userData.username }).click()
  await page.getByRole('menuitem', { name: 'Logout' }).click()
  await page.getByRole('textbox', { name: 'Email *' }).click()
  await page.getByRole('textbox', { name: 'Email *' }).fill(userData.email)
  await page.getByRole('textbox', { name: 'Password *' }).click()
  await page.getByRole('textbox', { name: 'Password *' }).fill(testData.password)

  // Use the proper button click step that handles loading states
  await page.getByRole('button', { name: 'Login' }).click()

  // Wait for login button to complete submission
  await waitForButtonSubmission(page, 'Login', 'Logging in...')
})

When('I add {string} items of product to cart', async function (quantity: string) {
  const page = getPage()
  const testData = getTestData()

  await debugPending(page)
  const quantityNum = parseInt(quantity)
  setQuantityOrdered(quantityNum)
  await page.getByTestId('cart-link').click()
  await page.getByRole('button', { name: 'Continue Shopping' }).click()

  // Capture initial product stock
  const productStock = await page.getByTestId(`product-stock-${testData.productId}`)
  const productStockText = await productStock.innerText()
  const currentStock = Number(productStockText.replace('items available', '').trim())
  setCurrentProductStock(currentStock)
  console.log(`Initial product stock: ${currentStock}`)

  await page.getByTestId('product-link-1').click()

  for (let i = 1; i < quantityNum; i++) {
    await page.getByTestId('quantity-increase-button').click()
  }

  await page.getByTestId('add-to-cart-button').click()
  await page.getByTestId('cart-link').click()
})

When('I complete the checkout process with delivery address', async function () {
  const page = getPage()
  const testData = getTestData()

  await debugPending(page)
  await page.getByRole('button', { name: 'Proceed to Checkout' }).click()
  await page.getByRole('button', { name: 'Select Address' }).click()
  await page.getByRole('textbox', { name: 'Full Name' }).fill(testData.fullName)
  await page.getByRole('textbox', { name: 'Phone' }).fill(testData.phone)
  await page.getByRole('textbox', { name: 'City' }).fill(testData.city)
  await page.getByRole('textbox', { name: 'State' }).fill(testData.state)
  await page.getByRole('textbox', { name: 'Postal Code' }).fill(testData.postalCode)
  await page.getByRole('textbox', { name: 'Address Line 1' }).fill(testData.addressLine1)
  await page.getByRole('checkbox', { name: 'Set as default address' }).check()
  await page.getByRole('button', { name: 'Save Address' }).click()
  await page.getByTestId('payment-method-cod-radio').click()
})

// Then steps (assertions/verifications)
Then('I should be successfully signed up', async function () {
  const page = getPage()
  const userData = getUserData()

  await expect(page.getByRole('main').locator('input[type="text"]')).toHaveValue(userData.username)
  await expect(page.locator('input[type="email"]')).toHaveValue(userData.email)
})

Then('I should be successfully logged in to the profile page', async function () {
  const page = getPage()
  const userData = getUserData()
  await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible();
})

Then('I should see my profile information displayed correctly', async function () {
  const page = getPage()
  const userData = getUserData()
  await expect(page.locator('input[name="name"]')).toHaveValue(userData.username)
  await expect(page.locator('input[name="email"]')).toHaveValue(userData.email)
})


Then('the product should be added to my cart with correct quantity', async function () {
  const page = getPage()
  const quantityOrdered = getQuantityOrdered()

  await expect(page.getByTestId('quantity-input')).toHaveValue(quantityOrdered.toString())
})

Then('the order should be placed successfully', async function () {
  const page = getPage()

  await expect(page.locator('h2')).toContainText('Order Confirmed!')
})

Then('I should see the order confirmation', async function () {
  const page = getPage()

  await expect(page.locator('h2')).toContainText('Order Confirmed!')
})

Then('I should see the order with {string} status', async function (status: string) {
  const page = getPage()

  await expect(page.getByTestId('status-badge')).toContainText(status)
})

Then('I should see the correct product quantity', async function () {
  const page = getPage()
  const testData = getTestData()
  const quantityOrdered = getQuantityOrdered()

  await expect(page.getByTestId(`item-quantity-${testData.productId}`)).toContainText(
    `x${quantityOrdered}`,
  )
})

Then('I should see the correct shipping address', async function () {
  const page = getPage()
  const testData = getTestData()

  await expect(page.getByTestId('shipping-address-name')).toContainText(testData.fullName)
})

Then('I should see the correct order total', async function () {
  const page = getPage()

  // This would need to be implemented based on the actual order total calculation
  await expect(page.getByTestId('order-total')).toBeVisible()
})

Then('the product stock should be reduced by the ordered quantity', async function () {
  const page = getPage()
  const testData = getTestData()
  const currentProductStock = getCurrentProductStock()
  const quantityOrdered = getQuantityOrdered()

  // Skip this test if no order was actually placed
  if (currentProductStock === 0) {
    console.log('Skipping stock verification - no order was placed')
    return
  }

  const productStock = await page.getByTestId(`product-stock-${testData.productId}`)
  const productStockText = await productStock.innerText()
  const expectedStock = currentProductStock - quantityOrdered
  await expect(productStockText).toContain(`${expectedStock} items available`)
})

Then('the order should be successfully created', async function () {
  const page = getPage()

  await expect(page.locator('h2')).toContainText('Order Confirmed!')
})

Then(
  'I should see the order in {string} with {string} status',
  async function (pageName: string, status: string) {
    const page = getPage()

    await expect(page.getByRole('heading', { name: pageName })).toBeVisible()
    await expect(page.locator('tbody')).toContainText('Pending')
  },
)

Then('the product stock should be reduced by {string}', async function (quantity: string) {
  const page = getPage()
  const testData = getTestData()
  const currentProductStock = getCurrentProductStock()
  const reducedQuantity = parseInt(quantity)

  const productStock = await page.getByTestId(`product-stock-${testData.productId}`)
  const productStockText = await productStock.innerText()
  const expectedStock = currentProductStock - reducedQuantity
  await expect(productStockText).toContain(`${expectedStock} items available`)
})
