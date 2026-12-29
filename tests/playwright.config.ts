import { defineConfig, devices } from '@playwright/test'

// SITE=https://sp1ker2.github.io checks what visitors see right now.
const port = Number(process.env.PORT ?? 8130)
const site = process.env.SITE || undefined
export default defineConfig({
  testDir: '.',
  outputDir: '../test-results',
  timeout: 90_000,
  expect: { timeout: 20_000 },
  workers: 2,
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0, // the projects come through a real network
  forbidOnly: !!process.env.CI,
  use: { baseURL: site ?? `http://127.0.0.1:${port}`, viewport: { width: 1280, height: 800 }, trace: 'retain-on-failure' },
  projects: [
    { name: 'chrome', use: { channel: process.env.CHANNEL } },
    { name: 'firefox', testIgnore: 'access.spec.ts', use: { browserName: 'firefox' } },
    { name: 'safari', testIgnore: 'access.spec.ts', use: { browserName: 'webkit' } },
    { name: 'iphone', use: { ...devices['iPhone 15'] }, testMatch: 'projects.spec.ts' },
  ],
  webServer: site ? undefined : { command: 'node serve.mjs', url: `http://127.0.0.1:${port}/`, env: { PORT: `${port}` } },
})
