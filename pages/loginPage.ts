import { expect, Locator, Page } from "@playwright/test";
import { BasePage } from "./base/BasePage";

export class LoginPage extends BasePage {
  private usernameInput: Locator;
  private passwordInput: Locator;
  private loginButton: Locator;
  private errorMessage: Locator;

  constructor(page: Page) {
    super(page);

    // Initialize locators
    this.usernameInput = this.page.getByRole("textbox", { name: "email" });
    this.passwordInput = this.page.getByRole("textbox", { name: "password" });
    this.loginButton = this.page.getByRole("button", { name: "Login" });
    this.errorMessage = this.page.locator('[aria-invalid="true"]');
    // private passwordInput = this.page.locator('password');
    // private loginButton = this.page.locator('button[type="submit"]');
  }

  /**
   * Navigate to login page
   */
  async navigateToPage(): Promise<void> {
    await this.navigateTo(`${this.baseUrl}/login`);
    await this.waitForLoginFormToLoad();
  }

  /**
   * Wait for login form to be fully loaded
   */
  async waitForLoginFormToLoad(): Promise<void> {
    await this.waitForElement(this.usernameInput);
    await this.waitForElement(this.passwordInput);
    await this.waitForElement(this.loginButton);
  }

  async goto() {
    await this.navigateTo("/login");
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async waitForLoginSuccess() {
    await this.waitForElementToHide(this.loginButton);
  }

  async assertErrorVisible() {
    await expect(this.errorMessage).toBeVisible();
  }
}
