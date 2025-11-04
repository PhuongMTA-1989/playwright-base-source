import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://dummy-demo-njndex.web.app/');
});