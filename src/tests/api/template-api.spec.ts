import { test } from '@/fixtures'

test.describe('API Base Template', () => {
  test.skip('replace with your real endpoint and assertion', async ({
    apiRequest,
    apiTestHelper,
  }) => {
    const response = await apiRequest.get('/health')
    await apiTestHelper.expectStatus(response, 200)
  })
})
