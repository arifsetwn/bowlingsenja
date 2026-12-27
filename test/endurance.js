import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const tv = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  tv.on('pageerror', (e) => errors.push(e.message))
  const session = await tv.context().newCDPSession(tv)
  const slowdown = Number(process.env.SLOWDOWN || 1)
  await session.send('Emulation.setCPUThrottlingRate', { rate: slowdown })
  await tv.goto((process.env.BASE || 'http://localhost:5173') + '/?uji')
  await tv.click('#unlock')
  await tv.waitForSelector('#benchmark')
  let previous = 0
  for (let i = 0; i < 1200; i++) {
    const { history, done } = await tv
      .locator('#benchmark')
      .evaluate((e) => e.dataset.toJSON?.() || { ...e.dataset })
    const rows = JSON.parse(history || '[]')
    if (rows.length > previous) {
      previous = rows.length
      console.log(previous, rows.at(-1))
    }
    if (done) {
      const report = {
        browser: browser.version(),
        slowdown,
        errors,
        ...JSON.parse(done),
      }
      writeFileSync(
        'docs/endurance.json',
        JSON.stringify(report, null, 2) + '\n',
      )
      assert.deepEqual(errors, [])
      assert.equal(rows.length, 11)
      assert.equal(rows.at(-1).impacts, 30)
      assert.ok(rows.every((r) => r.score === 150))
      assert.match(report.message, /Target render tercapai/)
      break
    }
    await tv.waitForTimeout(1000)
  }
  assert.equal(previous, 11)
} finally {
  await browser.close()
}
