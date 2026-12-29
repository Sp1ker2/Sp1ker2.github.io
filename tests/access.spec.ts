import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { works } from './works'

/** What stops people who see badly, use a keyboard or a screen reader: WCAG 2.2, level AA. */
async function check(page: Page, when: string) {
  // In the arena the lists fade while the player is right under them, and come back under the mouse.
  const { violations } = await new AxeBuilder({ page }).exclude('.faint').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
  const found = violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')} ${n.any[0]?.message ?? n.failureSummary ?? ''}`))
  expect.soft(found, when).toEqual([])
}

for (const [look, colorScheme, width] of [['light, computer', 'light', 1280], ['dark, phone', 'dark', 390], ['dark, computer', 'dark', 1280], ['light, phone', 'light', 390]] as const) {
  test.describe(look, () => {
    test.use({ colorScheme, viewport: { width, height: 844 }, contextOptions: { reducedMotion: 'reduce' } })

    test('everybody can use this page', async ({ page }) => {
      await page.goto('/')
      await check(page, 'home')
      await page.locator('.board [data-open=doska]').click()
      await expect(page.locator('#guide h2')).toBeAttached()
      await page.locator('iframe').evaluate((e) => e.remove()) // the projects are checked below
      await check(page, 'viewer')
    })

    for (const [id, work] of Object.entries(works)) {
      test(`everybody can use ${id}`, async ({ page }) => {
        await page.goto(`/${id}/`)
        await page.waitForTimeout(3000) // until everything has come
        await check(page, 'at the start')
        await work(page)
        await check(page, 'after the main thing')
      })
    }
  })
}
