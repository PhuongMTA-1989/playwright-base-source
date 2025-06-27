# Playwright Automation with TypeScript

## Overview
This repository contains a Playwright automation project using TypeScript. It includes a basic setup for running tests, with configurations for different environments and a sample test case.

## Getting Started
### Prerequisites
- Node.js (v14 or later)
- npm
- TypeScript

### Installation
1. Clone the repository:
```bash
git clone https://github.com/your-username/playwright-automation-ts.git
```
1. Navigate to the project directory:
```bash
cd playwright-automation-ts
```
1. Install the dependencies:
```bash
npm install
```

## Run test with Playwright
```bash
npm run test
```

## Run test with Cucumber
```bash
# Default headless mode (fastest)
npm run test

# UI mode for debugging
npm run test:debug

# Run specific test categories
npm run test:smoke      # Smoke tests only
npm run test:positive   # Positive scenarios
npm run test:negative   # Negative scenarios

# Run with custom tags
npm run cucumber:headless -- --tags "@positive and @smoke"
npm run cucumber:headless -- --tags "@login" --fail-fast
```

## CI/CD Pipeline

This project includes a comprehensive CI/CD pipeline using GitHub Actions:

### 🚀 **Workflows**

1. **Main CI Pipeline** (`.github/workflows/ci.yml`)
   - Runs on push to `main`/`develop` and pull requests
   - Tests on multiple Node.js versions (18.x, 20.x)
   - Supports manual trigger with custom test tags
   - Uploads test artifacts and screenshots
   - Deploys test reports to GitHub Pages

2. **PR Checks** (`.github/workflows/pr-checks.yml`)
   - Quick validation for pull requests
   - Runs smoke tests only
   - Security scanning with npm audit

3. **Release Pipeline** (`.github/workflows/release.yml`)
   - Triggered on version tags or manual dispatch
   - Full test suite execution
   - Automated release creation with test reports

### 🏃‍♂️ **Trigger Types**

| Event | Tests Run | Environment |
|-------|-----------|-------------|
| Push to `main`/`develop` | All tests | Staging |
| Pull Request | Smoke tests (`@smoke`) | Staging |
| Manual Trigger | Custom tags | Configurable |
| Release Tag | All tests | Production |

### 📊 **Test Reports**

- Test results are automatically uploaded as artifacts
- Failed test screenshots are preserved for debugging
- HTML reports available in GitHub Pages (main branch)
- PR comments include test summary

### 🔧 **Setup Instructions**

1. **Enable GitHub Pages:**
   - Go to Repository Settings → Pages
   - Set source to "GitHub Actions"

2. **Configure Secrets (if needed):**
   ```bash
   # No secrets required for basic setup
   # Add BASE_URL as repository variable if different environments needed
   ```

3. **Branch Protection:**
   - Require PR reviews
   - Require status checks to pass
   - Include "Run Playwright + Cucumber Tests" in required checks

### 🏷️ **Manual Test Execution**

You can manually trigger tests with specific parameters:

1. Go to **Actions** → **CI/CD Pipeline**
2. Click **Run workflow**
3. Specify:
   - Test tags (e.g., `@smoke`, `@positive and @login`)
   - Environment (`staging` or `production`)

### 📈 **Monitoring**

- **Dependabot**: Automated dependency updates
- **Security**: npm audit on every PR
- **Quality**: Multi-version Node.js testing
- **Artifacts**: 7-day retention for test results

### 🎯 **Best Practices Implemented**

- ✅ Fail-fast strategy for quick feedback
- ✅ Parallel execution across Node.js versions
- ✅ Conditional test execution based on trigger
- ✅ Comprehensive artifact collection
- ✅ Automated deployment of reports
- ✅ Security scanning integration