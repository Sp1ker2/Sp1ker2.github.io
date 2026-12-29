import { expect, test, type FrameLocator } from '@playwright/test'

/** Every project does its main thing inside of the page, not only opens. */
const works: Record<string, (site: FrameLocator) => Promise<void>> = {
  doroga: async (site) => {
    await expect(site.getByText('Чернігів', { exact: true })).toBeVisible()
  },
  okno: async (site) => {
    await site.getByRole('button', { name: 'Звёзды' }).click()
    await expect(site.getByRole('button', { name: 'Звёзды' })).toHaveAttribute('aria-pressed', 'true')
  },
  kvartal: async (site) => {
    await expect(site.getByText('5 000 ₽')).toBeVisible()
    await site.getByRole('combobox').first().selectOption({ index: 1 })
    await site.getByRole('button', { name: 'В корзину' }).first().click()
    await site.getByRole('button', { name: /Заказать/ }).click()
    await expect(site.getByText('5 000 ₽')).toHaveCount(0) // paid
  },
  doska: async (site) => {
    await site.getByRole('button', { name: 'Новая доска' }).click()
    await expect(site.getByRole('button', { name: 'Поделиться' })).toBeVisible()
  },
  arena: async (site) => {
    await site.getByRole('button', { name: 'Играть' }).first().click()
    await expect(site.getByRole('button', { name: 'Плохая связь' })).toBeVisible()
  },
  birzha: async (site) => {
    await site.getByRole('button', { name: /Купить Самовар/ }).click()
    await expect(site.getByText(/Куплено 10 по/)).toBeVisible()
  },
  smena: async (site) => {
    await site.getByRole('button', { name: 'Составить график' }).click()
    await expect(site.getByText(/Проверено [\d\s]+ вариант/)).toBeVisible({ timeout: 60_000 })
  },
  polka: async (site) => {
    await site.getByText('все счасливые семьи похожы').first().click()
    await expect(site.getByText('Почему нашлось').first()).toBeVisible({ timeout: 40_000 })
  },
  pulse: async (site) => {
    await site.getByRole('button', { name: /Уронить/ }).first().click()
    await expect(site.getByText('Сбой найден').first()).toBeVisible({ timeout: 40_000 })
  },
}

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
