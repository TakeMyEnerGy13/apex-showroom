import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5187'

export default defineConfig({
  testDir: './tests',
  use: { baseURL, viewport: { width: 1440, height: 900 }, screenshot: 'only-on-failure' },
  webServer: {
    command: 'npm run dev -- --port 5187 --strictPort',
    url: baseURL,
    reuseExistingServer: true
  }
})
