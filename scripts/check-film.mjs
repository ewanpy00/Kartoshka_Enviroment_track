import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const { total, starts } = JSON.parse(readFileSync('src/film/clock.json'))
const script = JSON.parse(readFileSync('src/film/script.json'))
const browser = await chromium.launch({
  executablePath: process.argv[2],
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => {
    console.log(e.message)
    errors.push(e.message)
  })
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type()))
      console.log(m.type(), m.text().slice(0, 220))
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('http://127.0.0.1:5173/')
  const start = page.getByRole('button', { name: 'Play the demo' })
  await start.waitFor()
  assert.match(await page.title(), /Halocycle/)
  await page.getByRole('heading', { name: 'Halocycle' }).waitFor()
  const icon = await page.locator('link[rel=icon]').evaluate((el) => el.href)
  assert.equal((await page.request.get(icon)).status(), 200)
  assert.equal(await page.locator('audio').count(), 0)
  await page.getByRole('button', { name: 'Explore the platform' }).click()
  await page.locator('.demo-trigger').waitFor()
  assert.equal(await page.locator('audio').count(), 0)
  await page.getByRole('button', { name: 'Hardware' }).click()
  await page.getByRole('tab', { name: /Recording/i }).click()
  const recording = page.locator('.hardware video')
  await recording.evaluate(async (v) => {
    v.muted = true
    await v.play()
    v.currentTime = v.duration / 2
  })
  await page.waitForFunction(() => {
    const v = document.querySelector('.hardware video')
    return v && !v.seeking && v.readyState >= 2 && v.currentTime > 0
  })
  const standalone = await recording.evaluate((v) => v.currentSrc)
  await page.screenshot({ path: '/tmp/halocycle-platform.jpg' })
  await page.reload()
  await start.click()
  await page.waitForFunction(
    () => document.querySelector('audio')?.currentTime > 0,
  )
  await page.getByTitle('Pause').click()
  await page.waitForSelector('audio', { state: 'attached', timeout: 8000 })
  await page.waitForFunction(
    () => document.querySelector('audio').readyState >= 2,
  )
  const media = () =>
    page
      .locator('audio')
      .evaluate((a) => [a.currentTime, a.paused, a.muted, a.volume])
  const seek = async (t) => {
    const { x, y, width } = await page.locator('.lf-line').boundingBox()
    await page.mouse.click(x + (width * t) / total, y + 10)
    const [time] = await media()
    assert(Math.abs(t - time) < 0.52, `${t} -> ${time}`)
    const p = starts.findLastIndex((c) => c[0] <= time),
      i = starts[p].findLastIndex((s) => s <= time)
    await page
      .getByText(script[p][1][i], { exact: true })
      .waitFor({ timeout: 3000 })
  }
  for (const [width, height] of [
    [1280, 720],
    [844, 390],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    for (const t of [0, 11, 17, 29, 50, 67, 98, 112, 117, 124, 129, 137, 141]) {
      await seek(t)
      if (t === 67) await page.waitForTimeout(950)
      if (t >= starts[4][0] && t < starts[5][0])
        await page.waitForFunction(
          () => {
            const v = document.querySelector('video')
            return v.readyState >= 2 && !v.seeking
          },
          {},
          { timeout: 5000 },
        )
      if (t === 124) {
        const clip = await page.locator('video').evaluate((v) => ({
          url: v.currentSrc,
          duration: v.duration,
          t: v.currentTime,
        }))
        assert.notEqual(clip.url, standalone)
        assert(Math.abs(clip.duration - (starts[5][0] - starts[4][0])) < 0.05)
        assert(Math.abs(clip.t - ((await media())[0] - starts[4][0])) < 0.05)
      }
      const issue = await page.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect()
        const caption = rect('.lf-caption span')
        return [
          rect('header').bottom > rect('.lf-art').top + 1,
          caption.bottom > rect('footer').top + 1,
          caption.top < rect('.lf-art').bottom - 1,
          ...[
            ...document.querySelectorAll(
              '.lf header,.lf-controls,.lf-steps,.lf-stats',
            ),
          ]
            .filter((el) => el.scrollWidth > el.clientWidth + 2)
            .map((el) => el.className),
        ].filter(Boolean)
      })
      if (issue.length) errors.push([width, t, issue])
      await page.screenshot({
        path: `/tmp/halocycle-${width}-${t}.jpg`,
        quality: 80,
      })
    }
  }
  await page.setViewportSize({ width: 1366, height: 768 })
  for (const t of starts.flat()) await seek(t + 0.55)
  await seek(46)
  await page.getByTitle('Play', { exact: true }).click()
  await page.waitForTimeout(500)
  await page.getByTitle('Pause').click()
  const paused = await media()
  assert(paused[0] > 46.2 && paused[1])
  await page.getByTitle('Mute', { exact: true }).click()
  assert((await media())[2])
  await page.getByTitle('Unmute').click()
  await page.locator('input').press('ArrowLeft')
  assert.equal((await media())[3], 0.99)
  const { x, y, width } = await page.locator('.lf-line').boundingBox()
  await page.mouse.move(x + width * 0.7, y + 10)
  await page.mouse.down()
  await page.mouse.move(x + width * 0.13, y + 10, { steps: 8 })
  await page.mouse.up()
  console.log('drag', await media())
  assert(Math.abs((await media())[0] - total * 0.13) < 0.55)
  await page.getByTitle('Play', { exact: true }).click()
  await seek(31.5)
  await page.waitForTimeout(400)
  assert(!(await media())[1])
  await page.getByTitle('Pause').click()
  await page.getByTitle('The loop').click()
  await page.getByText('03　Salicornia Beds').click()
  assert(Math.abs((await media())[0] - (starts[2][2] + 1.4)) < 0.1)
  await page.keyboard.press('End')
  await page.getByTitle('Replay').click()
  await page.waitForTimeout(300)
  assert((await media())[0] < 1)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
