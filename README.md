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
npm run test:init && HEADLESS=false npm run cucumber -- --tags "@signup"
npm run test:init && HEADLESS=false npm run cucumber -- --tags "@order-flow"
npm run cucumber -- --tags "@signup"
npm run cucumber:headless -- --tags "@positive and @smoke"
npm run cucumber:headless -- --tags "@login" --fail-fast
```
## run test e2e with playwright
```bash
npx playwright test --ui
npx playwright test tests/ui/e2e/main-flow-order.spec.ts
npx playwright test tests/ui/e2e/main-flow-order.spec.ts --headed
npx playwright test tests/ui/e2e/main-flow-order.spec.ts --debug

npx playwright test tests/ui/e2e/main-flow-order-v2.spec.ts
npx playwright test tests/ui/e2e/main-flow-order-v2.spec.ts --headed
npx playwright test tests/ui/e2e/main-flow-order-v2.spec.ts --debug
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

- Test results are automatically uploaded as workflow artifacts
- Failed test screenshots are preserved for debugging
- HTML reports available as downloadable artifacts from workflow runs
- PR comments include test summary with direct links to artifacts

**For Private Repositories:**
- Reports are archived as workflow artifacts (30-day retention)
- Download from: Actions → Workflow Run → Artifacts section
- Alternative deployment options available in `docs/deployment-alternatives.md`

**For Public Repositories or GitHub Pro/Team/Enterprise:**
- Can enable GitHub Pages deployment (see deployment alternatives)

### 🔧 **Setup Instructions**

#### **Option A: Basic Artifact Storage** (Current Default)
- Reports automatically archived as workflow artifacts
- Download from Actions → Workflow Run → Artifacts
- Works for all repository types

#### **Option B: AWS S3 Deployment** ⭐ **Recommended for Private Repos**
1. **Quick Setup:**
   ```bash
   npm run setup:s3
   ```
   Interactive script handles everything automatically!

2. **Manual Setup:**
   - Detailed guide: [`docs/S3-DEPLOYMENT.md`](docs/S3-DEPLOYMENT.md)

3. **Switch to S3 Workflow:**
   ```bash
   mv .github/workflows/ci.yml .github/workflows/ci-backup.yml
   mv .github/workflows/ci-s3.yml .github/workflows/ci.yml
   ```

#### **Option C: GitHub Pages** (Public repos or GitHub Pro+)
1. **Enable GitHub Pages:**
   - Go to Repository Settings → Pages
   - Set source to "GitHub Actions"
   - Uncomment GitHub Pages deployment in workflow

**General Configuration:**
1. **Configure Repository Variables (Optional):**
   ```bash
   # Add as repository variables if different environments needed
   BASE_URL=https://your-app-url.com
   ```

2. **Branch Protection Rules:**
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



```bash
npm run cucumber -- --tags "@order-flow"
npm run cucumber -- --tags "@complete-flow"
```