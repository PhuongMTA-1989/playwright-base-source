import { expect, test } from '@playwright/test';

test.use({
  video: {
    mode: 'on',
    size: { width: 1280, height: 720 }, // Optional size
  },
});

test('record login test flow', async ({ page }) => {
  await page.goto('https://dummy-demo-njndex.web.app/');

  await new Promise(r => setTimeout(r, 1000));
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/login/);
  
  await new Promise(r => setTimeout(r, 1000));
  await page.getByRole('link', { name: 'Sign up' }).click();
  await expect(page).toHaveURL(/signup/);
  await new Promise(r => setTimeout(r, 1000));
});
