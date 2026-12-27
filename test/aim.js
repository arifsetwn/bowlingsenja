import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const base = process.env.BASE || 'http://localhost:5173'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const tv = await browser.newPage()
  const hp = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const errors = []
  for (const p of [tv, hp]) {
    p.setDefaultTimeout(8000)
    p.on('pageerror', (e) => errors.push(e.message))
  }
  await tv.goto(base + '/?stats')
  await tv.waitForSelector('#code:not(:empty)')
  await hp.goto(
    base + '/hp.html?room=' + (await tv.locator('#code').innerText()),
  )
  const target = hp.locator('#aim')
  await target.waitFor()
  const client = await hp.context().newCDPSession(hp)
  const touch = (type, ...touchPoints) =>
    client.send('Input.dispatchTouchEvent', {
      type: 'touch' + type,
      touchPoints,
    })
  const direction = async () =>
    Number(await target.getAttribute('aria-valuenow'))
  const check = async (value) => {
    await tv.waitForFunction(
      (v) => Number(document.getElementById('metrics').dataset.aim) === v,
      value / 100,
    )
    assert.equal(await direction(), value)
  }
  for (const [width, height] of [
    [320, 568],
    [360, 740],
    [390, 844],
  ]) {
    await hp.setViewportSize({ width, height })
    await hp.evaluate(() => scrollTo(0, 0))
    assert.ok(
      await hp.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    const box = await target.boundingBox()
    const point = (x, y = 0.5, id = 1) => ({
      id,
      x: box.x + box.width * x,
      y: box.y + box.height * y,
    })
    await touch('Start', point(0.9))
    await touch('End')
    await check(0)
    await touch('Start', point(0.1))
    await touch('Move', point(0.35))
    await touch('End')
    const first = await direction()
    assert.ok(first >= 49 && first <= 51)
    await check(first)
    await touch('Start', point(0.85))
    await check(first)
    await touch('Move', point(0.15))
    await touch('End')
    assert.ok((await direction()) <= -88)
    await touch('Start', point(0.25))
    await touch('Move', point(0.1))
    await check(-100)
    await touch('Move', point(0.2))
    await hp.waitForFunction(
      () =>
        Number(document.querySelector('#aim').getAttribute('aria-valuenow')) >
        -100,
    )
    await touch('Cancel')
    await hp.tap('#center')
    await check(0)
    await touch('Start', point(0.5))
    await touch('Move', point(0.5, 1.8))
    await touch('End')
    await check(0)
    assert.equal(await hp.evaluate(() => scrollY), 0)
  }
  const box = await target.boundingBox()
  const pad = await hp.locator('#pad').boundingBox()
  const finger = { x: box.x + 50, y: box.y + 38, id: 1 }
  const other = { x: pad.x + 70, y: pad.y + 140, id: 2 }
  await touch('Start', finger)
  await touch('Start', finger, other)
  await touch('Move', finger, { ...other, y: pad.y + 5 })
  await touch('End')
  await hp.waitForTimeout(150)
  assert.equal(await tv.locator('#status').innerText(), 'Bidik lalu lempar')
  await hp.tap('#start')
  await hp.waitForSelector('#pause')
  const playing = await target.boundingBox()
  await touch('Start', { x: playing.x + 30, y: playing.y + 45 })
  await touch('Move', { x: playing.x + 108, y: playing.y + 45 })
  await touch('End')
  await check(await direction())
  await hp.screenshot({ path: '/tmp/remote-bidik.png' })
  await hp.tap('#pause')
  await hp.waitForSelector('#aim:disabled')
  assert.deepEqual(errors, [])
  console.log(
    'Touchpad OK: relative drag, edges, cancellation, reset, two fingers, pause, TV sync',
  )
} finally {
  await browser.close()
}
