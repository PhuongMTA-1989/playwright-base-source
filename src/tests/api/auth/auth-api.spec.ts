/**
 * Authentication API Test Suite
 * Tests for authentication endpoints
 * Docs: https://playwright.dev/docs/api-testing
 */
import { STATUS_CODE } from '@/config/apiConfig'
import { env } from '@/config/environment.config'
import { test } from '@/fixtures'
import { logger } from '@/utils/Logger'

test.describe('Authentication API Tests', { tag: '@regression' }, () => {
  // test('should login successfully with valid credentials', async ({ request, apiTestHelper }) => {
  test('should login successfully with valid credentials', async ({
    request,
    // apiRequest,
    apiTestHelper,
  }) => {
    logger.step('Step 1: Send login request with valid credentials')

    const loginCredentials = {
      email: env.testUser.email,
      password: env.testUser.password,
    }

    logger.info(`Attempting login with email: ${loginCredentials.email}`)
    const response = await request.post(`api/v1/auth/login`, {
      data: loginCredentials,
    })
    // Use generic helper to validate success response with expected properties
    await apiTestHelper.validateSuccessResponse(response, STATUS_CODE.OK, [
      { property: 'access_token', type: 'string', required: true },
      { property: 'token_type', type: 'string', required: true, expectedValue: 'Bearer' },
    ])

    logger.info('=== Login test completed successfully ===')
  })

  test('should fail login with invalid credentials', async ({ request, apiTestHelper }) => {
    logger.step('Step 1: Send login request with invalid credentials')

    const invalidCredentials = {
      email: 'invalid@example.com',
      password: 'wrongpassword',
    }
    const response = await request.post(`api/v1/auth/login`, { data: invalidCredentials })

    // Use helper to validate error response with specific field error
    await apiTestHelper.validateMultipleFieldErrors(response, [
      {
        field: 'email',
        message: 'The provided credentials are incorrect.',
      },
    ])

    logger.info('=== Invalid credentials test completed successfully ===')
  })

  // Test cases for missing required fields
  const missingFieldTests: Array<{
    name: string
    credentials: { email?: string; password?: string }
    expectedField: string
    expectedMessage: string
  }> = [
    {
      name: 'should fail login with missing email',
      credentials: { password: 'secret' },
      expectedField: 'email',
      expectedMessage: 'The email field is required.',
    },
    {
      name: 'should fail login with missing password',
      credentials: { email: env.testUser.email },
      expectedField: 'password',
      expectedMessage: 'The password field is required.',
    },
  ]

  for (const testCase of missingFieldTests) {
    test(testCase.name, async ({ apiRequest, apiTestHelper }) => {
      logger.step(`Step 1: Send login request without ${testCase.expectedField}`)

      const response = await apiRequest.post(`api/v1/auth/login`, { data: testCase.credentials })

      // Use helper to validate field error
      await apiTestHelper.validateFieldErrors(response, [testCase.expectedField], {
        [testCase.expectedField]: testCase.expectedMessage,
      })

      logger.info(`✓ Missing ${testCase.expectedField} validation error confirmed`)
      logger.info(`=== ${testCase.name} completed successfully ===`)
    })
  }
})
