/**
 * Account Page Tests
 * Tests for account page functionality - display name, email, and heading
 */

import { expect } from '@playwright/test'
import { test } from '@/fixtures'
import { baseAccount } from '@/data/auth'
import { logger } from '@/utils/Logger'

test.describe('Account Page', () => {
  test('should display all account information correctly', async ({ accountPage }) => {
    await accountPage.goto()
    logger.step('Verify "My Profile" heading is visible')
    expect(await accountPage.isProfileHeadingVisible()).toBeTruthy()

    logger.step('Get name value from input')
    const nameValue = await accountPage.getNameValue()
    expect(nameValue).toBe(baseAccount.name)

    logger.step(`Verify user name heading "${nameValue}" is visible`)
    expect(await accountPage.isUserNameHeadingVisible(nameValue)).toBeTruthy()

    logger.step(`Verify email input has value "${baseAccount.email}"`)
    const emailValue = await accountPage.getEmailValue()
    expect(emailValue).toBe(baseAccount.email)

    logger.step(`Verify main content contains "${nameValue}"`)
    await expect(accountPage.getMainContent()).toContainText(nameValue)
  })
})
