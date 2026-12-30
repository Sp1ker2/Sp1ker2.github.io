import { expect, type FrameLocator, type Page } from '@playwright/test'

/** A project in the frame of this page or in a window of its own. */
type Site = Pick<FrameLocator & Page, 'getByRole' | 'getByText'>

/** Every project does its main thing inside of the page, not only opens. */
export const works: Record<string, (site: Site) => Promise<void>> = {
  doroga: async (site) => {
    await expect(site.getByText('Чернігів', { exact: true })).toBeVisible()
  },
  vidminok: async (site) => {
    await expect(site.getByText('Шановний Олександре Петровичу')).toBeVisible() // the rules have come
    await site.getByRole('button', { name: /^Орудний/ }).click()
    await expect(site.getByText('Пишаюся')).toBeVisible()
  },
  okno: async (site) => {
    await site.getByRole('button', { name: 'Зорі' }).click()
    await expect(site.getByRole('button', { name: 'Зорі' })).toHaveAttribute('aria-pressed', 'true')
  },
  kvartal: async (site) => {
    await expect(site.getByText('5 000 ₴')).toBeVisible()
    await site.getByRole('combobox').first().selectOption({ index: 1 })
    await site.getByRole('button', { name: 'До кошика' }).first().click()
    await site.getByRole('button', { name: /Замовити/ }).click()
    await expect(site.getByText('5 000 ₴')).toHaveCount(0) // paid
  },
  doska: async (site) => {
    await site.getByRole('button', { name: 'Нова дошка' }).click()
    await expect(site.getByRole('button', { name: 'Поділитися' })).toBeVisible()
  },
  arena: async (site) => {
    await site.getByRole('button', { name: 'Грати' }).first().click()
    await expect(site.getByRole('button', { name: 'Поганий зв’язок' })).toBeVisible()
  },
  birzha: async (site) => {
    await site.getByRole('button', { name: /Купити Смачновар/ }).click()
    await expect(site.getByText(/Куплено 10 по/)).toBeVisible()
  },
  smena: async (site) => {
    await site.getByRole('button', { name: 'Скласти графік' }).click()
    await expect(site.getByText(/Перевірено [\d\s]+ варіант/)).toBeVisible({ timeout: 60_000 })
  },
  polka: async (site) => {
    await site.getByText('еней був парубак маторний').first().click()
    await expect(site.getByText('Чому знайшлося').first()).toBeVisible({ timeout: 40_000 })
  },
  pulse: async (site) => {
    await site.getByRole('button', { name: /Покласти/ }).first().click()
    await expect(site.getByText('Збій знайдено').first()).toBeVisible({ timeout: 40_000 })
  },
}
