import { test, expect } from '@/fixtures'
import { ExamplePage } from '@/pages/ExamplePage'

test.describe('E2E Base Template', () => {
  test('should run a local smoke check', async ({ page }) => {
    await page.setContent('<main><h1>Playwright Base Template</h1></main>')

    const examplePage = new ExamplePage(page)
    await examplePage.expectHeadingVisible()

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Playwright Base Template')
  })
})
