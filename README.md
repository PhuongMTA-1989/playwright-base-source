# Playwright Base Template

Reusable source base for Playwright automation projects.

## Structure

```text
src/
  config/
  core/
  fixtures/
  pages/
  services/
  tests/
    api/
    e2e/
  types/
  utils/
```

## Setup

```bash
npm install
npm run install:chromium
cp .env.example .env
```

## Run Tests

```bash
npm test
npm run test:e2e
npm run test:api
npm run test:headed
npm run test:ui
```

## What Is Included

- Clean Playwright config for reusable projects
- Core POM utilities (`BasePage`, `ElementActions`, `WaitActions`)
- Shared fixtures for API helpers and data generator
- Smoke E2E test (`src/tests/e2e/smoke.spec.ts`)
- API template test (`src/tests/api/template-api.spec.ts`, skipped by default)

## Next Step For New Project

1. Update `.env` (`BASE_URL`, `API_URL`).
2. Replace `ExamplePage` and sample tests with your real flows.
3. Add project-specific fixtures/services as needed.
