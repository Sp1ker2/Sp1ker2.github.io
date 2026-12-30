import { expect, test } from '@playwright/test'
import { works } from './works'

for (const [id, work] of Object.entries(works)) {
  test(`${id} works inside of the page`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('/')
    await page.locator(`.board [data-open=${id}]`).click()
    await expect(page.locator('#guide li')).not.toHaveCount(0)
    await work(page.frameLocator('iframe'))
    expect(errors).toEqual([])
  })
}

test('every project of the page is checked here', async ({ page }) => {
  await page.goto('/')
  const shown = await page.locator('.board [data-open]').evaluateAll((all) => all.map((a) => (a as HTMLElement).dataset.open!))
  expect(shown.sort()).toEqual(Object.keys(works).sort())
})

// A guide that names a button which is no more is worse than no guide.
for (const id of ['vidminok', 'kvartal', 'doska', 'arena', 'birzha', 'smena', 'polka', 'pulse']) {
  test(`the guide of ${id} is the same as in the project`, async ({ page, request }) => {
    const { steps } = await (await request.get(`https://raw.githubusercontent.com/Sp1ker2/${id}/main/docs/guide.json`)).json()
    await page.goto('/')
    expect(await page.locator(`[data-guide=${id}] li`).allTextContents()).toEqual(steps)
  })
}
