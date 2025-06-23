import { Locator, Page } from "@playwright/test";

export abstract class BasePage {
  readonly page: Page;
  protected baseUrl: string;

  constructor(page: Page) {
    this.page = page;
    this.baseUrl = process.env.BASE_URL || "https://dummy-demo-njndex.web.app/";
  }

  getBaseUrl(): string {
    return this.baseUrl;
  }

  resolveUrl(path = ''): string {
    return path.startsWith('http') ? path : `${this.baseUrl}${path.startsWith('/') ? path.slice(1) : path}`;
  }

  async navigateTo(path: string): Promise<void> {
    const fullUrl = path.startsWith('http') ? path : `${this.baseUrl}${path.startsWith('/') ? path.slice(1) : path}`;
    await this.page.goto(fullUrl);
    await this.waitForPageLoad();
  }

  async getPageTitle(): Promise<string> {
    return await this.page.title();
  }

  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState("domcontentloaded");
    await this.page.waitForLoadState("networkidle");
  }

  /**
   * Navigate to the page's default URL
   */
  abstract navigateToPage(): Promise<void>;

  /**
   * Wait for element to be visible
   */
  async waitForElement(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: "visible", timeout });
  }

  /**
   * Wait for element to be hidden
   */
  async waitForElementToHide(locator: Locator, timeout = 10000): Promise<void> {
    await locator.waitFor({ state: 'hidden', timeout });
  }

  // Add other common methods here
}
