# Quick Start - API Tests

## 🚀 Run Tests Immediately

```bash
# Run all API tests (auth + posts)
npm run test:api

# Run authentication tests
npm run test:api:auth

# Run post API tests
npm run test:api:post

# Run with UI mode (recommended for first time)
npm run test:api -- --ui

# Run with headed browser
npm run test:api -- --headed
```

## ✅ What Gets Tested

### Authentication Tests (`auth-api.spec.ts`)

1. ✅ **Login Success** - Valid credentials authentication
2. ✅ **Login Failure** - Invalid credentials handling
3. ✅ **Validation** - Missing email/password
4. ✅ **Security** - SQL injection, XSS protection
5. ✅ **ApiAuthService** - Token management

### Post API Tests (`post-api.spec.ts`)

1. ✅ **Create Post** - POST request with validation
2. ✅ **Get All Posts** - List all posts
3. ✅ **Get Single Post** - Retrieve by ID
4. ✅ **Update Post (Full)** - PUT request
5. ✅ **Update Post (Partial)** - PATCH request
6. ✅ **Delete Post** - DELETE with verification
7. ✅ **Search Posts** - Query parameters
8. ✅ **Filter by Category** - Category filtering
9. ✅ **Filter by Status** - Status filtering
10. ✅ **Full Lifecycle** - Complete CRUD flow
11. ✅ **Error Handling** - 404, 400, 422 errors
12. ✅ **Data Validation** - Required fields, enums

## 📊 Test Results

After running tests, view the report:

```bash
npm run report
```

## 🎯 Quick Examples

### Run specific test
```bash
# Run auth tests
npm test -- --grep "should login successfully with valid credentials"

# Run only create test
npm test -- --grep "should create a new post via API"

# Run only lifecycle test
npm test -- --grep "should complete full post lifecycle"

# Run only validation tests
npm test -- --grep "Post API - Validation Tests"
```

### Debug a failing test
```bash
# Run in debug mode
npx playwright test src/tests/api/post-api.spec.ts --debug --grep "create"
```

## 🔧 Configuration

Tests use the environment from `.env`:

```env
TEST_ENV=staging
BASE_URL=https://dummy-demo-njndex.web.app
API_URL=https://api.demo.ducxinh.com/api/v1

# Test credentials
TEST_USER_EMAIL=user001@user.com
TEST_USER_PASSWORD=secret
```

**Important**: 
- `API_URL` should point to the API server (not frontend)
- Tests automatically authenticate using `ApiAuthService`

## 📚 Learn More

- Full documentation: [README.md](./README.md)
- E2E Post Tests: [../post/post-flow.spec.ts](../post/post-flow.spec.ts)
- Main README: [../../../README.md](../../../README.md)

## 💡 Tips

1. **Fast Execution** - API tests run much faster than E2E tests (no browser)
2. **Automatic Authentication** - Tests use `ApiAuthService` to handle login
3. **No Setup Required** - Tests handle their own data creation/cleanup
4. **Isolated Tests** - Each test is independent
5. **Comprehensive** - Covers authentication, CRUD operations, and security

## 🐛 Common Issues

### API endpoints not found (404)
Check your `.env` file has the correct `API_URL`:
```env
API_URL=https://api.demo.ducxinh.com/api/v1
```

### Authentication errors
- Verify `TEST_USER_EMAIL` and `TEST_USER_PASSWORD` in `.env`
- Check if the login endpoint is accessible
- Review `src/services/ApiAuthService.ts` for token handling

### Tests timeout
Increase timeout in `playwright.config.ts` or check your network connection.

## 📈 Next Steps

1. Run the tests: `npm run test:api`
2. View the report: `npm run report`
3. Try authentication tests: `npm run test:api:auth`
4. Compare with E2E tests: `npm run test:post:e2e`
5. Read full docs: [README.md](./README.md)
6. Learn about Playwright API testing: https://playwright.dev/docs/api-testing

