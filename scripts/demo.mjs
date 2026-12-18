import { chromium } from 'playwright'

const args = process.argv.slice(2)
const urlIndex = args.indexOf('--url')
const url = urlIndex >= 0 ? args[urlIndex + 1] : 'http://127.0.0.1:5173'
if (!url) throw new Error('Pass a URL after --url')

// Use the same Demo button as a presenter, in an ordinary browser session.
const browser = await chromium.launch({
  channel: 'chrome',
  headless: args.includes('--headless'),
  args: args.includes('--headless') ? ['--enable-unsafe-swiftshader'] : [],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    colorScheme: 'light',
  })
  await page.goto(url)
  await page.getByRole('button', { name: 'Play the demo · 2:00', exact: true }).click()
  await page.waitForSelector('html[data-demo-running="true"]')
  await page.waitForFunction(() => document.documentElement.dataset.demoRunning === 'false', null, { timeout: 0 })
  await page.waitForTimeout(1000)
} finally {
  await browser.close()
}
