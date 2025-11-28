/**
 * API Test Helper
 * Common reusable functions for API testing
 */
import { APIResponse, expect } from '@playwright/test'
import { logger } from '@/utils/Logger'
import { STATUS_CODE } from '@/config/apiConfig'

export interface ValidationErrorResponse {
  message: string
  errors: Record<string, string[]>
}

export interface PaginationResponse {
  data: unknown[]
  current_page: number
  per_page: number
  total: number
  [key: string]: unknown
}

export interface ErrorMessageResponse {
  message: string
  [key: string]: unknown
}

export interface PropertyValidation {
  property: string
  type?: 'string' | 'number' | 'boolean' | 'object' | 'array'
  required?: boolean
  validator?: (value: unknown) => boolean | void
  expectedValue?: unknown
}

/**
 * Common HTTP headers for API requests
 * Reusable across all API tests
 */
export const API_HEADERS = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
} as const

/**
 * Helper function to create API request context with default headers
 * This ensures all API requests have consistent headers without repeating code
 */
import type { APIRequestContext } from '@playwright/test'

export interface PlaywrightInstance {
  request: {
    newContext: (options?: {
      baseURL?: string
      extraHTTPHeaders?: Record<string, string>
    }) => Promise<APIRequestContext>
  }
}

export async function createApiContext(
  playwright: PlaywrightInstance,
  baseURL: string,
  additionalHeaders?: Record<string, string>,
): Promise<APIRequestContext> {
  return await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: {
      ...API_HEADERS,
      ...additionalHeaders,
    },
  })
}

export class ApiTestHelper {
  /**
   * Validate successful response with expected properties
   * Generic function that can be used for any API endpoint
   */
  static async validateSuccessResponse(
    response: APIResponse,
    expectedStatus: number = STATUS_CODE.OK,
    expectedProperties?: PropertyValidation[],
  ): Promise<Record<string, unknown>> {
    expect(response.ok()).toBeTruthy()
    expect(response.status()).toBe(expectedStatus)

    const responseBody = await response.json()
    logger.info(`Response: ${JSON.stringify(responseBody, null, 2)}`)

    // Validate expected properties if provided
    if (expectedProperties) {
      for (const prop of expectedProperties) {
        expect(responseBody).toHaveProperty(prop.property)

        if (prop.required !== false) {
          expect(responseBody[prop.property]).toBeTruthy()
        }

        // Validate type if specified
        if (prop.type) {
          if (prop.type === 'array') {
            expect(Array.isArray(responseBody[prop.property])).toBeTruthy()
          } else {
            expect(typeof responseBody[prop.property]).toBe(prop.type)
          }
        }

        // Validate expected value if specified
        if (prop.expectedValue !== undefined) {
          expect(responseBody[prop.property]).toBe(prop.expectedValue)
        }

        // Run custom validator if provided
        if (prop.validator) {
          const isValid = prop.validator(responseBody[prop.property])
          if (isValid === false) {
            throw new Error(`Validation failed for property: ${prop.property}`)
          }
        }
      }
    }

    logger.info('✓ Success response validated')
    return responseBody as Record<string, unknown>
  }

  /**
   * Validate error response structure
   * Generic function that can be used for any API error response
   */
  static async validateErrorResponse(
    response: APIResponse,
    expectedStatus: number,
    expectedProperties?: string[],
    expectedMessage?: string,
  ): Promise<Record<string, unknown>> {
    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBe(expectedStatus)
    logger.info(`✓ Received error status: ${response.status()}`)

    const errorBody = await response.json()

    // Validate expected properties if provided
    if (expectedProperties) {
      for (const property of expectedProperties) {
        expect(errorBody).toHaveProperty(property)
      }
    }

    // Validate expected message if provided
    if (expectedMessage) {
      expect(errorBody).toHaveProperty('message')
      expect(errorBody.message).toBe(expectedMessage)
    }

    logger.info('✓ Error response structure validated correctly')
    return errorBody as Record<string, unknown>
  }

  /**
   * Validate Laravel validation error response structure
   * Specific helper for Laravel validation errors (422)
   */
  static async validateValidationError(
    response: APIResponse,
    expectedStatus: number = STATUS_CODE.VALIDATION_ERROR,
    expectedMessage: string = 'The given data was invalid.',
  ): Promise<ValidationErrorResponse> {
    const errorBody = await this.validateErrorResponse(
      response,
      expectedStatus,
      ['message', 'errors'],
      expectedMessage,
    )

    expect(typeof errorBody.errors).toBe('object')
    return errorBody as unknown as ValidationErrorResponse
  }

  /**
   * Validate specific field errors in validation response
   */
  static async validateFieldErrors(
    response: APIResponse,
    expectedFields: string[],
    expectedMessages?: Record<string, string | string[]>,
  ): Promise<ValidationErrorResponse> {
    const errorBody = await this.validateValidationError(response)

    // Validate all expected fields have errors
    for (const field of expectedFields) {
      expect(errorBody.errors).toHaveProperty(field)
      expect(Array.isArray(errorBody.errors[field])).toBeTruthy()
      expect(errorBody.errors[field].length).toBeGreaterThan(0)

      // If specific message expected, validate it
      if (expectedMessages && expectedMessages[field]) {
        const expectedMessage = expectedMessages[field]
        if (Array.isArray(expectedMessage)) {
          expectedMessage.forEach((msg, index) => {
            expect(errorBody.errors[field][index]).toContain(msg)
          })
        } else {
          expect(errorBody.errors[field][0]).toContain(expectedMessage)
        }
      }
    }

    logger.info(`✓ Field errors validated for: ${expectedFields.join(', ')}`)
    return errorBody
  }

  /**
   * Validate validation error response with 400 status code
   * Common helper for testing validation errors with empty or invalid payloads
   * @param response - API response to validate
   * @param expectedFields - Array of field names that should have errors
   * @param expectedStatus - Expected HTTP status code (default: 400)
   * @param expectedMessage - Expected error message (default: 'The given data was invalid.')
   * @param expectedErrorMessages - Optional map of field names to their exact expected error messages
   */
  static async validateValidationErrorResponse(
    response: APIResponse,
    expectedFields: string[],
    expectedStatus: number = STATUS_CODE.BAD_REQUEST,
    expectedMessage: string = 'The given data was invalid.',
    expectedErrorMessages?: Record<string, string[]>,
  ): Promise<ValidationErrorResponse> {
    // Validate status code
    expect(response.status()).toBe(expectedStatus)
    expect(response.ok()).toBeFalsy()

    // Validate response structure
    const errorBody = await response.json()
    expect(errorBody).toHaveProperty('message')
    expect(errorBody).toHaveProperty('errors')
    expect(typeof errorBody.errors).toBe('object')

    // Validate message
    if (expectedMessage) {
      expect(errorBody.message).toBe(expectedMessage)
    }

    // Validate all expected fields have errors
    for (const field of expectedFields) {
      expect(errorBody.errors).toHaveProperty(field)
      expect(Array.isArray(errorBody.errors[field])).toBeTruthy()
      expect(errorBody.errors[field].length).toBeGreaterThan(0)

      // If exact error messages provided, validate them
      if (expectedErrorMessages && expectedErrorMessages[field]) {
        const expectedMessages = expectedErrorMessages[field]
        expect(errorBody.errors[field]).toEqual(expectedMessages)
      } else {
        // Otherwise, just validate error message format: "The {field} field is required."
        expect(errorBody.errors[field][0]).toContain(`The ${field} field is required`)
      }
    }

    logger.info(
      `✓ Validation error response validated: status ${expectedStatus}, fields: ${expectedFields.join(', ')}`,
    )
    return errorBody as unknown as ValidationErrorResponse
  }

  /**
   * Validate response has required properties
   */
  static async validateResponseProperties(
    response: APIResponse,
    requiredProperties: string[],
    expectedStatus: number = 200,
  ): Promise<Record<string, unknown>> {
    expect(response.status()).toBe(expectedStatus)
    const responseBody = await response.json()

    for (const property of requiredProperties) {
      expect(responseBody).toHaveProperty(property)
    }

    logger.info(`✓ Response properties validated: ${requiredProperties.join(', ')}`)
    return responseBody as Record<string, unknown>
  }

  /**
   * Validate response status code
   */
  static validateStatus(response: APIResponse, expectedStatus: number): void {
    expect(response.status()).toBe(expectedStatus)
    logger.info(`✓ Response status validated: ${expectedStatus}`)
  }

  /**
   * Validate response status is one of allowed values
   */
  static validateStatusOneOf(response: APIResponse, allowedStatuses: number[]): void {
    expect(allowedStatuses).toContain(response.status())
    logger.info(
      `✓ Response status validated: ${response.status()} (allowed: ${allowedStatuses.join(', ')})`,
    )
  }

  /**
   * Validate response is successful (2xx)
   */
  static validateSuccess(response: APIResponse): void {
    expect(response.ok()).toBeTruthy()
    expect(response.status()).toBeGreaterThanOrEqual(200)
    expect(response.status()).toBeLessThan(300)
    logger.info(`✓ Response is successful: ${response.status()}`)
  }

  /**
   * Validate response is error (4xx or 5xx)
   */
  static validateError(response: APIResponse): void {
    expect(response.ok()).toBeFalsy()
    expect(response.status()).toBeGreaterThanOrEqual(400)
    logger.info(`✓ Response is error: ${response.status()}`)
  }

  /**
   * Validate response body matches expected structure
   */
  static async validateResponseStructure(
    response: APIResponse,
    structure: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const responseBody = await response.json()

    for (const [key, expectedValue] of Object.entries(structure)) {
      expect(responseBody).toHaveProperty(key)
      if (expectedValue !== undefined) {
        if (typeof expectedValue === 'string') {
          expect(responseBody[key]).toBe(expectedValue)
        } else if (typeof expectedValue === 'object' && expectedValue !== null) {
          // Recursive validation for nested objects
          if (Array.isArray(expectedValue)) {
            expect(Array.isArray(responseBody[key])).toBeTruthy()
          } else {
            await this.validateResponseStructure(
              { json: async () => responseBody[key] } as APIResponse,
              expectedValue as Record<string, unknown>,
            )
          }
        }
      }
    }

    logger.info('✓ Response structure validated')
    return responseBody
  }

  /**
   * Validate array response
   * Handles direct array responses only
   */
  static async validateArrayResponse<T = unknown>(
    response: APIResponse,
    exactLength?: number,
    itemValidator?: (item: T) => void,
  ): Promise<T[]> {
    expect(response.ok()).toBeTruthy()
    const responseBody = await response.json()
    expect(Array.isArray(responseBody)).toBeTruthy()

    const dataArray = responseBody as T[]

    // If exactLength is provided, verify the array has exactly that length
    if (exactLength !== undefined) {
      expect(dataArray.length).toBe(exactLength)
    }

    if (itemValidator && dataArray.length > 0) {
      itemValidator(dataArray[0])
    }

    logger.info(`✓ Array response validated: ${dataArray.length} items`)
    return dataArray
  }

  /**
   * Validate pagination response
   * Handles paginated responses with data and pagination properties
   */
  static async validatePaginationResponse<T = unknown>(
    response: APIResponse,
    exactLength?: number,
    itemValidator?: (item: T) => void,
    requiredPaginationFields: string[] = ['current_page', 'per_page', 'total'],
  ): Promise<{ data: T[]; pagination: Record<string, unknown> }> {
    expect(response.ok()).toBeTruthy()
    const responseBody = await response.json()

    // Validate response structure
    expect(responseBody).toHaveProperty('data')
    expect(responseBody).toHaveProperty('pagination')
    expect(Array.isArray(responseBody.data)).toBeTruthy()
    expect(typeof responseBody.pagination === 'object').toBeTruthy()

    const dataArray = responseBody.data as T[]
    const pagination = responseBody.pagination as Record<string, unknown>

    // Validate pagination fields
    for (const field of requiredPaginationFields) {
      expect(pagination).toHaveProperty(field)
    }

    // If exactLength is provided, verify the array has exactly that length
    if (exactLength !== undefined) {
      expect(dataArray.length).toBe(exactLength)
    }

    // Validate item structure if validator provided
    if (itemValidator && dataArray.length > 0) {
      itemValidator(dataArray[0])
    }

    logger.info(`✓ Pagination response validated: ${dataArray.length} items`)
    return { data: dataArray, pagination }
  }

  /**
   * Get response body as JSON
   * Generic function to extract response body
   */
  static async getResponseBody<T = unknown>(response: APIResponse): Promise<T> {
    return (await response.json()) as T
  }

  /**
   * Get response body as text
   * Generic function to extract response body as text
   */
  static async getResponseText(response: APIResponse): Promise<string> {
    return await response.text()
  }

  /**
   * Log response for debugging
   */
  static async logResponse(response: APIResponse, label: string = 'Response'): Promise<unknown> {
    const responseBody = await response.json()
    logger.info(`${label}: ${JSON.stringify(responseBody, null, 2)}`)
    return responseBody
  }

  /**
   * Validate response contains specific value in any property
   * Useful for searching values in response
   */
  static async validateResponseContains(
    response: APIResponse,
    searchValue: string | number | boolean,
    propertyPath?: string,
  ): Promise<Record<string, unknown>> {
    const responseBody = await this.getResponseBody<Record<string, unknown>>(response)

    if (propertyPath) {
      const value = this.getNestedValue(responseBody, propertyPath)
      expect(value).toBe(searchValue)
    } else {
      // Search in all properties recursively
      const found = this.searchInObject(responseBody, searchValue)
      expect(found).toBeTruthy()
    }

    logger.info(`✓ Response contains value: ${searchValue}`)
    return responseBody
  }

  /**
   * Get nested value from object by path (e.g., "user.profile.name")
   */
  private static getNestedValue(obj: Record<string, unknown>, path: string): unknown {
    return path.split('.').reduce<Record<string, unknown> | unknown>((current, key) => {
      if (typeof current === 'object' && current !== null && !Array.isArray(current)) {
        return (current as Record<string, unknown>)[key]
      }
      return undefined
    }, obj)
  }

  /**
   * Search for value in object recursively
   */
  private static searchInObject(obj: unknown, searchValue: string | number | boolean): boolean {
    if (obj === searchValue) return true
    if (typeof obj === 'object' && obj !== null) {
      if (Array.isArray(obj)) {
        return obj.some((item) => this.searchInObject(item, searchValue))
      }
      return Object.values(obj).some((value) => this.searchInObject(value, searchValue))
    }
    return false
  }

  /**
   * Validate error response with specific message
   */
  static async validateErrorMessage(
    response: APIResponse,
    expectedMessage: string,
    expectedStatus?: number,
  ): Promise<ErrorMessageResponse> {
    if (expectedStatus) {
      expect(response.status()).toBe(expectedStatus)
    }

    const errorBody = await response.json()
    expect(errorBody).toHaveProperty('message')
    expect(errorBody.message).toBe(expectedMessage)

    logger.info(`✓ Error message validated: ${expectedMessage}`)
    return errorBody as ErrorMessageResponse
  }

  /**
   * Validate multiple field errors in a loop
   */
  static async validateMultipleFieldErrors(
    response: APIResponse,
    fieldErrors: Array<{ field: string; message: string | string[] }>,
  ): Promise<ValidationErrorResponse> {
    const errorBody = await this.validateValidationError(response)

    for (const { field, message } of fieldErrors) {
      expect(errorBody.errors).toHaveProperty(field)
      expect(Array.isArray(errorBody.errors[field])).toBeTruthy()

      if (Array.isArray(message)) {
        message.forEach((msg, index) => {
          expect(errorBody.errors[field][index]).toContain(msg)
        })
      } else {
        expect(errorBody.errors[field][0]).toContain(message)
      }
    }

    logger.info(`✓ Multiple field errors validated: ${fieldErrors.map((f) => f.field).join(', ')}`)
    return errorBody
  }

  /**
   * Validate expected values in an object using loop and object iteration
   * Generic function that reduces repetitive expect().toBe() statements
   * @param actual - The actual object/response body to validate
   * @param expected - Object with expected values (e.g., { title: 'Test', content: 'Content' })
   * @param options - Optional configuration for value transformation
   */
  static validateExpectedValues(
    actual: Record<string, unknown>,
    expected: Record<string, unknown>,
    options?: {
      excludeKeys?: string[]
      transformValue?: (key: string, value: unknown) => unknown
    },
  ): void {
    const excludeKeys = options?.excludeKeys || []
    const transformValue = options?.transformValue

    for (const [key, expectedValue] of Object.entries(expected)) {
      if (excludeKeys.includes(key)) {
        continue
      }

      const actualValue = actual[key]
      const transformedExpected = transformValue
        ? transformValue(key, expectedValue)
        : expectedValue

      expect(actualValue).toBe(transformedExpected)
    }

    const validatedKeys = Object.keys(expected).filter((k) => !excludeKeys.includes(k))
    logger.info(`✓ Expected values validated: ${validatedKeys.join(', ')}`)
  }
}
