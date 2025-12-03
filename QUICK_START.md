# Quick Start Guide
Get started with the refactored Playwright automation framework in 5 minutes!

## Tip
- Cheatsheet: [https://cheatsheets.njndex.com/cheatsheets/playwright](https://cheatsheets.njndex.com/cheatsheets/playwright)

## 🚀 Getting Started
### Prerequisites
- **Node.js** (v20 or later)
- **npm**

### Installation
1. **Clone or navigate to the project directory:**
```bash
cd kz-playwright-automation-template
```

2. **Install dependencies:**
```bash
npm install
```
 
3. **Install Playwright browsers:**
```bash
npm run install:chromium
# or install all browsers
npm run install:browsers
```
Read more: [https://playwright.dev/docs/browsers](https://playwright.dev/docs/browsers)


## 🚀 Quick Setup

### 1. View the New Structure

```bash
# View the src directory
ls -la src/

# Expected structure:
# config/    - Configuration files
# core/      - Base classes and actions
# pages/     - Page objects
# services/  - Business logic
# fixtures/  - Test fixtures
# tests/     - Test files
# types/     - Type definitions
# utils/     - Utilities
```

### 2. Environment Variables
Create `.env` file in the project root:

```bash
cp .env.example .env
```

### 3. Run Example Tests(E2E) 

```bash
# Run all tests
npx playwright test
# Run with debug
npx playwright test --debug
# Run with UI
npx playwright test --ui
# Run in headed mode
npx playwright test --headed
# Run tests matching a pattern
npx playwright test --grep "Logout Tests" --headed


# Available e2e test
npx playwright test e2e --headed
npx playwright test e2e/form/form.spec.ts  --headed
npx playwright test e2e/auth/signup.spec.ts  --headed
npx playwright test e2e/auth/login.spec.ts  --headed
npx playwright test e2e/cart/cart.spec.ts  --headed
npx playwright test e2e/order/orders.spec.ts  --headed
npx playwright test e2e/post/post-flow.spec.ts  --headed


# Annotations
npx playwright test --grep @regression
npx playwright test --grep @smoke

# OR
npx playwright test e2e --headed --grep @regression
npx playwright test api --grep @regression

# OR
npx playwright test e2e --headed --grep @demo
npx playwright test api --grep @demo
```
If failed, try this command:
```bash
rm .auth/user.json
```
#### Clean Test results
```bash
rm -rf test-results/videos/*.webm
```

### 4. View Test Results
 
```bash
npm run report

# Open HTML report
npx playwright show-report test-results/html-report

# View test artifacts
ls -la test-results/artifacts/
```


### 5. Run Example Tests(API)
```bash
# Run all API tests
npx playwright test api

npx playwright test api/auth
npx playwright test api/post
npx playwright test api/post -g 'should create a new post via API'
```


## 🔐 Authentication Setup

The framework automatically handles authentication setup and caching:

### Smart Authentication Caching

- Authentication state is saved to `.auth/user.json` after first login
- Subsequent test runs **skip login** if valid auth file exists
- This significantly speeds up test execution

### Force Re-authentication

To force a new login (e.g., after account changes):

```bash
# Force re-authentication
FORCE_REAUTH=true npx playwright test

# Or set in .env file
echo "FORCE_REAUTH=true" >> .env
```

### Clear Authentication

To clear saved authentication and force new login:

```bash
# Remove auth file
rm -rf .auth/user.json

# Next test run will perform fresh login
npx playwright test
```

### Benefits
- 🚀 Faster test execution (no repeated logins)
- 💰 Reduced API calls
- ⚡ Better CI/CD performance

## 📝 Write Your First Test

### Code gen

```bash
npx playwright codegen https://dummy-demo-njndex.web.app
# Save to file
npx playwright codegen https://dummy-demo-njndex.web.app --output=src/tests/generated.spec.ts
# Save to file and load auth storage
npx playwright codegen https://dummy-demo-njndex.web.app --output=src/tests/generated.spec.ts --load-storage .auth/user.json
```

### Example 1: Simple Login Test

Create `src/tests/my-test.spec.ts`:

```typescript
import { test, expect } from '../fixtures';
import { logger } from '../utils/Logger';

test('my first login test', async ({ authService, testUser }) => {
  logger.step('Login with auto-generated user');
  
  // Signup first
  await authService.signup({
    email: testUser.email,
    password: testUser.password,
  });
  
  // Verify
  const isAuthenticated = await authService.verifyAuthentication();
  expect(isAuthenticated).toBeTruthy();
  
  logger.info('Test completed!');
});
```

Run it:
```bash
npx playwright test src/tests/my-test.spec.ts
```

### Example 2: Using Page Objects

```typescript
import { test, expect } from '../fixtures';

test('login with page object', async ({ loginPage, testUser }) => {
  // Navigate to login page
  await loginPage.navigateToPage();
  
  // Fill and submit 
  await loginPage.fillLoginForm(testUser.email, testUser.password);
  await loginPage.submitLogin();
  
  // Verify
  await loginPage.waitForLoginSuccess();
  expect(await loginPage.isOnLoginPage()).toBeFalsy();
});
```


## 🎯 Common Use Cases

### Use Case 1: Generate Test Data

```typescript
import { DataGeneratorService } from '../services/DataGeneratorService';

// Generate user
const user = DataGeneratorService.generateUserCredentials();

// Generate email
const email = DataGeneratorService.generateEmail();

// Generate password
const password = DataGeneratorService.generatePassword(16);

// Generate address
const address = DataGeneratorService.generateAddress();

// Generate invalid email (for negative testing)
const invalidEmail = DataGeneratorService.generateInvalidEmail();
```

### Use Case 2: Use Logger

```typescript
import { logger } from '../utils/Logger';

// Log steps
logger.step('Navigate to login page');

// Log info
logger.info('User logged in', { email: user.email });

// Log warnings
logger.warn('Slow response time');

// Log errors
logger.error('Login failed', error);

// Test lifecycle
logger.testStart('My Test');
logger.testEnd('My Test', 'passed');
```


### Use Case 4: Save Test Data

```typescript
import { StorageHelper } from '../utils/StorageHelper';

// Save user credentials
StorageHelper.saveUserCredentials('my-test', credentials);

// Save test result
StorageHelper.saveTestResult({
  testName: 'my-test',
  timestamp: new Date().toISOString(),
  status: 'passed',
  userCredentials: credentials,
});

// Read saved data
const savedUser = StorageHelper.getLatestCredentials('my-test');
```

### Use Case 5: Use Constants

```typescript
import { ROUTES, TIMEOUTS, ERROR_MESSAGES } from '../config/constants';

// Navigate using routes
await page.goto(ROUTES.LOGIN);
await page.goto(ROUTES.SIGNUP);

// Use timeouts
await page.waitForTimeout(TIMEOUTS.SHORT);

// Check error messages
const error = await page.locator('.error').textContent();
expect(error).toContain(ERROR_MESSAGES.INVALID_EMAIL);
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:
 
```bash
# Environment (local, staging, production)
TEST_ENV=staging

# Base URL
BASE_URL=https://dummy-demo-njndex.web.app
API_URL=https://api.demo.ducxinh.com

# Logging Level (DEBUG, INFO, WARN, ERROR)
LOG_LEVEL=INFO

# Test User Credentials (optional, defaults provided)
TEST_USER_NAME="Test User 001"
TEST_USER_EMAIL=user001@user.com
TEST_USER_PASSWORD=secret
```

**Note**: Test user credentials are now loaded from environment variables for better security. If not specified, default values will be used.

### Use Configuration

```typescript
import { env } from '../config/environment.config';

console.log('Base URL:', env.baseUrl);
console.log('Timeout:', env.timeout.default);
console.log('Retries:', env.retries);
```

### Playwright Configuration

The framework uses `playwright.config.ts` for Playwright-specific settings. Key configurations:

- **Test directory**: `src/tests`
- **Browsers**: Chrome, Firefox, Safari
- **Retries**: Configurable per environment
- **Workers**: Parallel test execution
- **Reports**: HTML, JSON, JUnit



## 📚 Available Fixtures

```typescript
// Import fixtures
import { test, expect } from '../fixtures';

test('use fixtures', async ({
  // Page fixtures
  loginPage,      // LoginPage instance
  signupPage,     // SignupPage instance
  
  // Service fixtures
  authService,    // AuthService instance
  dataGenerator,  // DataGeneratorService class
  
  // Data fixtures
  testUser,       // Auto-generated UserCredentials
  authenticatedPage, // Pre-authenticated Page
}) => {
  // Your test code
});
```

## 🎨 Project Structure Quick Reference

```
src/
├── config/
│   ├── environment.config.ts  → env configuration
│   └── constants.ts           → app constants
├── core/
│   ├── base/BasePage.ts       → base page class
│   └── actions/
│       ├── ElementActions.ts  → element interactions
│       └── WaitActions.ts     → wait strategies
├── pages/
│   ├── LoginPage.ts           → login page object
│   └── SignupPage.ts          → signup page object
├── services/
│   ├── AuthService.ts         → auth business logic
│   └── DataGeneratorService.ts → data generation
├── fixtures/
│   ├── index.ts               → main fixtures
│   └── auth.fixture.ts        → auth fixtures
├── tests/
│   └── auth/
│       ├── login.spec.ts      → login tests
│       └── signup.spec.ts     → signup tests
├── types/
│   └── index.ts               → type definitions
└── utils/
    ├── Logger.ts              → logging
    └── StorageHelper.ts       → data storage
```

## 🔍 Debugging Tips

### Run Single Test
```bash
npx playwright test src/tests/auth/login.spec.ts --headed --debug
```

### Enable Debug Logging
```bash
LOG_LEVEL=DEBUG npx playwright test
```

### Take Screenshots
```typescript
await loginPage.takeScreenshot('login-page');
```

### View Traces
```bash
npx playwright show-trace test-results/artifacts/trace.zip
```


## ✅ Checklist for Your First Test

- [ ] Read this Quick Start guide
- [ ] Run example tests
- [ ] Create your test file
- [ ] Import fixtures
- [ ] Write test using fixtures
- [ ] Run your test
- [ ] View test report
- [ ] Check test artifacts

## 🎉 You're Ready!

You now know how to:
- ✅ Run tests
- ✅ Use fixtures
- ✅ Generate test data
- ✅ Use page objects
- ✅ Use services
- ✅ Log messages
- ✅ Save test data

Start writing tests! 🚀

## 💡 Pro Tips

1. **Use fixtures** - They handle setup/teardown automatically
2. **Use services** - Keep business logic out of tests
3. **Use logger** - Better debugging with structured logs
4. **Use testUser fixture** - Auto-generated unique users
5. **Use authenticatedPage** - Skip login in tests that need auth
6. **Use constants** - Avoid hardcoding values
7. **Read the docs** - Check README.md for details


## 🆘 Troubleshooting

### Tests failing to run?
```bash
# Reinstall dependencies
npm install

# Install browsers
npm run install:browsers

# Check TypeScript
npm run typecheck
```

### Browser not found?
```bash
npm run install:chromium
```

### Type errors?
```bash
npm run typecheck
```

## 📞 Support

For help:
1. Contact CTO XinhND

