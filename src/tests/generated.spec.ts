import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://dummy-demo-njndex.web.app/');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('link', { name: 'Sign up' }).click();
  await page.getByRole('textbox', { name: 'Name *' }).click();
  await page.getByRole('textbox', { name: 'Name *' }).fill('xinh99@gmail.com');
  await page.getByRole('textbox', { name: 'Name *' }).press('ControlOrMeta+a');
  await page.getByRole('textbox', { name: 'Name *' }).press('ControlOrMeta+c');
  await page.getByRole('textbox', { name: 'Name *' }).press('Tab');
  await page.getByRole('textbox', { name: 'Email *' }).fill('xinh99@gmail.com');
  await page.getByRole('textbox', { name: 'Email *' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password *', exact: true }).fill('xinh99@gmail.com');
  await page.getByRole('textbox', { name: 'Password *', exact: true }).press('Tab');
  await page.getByRole('textbox', { name: 'Confirm Password *' }).fill('xinh99@gmail.com');
  await page.getByRole('button', { name: 'Sign up' }).click();
  await page.getByRole('heading', { name: 'My Profile' }).click();
  await expect(page.getByRole('heading', { name: 'My Profile' })).toBeVisible();
  await page.locator('input[name="name"]').click();
  await expect(page.locator('input[name="name"]')).toHaveValue('xinh99@gmail.com');
  await expect(page.locator('input[name="email"]')).toHaveValue('xinh99@gmail.com');
});