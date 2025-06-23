import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/loginPage';
import loginData from '../data/auth/loginData.json';

test.describe('Login Tests - Data Driven', () => {
  for (const data of loginData) {
    test(`Login with ${data.username} expects ${data.expected}`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(data.username, data.password);
      
      if (data.expected === 'success') {
        await loginPage.waitForLoginSuccess()
        await expect(page).toHaveURL(loginPage.resolveUrl('/'));
      } else {
        await loginPage.assertErrorVisible();
      }
    });
  }
});
