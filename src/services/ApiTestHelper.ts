import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { API_HEADERS } from '../config/constants'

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
  return playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: {
      ...API_HEADERS,
      ...additionalHeaders,
    },
  })
}

export class ApiTestHelper {
  static async expectStatus(response: APIResponse, status: number): Promise<void> {
    expect(response.status()).toBe(status)
  }

  static async expectJson(response: APIResponse): Promise<Record<string, unknown>> {
    const contentType = response.headers()['content-type'] || ''
    expect(contentType).toContain('application/json')

    return (await response.json()) as Record<string, unknown>
  }

  static async expectSuccess(
    response: APIResponse,
    expectedStatus: number = 200,
  ): Promise<Record<string, unknown>> {
    expect(response.ok()).toBeTruthy()
    expect(response.status()).toBe(expectedStatus)

    return this.expectJson(response)
  }
}
