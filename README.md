# Playwright Automation Framework

A modern, scalable Playwright automation testing framework

## 🎯 Features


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
│   └── DataGeneratorService.ts
├── fixtures/           # Test fixtures
│   ├── index.ts
│   └── auth.fixture.ts
├── tests/              # Test suites
│   └── auth/
│       ├── login.spec.ts
│       └── signup.spec.ts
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
cd high-performer-automation-test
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

## 🧪 Running Tests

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

## 📊 View Test Reports

```bash
npm run report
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

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Environment (local, staging, production)
TEST_ENV=staging

# Base URL
BASE_URL=https://dummy-demo-njndex.web.app

# Logging Level (DEBUG, INFO, WARN, ERROR)
LOG_LEVEL=INFO
```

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

## 📦 Dependencies

### Production Dependencies
- `dotenv` - Environment variable management

### Development Dependencies
- `@playwright/test` - Playwright testing framework
- `@types/node` - Node.js type definitions
- `typescript` - TypeScript compiler
- `ts-node` - TypeScript execution
- `prettier` - Code formatting

## 🤝 Contributing

When contributing:
1. Follow existing code structure
2. Add appropriate tests
3. Update documentation
4. Use meaningful commit messages

## 📄 License

MIT License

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
