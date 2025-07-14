import { expect, test } from '@playwright/test'

test('test-github-flow', async ({ page }) => {

  const accouns = [
{
  email: '',
password:''
}
  ]
  for (const account of accouns) {
    await page.goto('https://github.com/login')
    await page.getByRole('textbox', { name: 'Username or email address' }).fill(account.email)
    await page.getByRole('textbox', { name: 'Password' }).fill(account.password)
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
    await page.getByRole('button', { name: 'Sign in', exact: true }).waitFor({ state: 'hidden' })
    await page.goto('https://github.com/github-copilot/pro/signup')
    await page.getByRole('textbox', { name: 'First name' }).fill('Nguyen Duc')
    await page.getByRole('textbox', { name: 'Last name' }).fill('Xinh')
    await page.getByRole('textbox', { name: 'Address (Street, P.O. box)' }).fill('Hoa Chau')
    await page.getByRole('textbox', { name: 'Address line 2 (Apartment,' }).fill('Hoa Vang')
    await page.getByRole('textbox', { name: 'Address (Street, P.O. box)' }).fill('Hoa Chau')
    await page.getByRole('textbox', { name: 'City' }).fill('Da nang')
    await page.getByLabel('Country/Region *').selectOption('VN')
    await page.locator('input[name="account_screening_profile[region]"]').click()
    await page.locator('input[name="account_screening_profile[region]"]').fill('Danang')
    await page.getByRole('textbox', { name: 'Postal/Zip code (9-digit zip' }).click()
    await page.getByRole('textbox', { name: 'Postal/Zip code (9-digit zip' }).fill('550000')
    await page.getByRole('button', { name: 'Save billing information' }).click()
    await expect(page.getByText('Successfully updated billing')).toBeVisible()
  }

  // await page.getByRole('textbox', { name: 'Device Verification Code' }).click();
  // await page.getByRole('textbox', { name: 'Device Verification Code' }).fill('075632');
})
