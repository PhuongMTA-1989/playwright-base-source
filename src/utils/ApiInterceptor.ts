/**
 * API Interceptor Utility
 * Provides reusable functionality to intercept and log API requests/responses
 * for debugging form submissions and API calls
 */

import { Page, Response } from '@playwright/test'
import { logger } from './Logger'

export interface ApiInterceptorOptions {
  /**
   * URL patterns to match (e.g., ['/api/posts', '/api/users'])
   * If not provided, matches any /api/ endpoint
   */
  urlPatterns?: string[]
  /**
   * HTTP methods to intercept (default: ['POST', 'PUT', 'PATCH'])
   */
  methods?: string[]
  /**
   * Timeout in milliseconds (default: 10000)
   */
  timeout?: number
  /**
   * Custom matcher function for more complex matching logic
   * If provided, urlPatterns and methods are ignored
   */
  customMatcher?: (response: Response) => boolean
}

export interface ApiResponseInfo {
  method: string
  url: string
  status: number
  statusText: string
  requestBody: any
  responseBody: any
  ok: boolean
}

/**
 * Intercept and log API request/response for debugging
 * @param page - Playwright Page object
 * @param submitAction - Function that triggers the API call (e.g., clicking submit button)
 * @param operation - Description of the operation (e.g., 'create', 'update', 'delete')
 * @param options - Optional configuration for API interception
 * @returns Promise that resolves when the API call is intercepted and logged
 */
export async function interceptAndLogApiResponse(
  page: Page,
  submitAction: () => Promise<void>,
  operation: string = 'submit',
  options: ApiInterceptorOptions = {},
): Promise<ApiResponseInfo | null> {
  const {
    urlPatterns = [],
    methods = ['POST', 'PUT', 'PATCH'],
    timeout = 10000,
    customMatcher,
  } = options

  // Set up response interception to capture API calls
  const responsePromise = page
    .waitForResponse(
      (response) => {
        // Use custom matcher if provided
        if (customMatcher) {
          return customMatcher(response)
        }

        // Default matcher logic
        const url = response.url()
        const method = response.request().method()

        // Must be an API endpoint
        if (!url.includes('/api/')) {
          return false
        }

        // Check method
        if (!methods.includes(method)) {
          return false
        }

        // If urlPatterns provided, check if URL matches any pattern
        if (urlPatterns.length > 0) {
          return urlPatterns.some((pattern) => url.includes(pattern))
        }

        // If no patterns specified, match any /api/ endpoint
        return true
      },
      { timeout },
    )
    .catch((error) => {
      logger.warn('No matching API response intercepted within timeout')
      return null
    })

  // Execute the submit action
  await submitAction()

  // Wait for and log the API response
  try {
    const response = await responsePromise

    if (!response) {
      logger.warn(
        `⚠️  No API response was captured for ${operation}. The form submission may not have triggered an API call.`,
      )
      return null
    }

    const request = response.request()
    const status = response.status()
    const statusText = response.statusText()
    const url = response.url()
    const method = request.method()

    // Get request body if available
    let requestBody = null
    try {
      const postData = request.postData()
      if (postData) {
        requestBody = JSON.parse(postData)
      }
    } catch (e) {
      // Request body might not be JSON or might not exist
    }

    // Get response body
    let responseBody = null
    try {
      responseBody = await response.json()
    } catch (e) {
      // Try text if JSON parsing fails
      try {
        responseBody = await response.text()
      } catch (e2) {
        responseBody = 'Unable to parse response body'
      }
    }

    const apiInfo: ApiResponseInfo = {
      method,
      url,
      status,
      statusText,
      requestBody,
      responseBody,
      ok: response.ok(),
    }

    // Log comprehensive API debug information
    logger.info(`=== API Request/Response Debug Info (${operation}) ===`)
    logger.info(`Method: ${method}`)
    logger.info(`URL: ${url}`)
    logger.info(`Status: ${status} ${statusText}`)

    if (requestBody) {
      logger.info('Request Body:', requestBody)
    }

    logger.info('Response Body:', responseBody)

    // Log error details if request failed
    if (!response.ok()) {
      logger.error(`API request failed with status ${status}`)
      logger.error('Error details:', responseBody)
    } else {
      logger.info(`✓ API request completed successfully (${operation})`)
    }
    logger.info(`=== End API Debug Info (${operation}) ===`)

    return apiInfo
  } catch (error) {
    logger.error(`Error while intercepting API response for ${operation}:`, error)
    return null
  }
}
