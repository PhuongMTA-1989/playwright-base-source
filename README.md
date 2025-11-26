# Playwright Automation Framework

Playwright automation testing framework

## Tip
- Cheatsheet: [https://cheatsheets.njndex.com/cheatsheets/playwright](https://cheatsheets.njndex.com/cheatsheets/playwright)

## 📁 Project Structure

```
src/
├── config/              # Configuration management
│   ├── environment.config.ts
│   └── constants.ts
├── core/                # Framework core components
│   ├── base/BasePage.ts
│   └── actions/
│       ├── ElementActions.ts
│       └── WaitActions.ts
├── pages/              # Page Object Models
│   ├── LoginPage.ts
│   └── SignupPage.ts
├── services/           # Business logic services
│   ├── AuthService.ts
│   ├── ApiAuthService.ts
│   └── DataGeneratorService.ts
├── fixtures/           # Test fixtures
│   ├── index.ts
│   └── auth.fixture.ts
├── tests/              # Test suites
│   ├── api/            # API tests
│   │   ├── auth-api.spec.ts
│   │   └── post-api.spec.ts
│   ├── auth/
│   │   ├── login.spec.ts
│   │   └── signup.spec.ts
│   └── post/           # E2E post tests
│       └── post-flow.spec.ts
├── types/              # TypeScript type definitions
│   └── index.ts
└── utils/              # Utility functions
    ├── Logger.ts
    └── StorageHelper.ts
```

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

4. Set Environment Variables
Create `.env` file in the project root:

```bash
cp .env.example .env
```


## Running Tests

### Run All Tests
```bash
npm test
```

### Run Specific Test Suite
```bash
# Auth tests only
npm run test:auth

# Login tests only 
npm run test:login

# Signup tests only
npm run test:signup

# API tests only
npm run test:api

# Authentication API tests
npm run test:api:auth

# Post API tests only
npm run test:api:post

# Post E2E tests only
npm run test:post:e2e

# All post tests (API + E2E)
npm run test:post

# Run specific test
# Option 1: Using grep pattern (test name)
npm test -- --grep "should signup successfully with valid credentials"
npm test -- --grep "should show error with invalid email format"
# Option 2: Using grep with partial match
npm test -- --grep "signup successfully"
```

### Run Tests in Headed Mode
```bash
npm run test:headed
```

### Run Tests with Debug Mode
```bash
npm run test:debug
```

### Run Tests with UI Mode
```bash
npm run test:ui
```

### Run Tests in Specific Browser
```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

### Run Tests for CI/CD
```bash
npm run test:ci
```

### Demo
```bash
npx playwright test src/tests/auth/signup.spec.ts
npx playwright test src/tests/auth/signup.spec.ts --ui
npx playwright test src/tests/auth/signup.spec.ts --headed
```

## 📊 View Test Reports

```bash
npm run report

npx playwright show-report test-results/html-report
```

## Code gen

```bash
npx playwright codegen https://dummy-demo-njndex.web.app
npx playwright codegen https://dummy-demo-njndex.web.app --output=src/tests/generated.spec.ts

```
## 🛠️ Available Scripts

| Script | Description |
|--------|-------------|
| `npm test` | Run all tests |
| `npm run test:headed` | Run tests with browser UI visible |
| `npm run test:debug` | Run tests in debug mode |
| `npm run test:ui` | Run tests with Playwright UI mode |
| `npm run test:auth` | Run authentication tests only |
| `npm run test:login` | Run login tests only |
| `npm run test:signup` | Run signup tests only |
| `npm run test:api` | Run all API tests |
| `npm run test:api:auth` | Run authentication API tests |
| `npm run test:api:post` | Run post API tests only |
| `npm run test:post` | Run all post tests (API + E2E) |
| `npm run test:post:e2e` | Run post E2E tests only |
| `npm run test:chromium` | Run tests in Chromium only |
| `npm run test:firefox` | Run tests in Firefox only |
| `npm run test:webkit` | Run tests in WebKit only |
| `npm run test:ci` | Run tests with CI/CD reporters |
| `npm run report` | Open HTML test report |
| `npm run install:browsers` | Install all Playwright browsers |
| `npm run install:chromium` | Install Chromium only |
| `npm run clean` | Clean test results and reports |
| `npm run typecheck` | Check TypeScript types |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check code formatting |

## 🔌 API Testing

The framework includes comprehensive API tests following [Playwright's best practices](https://playwright.dev/docs/api-testing):

### API Test Features

- ✅ **Authentication** - Login, token management, security testing
- ✅ **Full CRUD Operations** - Create, Read, Update, Delete
- ✅ **Search & Filter** - Query parameters, category/status filters
- ✅ **Data Validation** - Required fields, enum validation, error handling
- ✅ **Security Testing** - SQL injection, XSS protection
- ✅ **Fast Execution** - No browser overhead
- ✅ **Complete Coverage** - All API endpoints tested

### Running API Tests

```bash
# Run all API tests
npm run test:api

# Run authentication tests
npm run test:api:auth

# Run post API tests
npm run test:api:post

# Run with UI mode
npm run test:api -- --ui

# Run with debug
npm run test:api -- --debug
```

### API Configuration

The framework uses proper API authentication with Bearer tokens:

```typescript
// Automated authentication via ApiAuthService
const authToken = await ApiAuthService.login({
  email: env.testUser.email,
  password: env.testUser.password,
})

// Authenticated API context
const apiContext = await playwright.request.newContext({
  baseURL: env.apiUrl,
  extraHTTPHeaders: {
    'Authorization': `Bearer ${authToken}`,
  },
})
```

### API vs E2E Tests

| Type | Speed | Coverage | Use Case |
|------|-------|----------|----------|
| **API** | ⚡ Fast | Backend logic | Data validation, CRUD operations, Auth |
| **E2E** | 🐢 Slower | Full UI flow | User workflows, visual validation |

📚 **See detailed documentation:** [src/tests/api/README.md](src/tests/api/README.md)

## Test Result
Check folder test-results: 
- `test-results/videos`: video of the test
- `test-results/html-report`: html report of the test
- `test-results/data`: data of the test
- `test-results/artifacts`: artifacts of the test

## 📝 Writing Tests

### Basic Test Example

```typescript
import { test, expect } from '../../fixtures'
import { logger } from '../../utils/Logger'

test('my first test', async ({ loginPage, testUser }) => {
  logger.step('Navigate to login page')
  await loginPage.navigateToPage()
  
  logger.step('Fill login form')
  await loginPage.fillLoginForm(testUser.email, testUser.password)
  
  logger.step('Submit login')
  await loginPage.submitLogin()
  
  logger.step('Verify login success')
  await loginPage.waitForLoginSuccess()
})
```

### Using Fixtures

```typescript
import { test, expect } from '../../fixtures'

test('login test', async ({ 
  loginPage,      // LoginPage instance
  authService,    // AuthService instance
  testUser,       // Auto-generated user credentials
}) => {
  // Your test code here
})
```

### Using Pre-Authenticated Session

```typescript
import { test, expect } from '../../fixtures'

test('protected page test', async ({ authenticatedPage, authService }) => {
  // User is already logged in
  await authenticatedPage.goto('/dashboard')
  
  // Verify authentication
  const isAuth = await authService.verifyAuthentication()
  expect(isAuth).toBeTruthy()
})
```

### Authentication Caching ⚡

The framework automatically caches authentication state for faster test execution:

**How it works:**
- First test run: Performs login and saves auth state to `.auth/user.json`
- Subsequent runs: Reuses cached auth state (skips login) ✨
- Validation: Checks if auth file exists and contains valid data

**Force re-authentication:**
```bash
# Force fresh login (e.g., after password change)
FORCE_REAUTH=true npx playwright test

# Or clear auth cache manually
rm -rf .auth/user.json
```

**Benefits:**
- 🚀 Faster test execution (no repeated logins)
- 💰 Reduced API calls
- ⚡ Better CI/CD performance

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:
 
```env
# Environment (local, staging, production)
TEST_ENV=staging

# Base URL
BASE_URL=https://dummy-demo-njndex.web.app
API_URL=https://api.demo.ducxinh.com/api/v1

# Logging Level (DEBUG, INFO, WARN, ERROR)
LOG_LEVEL=INFO

# Test User Credentials (optional, defaults provided)
TEST_USER_NAME="Test User 001"
TEST_USER_EMAIL=user001@user.com
TEST_USER_PASSWORD=secret
```

**Note**: Test user credentials are now loaded from environment variables for better security. If not specified, default values will be used.

### Playwright Configuration

The framework uses `playwright.config.ts` for Playwright-specific settings. Key configurations:

- **Test directory**: `src/tests`
- **Browsers**: Chrome, Firefox, Safari
- **Retries**: Configurable per environment
- **Workers**: Parallel test execution
- **Reports**: HTML, JSON, JUnit

## 📚 Documentation

For detailed documentation, check these files:

- **[OVERVIEW.md](docs/overview.md)** - Overview of the project

## 🎓 Key Concepts

### Page Object Model (POM)
Pages are organized as classes that encapsulate page elements and actions:
```typescript
export class LoginPage extends BasePage {
  async login(email: string, password: string): Promise<void> {
    await this.fillLoginForm(email, password)
    await this.submitLogin()
  }
}
```

### Service Layer
Business logic is separated into services:
```typescript
export class AuthService {
  async login(credentials: LoginCredentials): Promise<AuthState> {
    // Complete login workflow
  }
}
```

### Fixtures
Automatic setup and dependency injection:
```typescript
test('example', async ({ loginPage, authService, testUser }) => {
  // All dependencies are automatically initialized
})
```

## 🔍 Type Safety

The framework provides complete type definitions:
- User credentials and profiles
- Authentication state
- Test data structures
- Page load states
- Configuration interfaces


## 🤝 Contributing

When contributing:
1. Follow existing code structure
2. Add appropriate tests
3. Update documentation
4. Use meaningful commit messages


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
