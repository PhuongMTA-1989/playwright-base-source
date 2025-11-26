# API Tests

Comprehensive API tests following [Playwright's best practices](https://playwright.dev/docs/api-testing) for API testing.

## Overview

This test suite covers authentication and post management via REST API endpoints. The tests validate:

- ✅ POST requests (Create)
- ✅ GET requests (Read/List/Search)
- ✅ PUT requests (Full Update)
- ✅ PATCH requests (Partial Update)
- ✅ DELETE requests (Delete)
- ✅ Query parameters (Search & Filter)
- ✅ Error handling
- ✅ Data validation

## Test Coverage

### Authentication Tests (`auth-api.spec.ts`)

1. **Login with Valid Credentials** - `POST /auth/login`
   - Tests successful authentication
   - Validates token response
   - Checks user information

2. **Login with Invalid Credentials**
   - Tests authentication failure
   - Validates error responses
   - Checks proper 401/403 status codes

3. **Validation Tests**
   - Missing email validation
   - Missing password validation
   - Malformed JSON handling

4. **Security Tests**
   - SQL injection protection
   - XSS attempt handling
   - Empty request body handling

5. **ApiAuthService Tests**
   - Token acquisition
   - Authenticated context creation
   - Authenticated requests

### CRUD Operations Tests (`post-api.spec.ts`)

1. **Create Post** - `POST /api/posts`
   - Creates a new post with all required fields
   - Validates response structure and data
   - Verifies auto-generated fields (id, timestamps)

2. **List All Posts** - `GET /api/posts`
   - Retrieves all posts
   - Validates array response
   - Checks post structure

3. **Get Single Post** - `GET /api/posts/:id`
   - Retrieves specific post by ID
   - Validates complete post data
   - Tests with newly created post

4. **Update Post (Full)** - `PUT /api/posts/:id`
   - Updates all post fields
   - Validates updated response
   - Verifies changes persist

5. **Update Post (Partial)** - `PATCH /api/posts/:id`
   - Updates specific fields only
   - Validates unchanged fields remain
   - Tests status updates

6. **Delete Post** - `DELETE /api/posts/:id`
   - Deletes a post
   - Verifies 404 on subsequent GET
   - Tests cleanup

7. **Search Posts** - `GET /api/posts?q=keyword`
   - Searches posts by query
   - Validates search results
   - Tests with unique keywords

8. **Filter by Category** - `GET /api/posts?category=Technology`
   - Filters posts by category
   - Validates filtered results
   - Tests multiple categories

9. **Filter by Status** - `GET /api/posts?status=Published`
   - Filters posts by status
   - Validates filtered results
   - Tests different statuses

10. **Complete Lifecycle Test**
    - End-to-end test covering: Create → Read → Update → Search → Delete
    - Validates entire post lifecycle
    - Comprehensive integration test

### Validation Tests

1. **Required Fields Validation**
   - Tests missing title, content, author, category, status
   - Validates 400/422 error responses
   - Checks error messages

2. **Category Validation**
   - Tests invalid category values
   - Validates enum constraints

3. **Status Validation**
   - Tests invalid status values
   - Validates enum constraints

4. **Error Handling**
   - Non-existent post retrieval (404)
   - Invalid data creation (400/422)
   - Proper error response structure

## Running Tests

### Run All API Tests
```bash
# Run all API tests
npm run test:api

# Run authentication tests only
npm run test:api:auth

# Run post API tests only
npm run test:api:post
```

### Run Specific Test
```bash
# By test name
npm test -- --grep "should login successfully with valid credentials"
npm test -- --grep "should create a new post via API"

# By test suite
npm test -- --grep "Authentication API Tests"
npm test -- --grep "Post API - CRUD Operations"
```

### Run with Debug Mode
```bash
npx playwright test src/tests/api/post-api.spec.ts --debug
```

### Run in UI Mode
```bash
npx playwright test src/tests/api/post-api.spec.ts --ui
```

### Run with Verbose Logging
```bash
LOG_LEVEL=DEBUG npx playwright test src/tests/api/post-api.spec.ts
```

## API Endpoints

The tests interact with the following endpoints:

### Authentication Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login and get auth token |

### Post Management Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/posts` | List all posts |
| GET | `/posts?q=keyword` | Search posts |
| GET | `/posts?category=Technology` | Filter by category |
| GET | `/posts?status=Published` | Filter by status |
| GET | `/posts/:id` | Get post by ID |
| POST | `/posts` | Create new post |
| PUT | `/posts/:id` | Update post (full) |
| PATCH | `/posts/:id` | Update post (partial) |
| DELETE | `/posts/:id` | Delete post |

**Base URL**: `https://api.demo.ducxinh.com/api/v1` (configurable via `.env`)

## Post Data Structure

```typescript
interface Post {
  id?: string              // Auto-generated
  title: string            // Required
  content: string          // Required
  author: string           // Required
  category: PostCategory   // Required (enum)
  status: PostStatus       // Required (enum)
  createdAt?: string       // Auto-generated
  updatedAt?: string       // Auto-generated
}

type PostCategory = 
  | 'Technology'
  | 'Travel'
  | 'Food'
  | 'Lifestyle'
  | 'Business'
  | 'Health'
  | 'Education'
  | 'Entertainment'

type PostStatus = 
  | 'Draft'
  | 'Published'
  | 'Archived'
```

## Expected Response Codes

| Operation | Success Code | Error Codes |
|-----------|--------------|-------------|
| GET (List) | 200 | - |
| GET (Single) | 200 | 404 |
| POST (Create) | 201 | 400, 422 |
| PUT (Update) | 200 | 400, 404, 422 |
| PATCH (Update) | 200 | 400, 404, 422 |
| DELETE | 200, 204 | 404 |

## Test Features

### ✨ Key Features

1. **Comprehensive Coverage**
   - Authentication flow
   - All CRUD operations
   - Search and filter functionality
   - Error scenarios
   - Security testing
   - Data validation

2. **Playwright Best Practices**
   - Following [official Playwright API testing guide](https://playwright.dev/docs/api-testing)
   - Using `playwright.request.newContext()` for API requests
   - Proper authentication with Bearer tokens
   - Shared API context for performance
   - Clean setup/teardown with `beforeAll`/`afterAll`

3. **Authentication**
   - ApiAuthService for centralized auth
   - Token-based authentication
   - Reusable authenticated contexts
   - Automatic token management

4. **Clean Test Data**
   - Unique timestamps for test data
   - Automatic cleanup after tests
   - No test data pollution

5. **Proper Assertions**
   - Status code validation
   - Response body validation
   - Data structure validation
   - Field-level validation

6. **Logging**
   - Detailed step logging
   - Success confirmations
   - Error tracking

7. **Best Practices**
   - Isolated test contexts
   - Proper setup/teardown
   - Reusable API context
   - Clear test structure

## Environment Configuration

API tests use the environment configuration from `src/config/environment.config.ts`:

```env
# .env file
TEST_ENV=staging
BASE_URL=https://dummy-demo-njndex.web.app
API_URL=https://api.demo.ducxinh.com/api/v1

# Test credentials
TEST_USER_EMAIL=user001@user.com
TEST_USER_PASSWORD=secret
```

**Important**: The API URL should point to the API server (not the frontend URL).

## Comparison: API vs E2E Tests

| Aspect | API Tests | E2E Tests |
|--------|-----------|-----------|
| Speed | ⚡ Fast (no browser) | 🐢 Slower (browser rendering) |
| Scope | Backend logic | Full user flow |
| UI Coverage | ❌ No | ✅ Yes |
| Data Validation | ✅ Detailed | ✅ Visual verification |
| Maintenance | 🔧 Easy | 🔧 More complex |
| Debugging | 🐛 Easy | 🐛 More challenging |
| Use Case | Backend validation | User experience |

## When to Use API Tests

✅ **Use API tests when:**
- Testing backend logic and data validation
- Validating API contracts
- Testing error handling
- Need fast feedback
- Testing data manipulation
- CI/CD pipeline integration

❌ **Use E2E tests when:**
- Testing user workflows
- Validating UI interactions
- Testing browser-specific behavior
- Verifying visual elements

## Troubleshooting

### API Endpoint Not Found (404)

```bash
# Check BASE_URL in .env
BASE_URL=https://your-api-url.com
API_URL=https://your-api-url.com/api
```

### Authentication Required

The tests now include proper authentication using `ApiAuthService`:

```typescript
// Login and get token
const authToken = await ApiAuthService.login({
  email: env.testUser.email,
  password: env.testUser.password,
})

// Create authenticated context
apiContext = await playwright.request.newContext({
  baseURL: env.apiUrl,
  extraHTTPHeaders: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${authToken}`,
  },
})
```

See `src/services/ApiAuthService.ts` for implementation details.

### Network Timeout

Increase timeout in `playwright.config.ts`:

```typescript
timeout: 60000, // 60 seconds
```

## Related Files

- 📄 `src/tests/api/auth-api.spec.ts` - Authentication API tests
- 📄 `src/tests/api/post-api.spec.ts` - Post API tests
- 📄 `src/services/ApiAuthService.ts` - API authentication service
- 📄 `src/tests/post/post-flow.spec.ts` - E2E tests for post functionality
- 📄 `src/data/post.ts` - Post test data and types
- 📄 `src/pages/PostPage.ts` - Post page object (for E2E)
- 📄 `src/config/environment.config.ts` - Environment configuration
- 📄 `playwright.config.ts` - Playwright configuration with API settings

## Contributing

When adding new API tests:

1. Follow existing test structure
2. Use descriptive test names
3. Add proper logging with `logger.step()`
4. Clean up test data
5. Validate both success and error cases
6. Update this README with new coverage

## Support

For questions or issues:
- Check the main [README.md](../../../README.md)
- Review [Playwright API Testing docs](https://playwright.dev/docs/test-api-testing)
- Contact CTO XinhND

