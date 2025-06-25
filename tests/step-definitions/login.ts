import { Given, Then, When } from "@cucumber/cucumber";
import { Browser, Page, chromium, expect } from "@playwright/test";
import { LoginPage } from "../../pages/loginPage";

let browser: Browser;
let page: Page;
let loginPage: LoginPage;

Given('A web browser is at the login page', async function () {
  browser = await chromium.launch();
  page = await browser.newPage();
  loginPage = new LoginPage(page);
  await loginPage.goto();
});

When('A user enters the username {string}, the password {string}, and clicks on the login button', async function (username: string, password: string) {
  await loginPage.login(username, password);
});
Then('The url will contains the Welcome to My Page', async function () {
  await expect(page).toHaveURL('http://localhost:3000/mypage');
});

When('Login with empty credentials should show error messages', async function () {
  await loginPage.login('', '');
});
Then('I should not be logged in and I should see the error message for empty credentials', async function () {
  await expect(page.locator('text=Invalid email')).toBeVisible();
  await expect(page.locator('text=String must contain at least 6 character(s)')).toBeVisible();
  await browser.close();
});

When('Login with invalid credentials should show error messages', async function () {
  await loginPage.login('invalid@example.com', 'wrongpassword');
});
Then('I should not be logged in and I should see the error message for invalid credentials', async function () {
  await expect(page.locator('text=Invalid email or password')).toBeVisible();
  // await browser.close();
});