/**
 * Orders Page Tests
 * Tests for orders page functionality using authenticated setup
 */

import { test, expect } from '@/fixtures'
import { logger } from '@/utils/Logger'

test.use({
  video: 'on',
})

test.describe('Orders Page', () => {
  test('should display orders page with account information', async ({ myOrderPage }) => {
    await myOrderPage.goto()
    logger.step('Verify "Order History" button is visible')
    expect(await myOrderPage.isDisplaySuccessfully()).toBeTruthy()
  })

  test('should navigate using navigation buttons', async ({ myOrderPage }) => {
    logger.step('Click Profile button')
    await myOrderPage.goto()
    await myOrderPage.takeScreenshot('__orders-page')
    await myOrderPage.clickProfileButton()
  })
})
