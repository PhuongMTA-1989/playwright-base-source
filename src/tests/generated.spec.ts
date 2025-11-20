import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://dummy-demo-njndex.web.app/');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByRole('textbox', { name: 'Email *' }).click();
  await page.getByRole('textbox', { name: 'Email *' }).fill('dcxinh');
  await page.getByRole('textbox', { name: 'Email *' }).press('ControlOrMeta+a');
  await page.getByRole('textbox', { name: 'Email *' }).fill('dcxin');
  await page.getByRole('textbox', { name: 'Email *' }).press('ControlOrMeta+a');
  await page.getByRole('textbox', { name: 'Email *' }).fill('ducxinh0ducxinh0ducxinh1ducxinh@');
  await page.getByRole('textbox', { name: 'Email *' }).press('ControlOrMeta+a');
  await page.getByRole('textbox', { name: 'Email *' }).fill('ducxinh001@yopmail.com');
  await page.getByRole('textbox', { name: 'Email *' }).press('ControlOrMeta+a');
  await page.getByRole('textbox', { name: 'Email *' }).press('ControlOrMeta+c');
  await page.getByRole('textbox', { name: 'Email *' }).press('Tab');
  await page.getByRole('textbox', { name: 'Password *' }).fill('secret');
  await page.getByRole('button', { name: 'Login' }).click();
  await page.getByTestId('user-dropdown-button').click();
  await page.getByRole('button', { name: 'My Account' }).click();
  await expect(page.locator('input[name="name"]')).toHaveValue('ducxinh001');
  await page.locator('input[name="email"]').click();
  await expect(page.locator('input[name="email"]')).toHaveValue('ducxinh001@yopmail.com');
});