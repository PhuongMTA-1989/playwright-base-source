import { expect, test } from "@playwright/test";
import { DataHelper, TestData } from "../../../utils/data-helper";

test.use({
  video: {
    mode: "on",
    size: { width: 1280, height: 720 }, // Optional size
  },
});

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const debugPending = async () => {
  const DEBUG_MODE = false;
  if (DEBUG_MODE) {
    await sleep(1000 * 0.5); // Wait for 10 seconds to debug pending state
  }
};

// Test data variables - now using DataHelper
const TEST_DATA: TestData = DataHelper.createTestData();

test("Test flow Signup and Order", async ({ page }) => {
  // Generate dynamic user data for this test run
  const userData = TEST_DATA.userCredentials;
  console.log("User Data:", userData);

  // Save user credentials at the start of the test
  const credentialsPath = DataHelper.saveUserCredentials(
    "main-flow-order",
    userData
  );
  console.log(`User credentials saved to: ${credentialsPath}`);
  const quantityOrdered = 1; // Define the quantity ordered for the test
  let currentProductStock = 0; // Initialize current product stock

  try {
    await page.goto(TEST_DATA.baseUrl);
    //  === Signup ===
    console.log("Starting signup process...");
    await debugPending();
    await page.getByRole("button", { name: "Sign in" }).click();

    await debugPending();
    await page.getByRole("link", { name: "Sign up" }).click();
    await page.getByRole("textbox", { name: "Name *" }).fill(userData.username);
    await page.getByRole("textbox", { name: "Email *" }).fill(userData.email);
    await page
      .getByRole("textbox", { name: "Password *", exact: true })
      .fill(TEST_DATA.password);
    await page
      .getByRole("textbox", { name: "Confirm Password *" })
      .fill(TEST_DATA.password);

    await debugPending();
    await page.getByRole("button", { name: "Sign up" }).click();
    await page
      .getByRole("button", { name: "Sign up" })
      .waitFor({ state: "hidden" });
    //  === Signup@assert ===
    await expect(
      page.getByRole("main").locator('input[type="text"]')
    ).toHaveValue(userData.username);
    await expect(page.locator('input[type="email"]')).toHaveValue(
      userData.email
    );
    
    //  === Logout ===
    await debugPending();
    await page.getByRole("button", { name: "ducxinh" }).click();
    await page.getByRole("menuitem", { name: "Logout" }).click();
    await page
      .getByRole("menuitem", { name: "Logout" })
      .waitFor({ state: "hidden" });
    console.log("Starting login process...");
    
    //  === Login ===
    await debugPending();
    await page.getByRole("textbox", { name: "Email *" }).click();
    await page.getByRole("textbox", { name: "Email *" }).fill(userData.email);
    await page.getByRole("textbox", { name: "Email *" }).press("Tab");
    await page
      .getByRole("textbox", { name: "Password *" })
      .fill(TEST_DATA.password);
    await page.getByRole("button", { name: "Login" }).click();
    await page
      .getByRole("button", { name: "Login" })
      .waitFor({ state: "hidden" });
    console.log("Starting Check account Display process...");
    
    //  === Go to account ===
    await debugPending();
    await page.getByRole("button", { name: "ducxinh" }).click();
    await page.getByRole("button", { name: "My Account" }).click();
    await page
      .getByRole("button", { name: "My Account" })
      .waitFor({ state: "hidden" });
    //  === Login@assert display auth information ===
    await expect(
      page.getByRole("main").locator('input[type="text"]')
    ).toHaveValue(userData.username);
    await expect(page.locator('input[type="email"]')).toHaveValue(
      userData.email
    );
    //  === Continue Shopping ===
    console.log("Starting Continuing shopping...");
    await debugPending();
    await page.getByRole("link").filter({ hasText: /^$/ }).nth(1).click();
    await page.getByRole("button", { name: "Continue Shopping" }).click();
    await page
      .getByRole("button", { name: "Continue Shopping" })
      .waitFor({ state: "hidden" });
    //  === Continue Shopping Choose Product ===
    const productStock = await page.getByTestId(
      `product-stock-${TEST_DATA.productId}`
    );
    const productStockText = await productStock.innerText();
    currentProductStock = Number(
      productStockText.replace("items available", "").trim()
    );
    console.log(`Current product stock: ${currentProductStock}`);
    // Goto product page
    await debugPending();
    await page.getByTestId(`product-card-${TEST_DATA.productId}`).click();
    //  === Continue Shopping Add to Cart ===
    // Default is 1
    await Array.from({ length: quantityOrdered - 1 }).forEach(async () => {
      await page.getByTestId("quantity-increase-button").click();
    });
    
    // Add to Cart
    await debugPending();
    await page.getByRole("button", { name: "Add to Cart" }).click();
    await page
      .getByRole("banner")
      .getByRole("link")
      .filter({ hasText: /^$/ })
      .nth(1)
      .click();
    // go to cart
    await page.getByTestId("cart-link").click();
    console.log("Starting Checkout process...");
    await debugPending();
    await page.getByRole("button", { name: "Proceed to Checkout" }).click();
    await page.getByRole("button", { name: "Proceed to Checkout" }).waitFor({
      state: "hidden",
    });

    console.log("Starting Proceed to Checkout process...");
    await page.getByRole("button", { name: "Select Address" }).click();
    await page
      .getByRole("textbox", { name: "Full Name" })
      .fill(TEST_DATA.fullName);
    await page.getByRole("textbox", { name: "Full Name" }).press("Tab");
    await page.getByRole("textbox", { name: "Phone" }).fill(TEST_DATA.phone);
    await page.getByRole("textbox", { name: "Phone" }).press("Tab");
    await page.getByRole("textbox", { name: "City" }).fill(TEST_DATA.city);
    await page.getByRole("textbox", { name: "City" }).press("Tab");
    await page.getByRole("textbox", { name: "State" }).fill(TEST_DATA.state);
    await page.getByRole("textbox", { name: "State" }).press("Tab");
    await page
      .getByRole("textbox", { name: "Postal Code" })
      .fill(TEST_DATA.postalCode);
    await page.getByRole("textbox", { name: "Postal Code" }).press("Tab");
    await page
      .getByRole("textbox", { name: "Address Line 1" })
      .fill(TEST_DATA.addressLine1);
    await page
      .getByRole("checkbox", { name: "Set as default address" })
      .check();
    await debugPending();
    await page.getByRole("button", { name: "Save Address" }).click();
    await page.getByRole("radio", { name: "Cash on Delivery" }).click();
    await debugPending();
    await page.getByRole("button", { name: "Place Order" }).click();
    await page
      .getByRole("button", { name: "Place Order" })
      .waitFor({ state: "hidden" });

    console.log("Starting Proceed View Order...");
    await debugPending();
    await page.getByRole("button", { name: "View Orders" }).click();
    await page.getByRole("cell", { name: "Jun 23," }).click();
    await page.getByText("Pending").first().click();

    console.log("Starting Proceed View Order Detail...");
    await debugPending();
    await page.getByRole("button", { name: "View Details" }).click();
    await page
      .getByRole("button", { name: "View Details" })
      .waitFor({ state: "hidden" });
    await expect(
      page.getByRole("button", { name: "Back to Orders" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: TEST_DATA.productName })
    ).toBeVisible();
    await page.screenshot({ path: "order-details.png" });
    await expect(page.getByText(`x${quantityOrdered}`)).toBeVisible();
    await expect(page.getByText("Order Placed")).toBeVisible();
    await debugPending();

    // reload page to check if order is placed
    await page.reload(); // Bug in React -> Should Fix.
    await page.goto(TEST_DATA.baseUrl + "ecommerce");
    await expect(page.getByTestId("featured-products-title")).toBeVisible();

    // Check Product stock after order
    const productStock2 = await page.getByTestId(
      `product-stock-${TEST_DATA.productId}`
    );
    const productStock2Text = await productStock2.innerText();
    const productStockQtyActual = currentProductStock - quantityOrdered;
    console.log(
      `Product stock after order: ${productStockQtyActual} items available`
    );
    await expect(productStock2Text).toContain(
      `${productStockQtyActual} items available`
    );

    // Save test result data on successful completion
    const resultPath = DataHelper.saveTestData(
      "main-flow-order",
      TEST_DATA,
      "passed"
    );
    console.log(`Test result saved to: ${resultPath}`);

    /**
     * Next:
     * 1. open account data/auth/results/main-flow-order_credentials.json
     * 1. Login and check
     *
     */
  } catch (error) {
    // Save test result data on failure
    const resultPath = DataHelper.saveTestData(
      "main-flow-order",
      TEST_DATA,
      "failed"
    );
    console.log(`Test result saved to: ${resultPath}`);
    console.error("Test failed:", error);
    throw error;
  }
});
