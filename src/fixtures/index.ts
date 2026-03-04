import { test as base, type APIRequestContext } from '@playwright/test'
import { env } from '../config/environment.config'
import { ApiTestHelper, createApiContext } from '../services/ApiTestHelper'
import { DataGeneratorService } from '../services/DataGeneratorService'

interface TestFixtures {
  apiRequest: APIRequestContext
  dataGenerator: typeof DataGeneratorService
  apiTestHelper: typeof ApiTestHelper
}

export const test = base.extend<TestFixtures>({
  apiRequest: async ({ playwright }, use) => {
    const context = await createApiContext(playwright, env.apiUrl)
    await use(context)
    await context.dispose()
  },

  dataGenerator: async ({}, use) => {
    await use(DataGeneratorService)
  },

  apiTestHelper: async ({}, use) => {
    await use(ApiTestHelper)
  },
})

export { expect } from '@playwright/test'
