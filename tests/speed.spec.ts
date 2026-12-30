import { expect, test } from '@playwright/test'
import { works } from './works'

// A cheap phone with a slow mobile internet: 1.6 Mbit/s, 150 ms, a processor four times slower.
test.use({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' })

for (const id of ['', ...Object.keys(works)])
  test(`${id || 'this page'} opens fast on a slow phone, and nothing jumps`, async ({ page, context }) => {
    const phone = await context.newCDPSession(page)
    let bytes = 0
    phone.on('Network.loadingFinished', (e) => { bytes += e.encodedDataLength })
    await phone.send('Network.enable')
    await phone.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 })
    await phone.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.addInitScript(() => {
      Object.assign(window, { jumps: [] })
      new PerformanceObserver((list) => {
        for (const e of list.getEntries() as (PerformanceEntry & { value: number; sources: { node?: Node }[] })[])
          (window as unknown as { jumps: [number, string][] }).jumps.push([e.value, e.sources.map((s) => (s.node instanceof Element ? s.node.outerHTML.slice(0, 60) : '')).join(' ')])
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(id ? `/${id}/` : '/', { waitUntil: 'commit' })
    await expect(page.locator('h1').first()).toBeVisible({ timeout: 5000 })
    await page.waitForTimeout(9000) // the engines come later: they must not move anything
    const jumps = await page.evaluate(() => (window as unknown as { jumps: [number, string][] }).jumps)
    // 0.1 is what Google calls good.
    expect(jumps.reduce((sum, [value]) => sum + value, 0), JSON.stringify(jumps)).toBeLessThan(0.1)
    if (!id) expect(bytes).toBeLessThan(700_000)
  })
