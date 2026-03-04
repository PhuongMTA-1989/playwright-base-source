# Quick Start

## 1. Install

```bash
npm install
npm run install:chromium
```

## 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env`:

- `BASE_URL`: frontend URL under test
- `API_URL`: backend URL under test

## 3. Run

```bash
npm test
```

## 4. Reports

```bash
npm run report
```

## 5. Replace Template Files

- [src/pages/ExamplePage.ts](./src/pages/ExamplePage.ts)
- [src/tests/e2e/smoke.spec.ts](./src/tests/e2e/smoke.spec.ts)
- [src/tests/api/template-api.spec.ts](./src/tests/api/template-api.spec.ts)
