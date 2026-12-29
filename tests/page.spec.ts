import { expect, test } from '@playwright/test'

test('an address opens a project; back, Escape and the button lead home', async ({ page }) => {
  await page.goto('/#/doska')
  const viewer = page.locator('#viewer')
  await expect(viewer).toBeVisible()
  await expect(page.locator('iframe')).toHaveAttribute('title', 'Дошка')
  await page.locator('#viewer nav').getByText('Вікно').click()
  await expect(page.locator('iframe')).toHaveAttribute('title', 'Вікно')
  await expect(page.locator('iframe')).toHaveCount(1) // the old site does not work behind
  await page.goBack()
  await expect(page.locator('iframe')).toHaveAttribute('title', 'Дошка')
  await page.locator('#close').click()
  await expect(viewer).toBeHidden()
  await expect(page.locator('iframe')).toHaveCount(0)
  await page.locator('.board [data-open=okno]').click()
  await expect(viewer).toBeVisible()
  await page.locator('#close').focus()
  await page.keyboard.press('Escape')
  await expect(viewer).toBeHidden()
  await page.goto('/#/nothing')
  await expect(viewer).toBeHidden()
})

test('the theme is remembered', async ({ page }) => {
  await page.goto('/')
  const button = page.getByRole('switch', { name: 'Темна тема' })
  await expect(button).not.toBeChecked()
  await button.click()
  await page.reload()
  await expect(button).toBeChecked()
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
})

test('the bar stays in place: the hidden guide does not make the window longer', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 660 })
  await page.goto('/#/doska')
  await expect(page.locator('#viewer')).toBeVisible()
  const moved = () => page.evaluate(() => {
    for (const e of document.querySelectorAll('#viewer, .stage, .frame')) e.scrollTop = 500
    return [...document.querySelectorAll('#viewer, .stage, .frame')].map((e) => e.scrollTop)
  })
  expect(await moved()).toEqual([0, 0, 0])
  await page.locator('#tips').click()
  expect(await moved()).toEqual([0, 0, 0])
  await expect(page.locator('#close')).toBeInViewport({ ratio: 1 })
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`nothing sticks out on any screen, ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    for (const [width, height] of [[320, 568], [390, 844], [768, 1024], [844, 390], [1280, 800], [2560, 1300]] as const) {
      await page.setViewportSize({ width, height })
      await page.goto('/')
      const wide = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(await wide(), `home at ${width}`).toBeLessThanOrEqual(0)
      await page.locator('.board [data-open=doska]').click()
      const tips = page.locator('#tips')
      await expect(tips).toBeInViewport({ ratio: 1 })
      await expect(page.locator('#close')).toBeInViewport({ ratio: 1 })
      if ((await tips.getAttribute('aria-expanded')) === 'false') await tips.click()
      await expect(page.locator('#guide h2')).toBeInViewport({ ratio: 1 })
      expect(await wide(), `viewer at ${width}`).toBeLessThanOrEqual(0)
      await page.goto('about:blank')
    }
  })
}
