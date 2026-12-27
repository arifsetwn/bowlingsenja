import jsQR from 'jsqr'
import { PNG } from 'pngjs'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const base = process.env.BASE || 'http://localhost:5173'
  const tv = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const hp = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  for (const page of [tv, hp]) {
    page.on('pageerror', (e) => console.error(e))
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text())
    })
    page.setDefaultTimeout(12000)
  }
  let launches = 0
  await tv.routeWebSocket('**/*', (ws) => {
    const server = ws.connectToServer()
    server.onMessage((msg) => {
      if (JSON.parse(msg).type === 'launch') launches++
      ws.send(msg)
    })
  })
  await hp.routeWebSocket('**/*', (ws) => {
    const server = ws.connectToServer()
    ws.onMessage((msg) => {
      server.send(msg)
      if (JSON.parse(msg).type === 'launch') server.send(msg)
    })
  })
  await tv.goto(base + '/?stats')
  await tv.waitForSelector('#code:not(:empty)')
  await tv.waitForTimeout(400)
  await tv.screenshot({ path: '/tmp/senja.png' })
  const code = await tv.locator('#code').innerText()
  const qr = PNG.sync.read(await tv.locator('#qr').screenshot())
  const url = new URL(
    jsQR(new Uint8ClampedArray(qr.data), qr.width, qr.height).data,
  )
  assert.equal(url.searchParams.get('room'), code)
  assert.equal(url.pathname, '/hp.html')
  await hp.goto(base + '/hp.html')
  await hp.fill('#code', '000000')
  await hp.click('button:has-text("Masuk")')
  await hp.getByText(/kedaluwarsa/).waitFor()
  await hp.fill('#code', code)
  await hp.click('button:has-text("Masuk")')
  await hp.waitForSelector('#pad')
  await hp.screenshot({ path: '/tmp/ponsel.png' })
  const latency = []
  for (let i = 1; i <= 20; i++) {
    const start = await hp.evaluate((i) => {
      const el = document.querySelector('#aim')
      const start = performance.timeOrigin + performance.now()
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }))
      return start
    }, i)
    const end = await tv.evaluate(
      (value) =>
        new Promise((resolve) => {
          function poll() {
            if (
              document.querySelector('#metrics').dataset.aim === String(value)
            )
              resolve(performance.timeOrigin + performance.now())
            else requestAnimationFrame(poll)
          }
          poll()
        }),
      i / 100,
    )
    latency.push(end - start)
  }
  console.log('Aim p95', latency.sort((a, b) => a - b)[18])
  await hp.click('#center')
  const pad = await hp.locator('#pad').boundingBox()
  async function gesture(accel, delta = 140) {
    await hp.mouse.move(170, pad.y + pad.height - 10)
    await hp.mouse.down()
    if (accel)
      await hp.evaluate(
        (x) =>
          dispatchEvent(
            new DeviceMotionEvent('devicemotion', {
              acceleration: { x, y: 0, z: 0 },
            }),
          ),
        accel,
      )
    await hp.mouse.move(170, pad.y + pad.height - 10 - delta)
    await hp.mouse.up()
  }
  await gesture(0, 0)
  assert.equal(await tv.locator('#status').innerText(), 'Bidik lalu lempar')
  await gesture(0)
  await tv.getByText('Bola melaju!').waitFor()
  await tv.getByText(/pin jatuh|Pin habis/).waitFor()
  console.log(
    await tv.locator('#status').innerText(),
    await tv.locator('#metrics').innerText(),
  )
  await hp.click('#reset')
  await tv.getByText('Bidik lalu lempar').waitFor()
  await hp.click('#motion')
  await gesture(5, 0)
  await hp.getByText(/Kalibrasi selesai/).waitFor()
  await hp.locator('#aim').press('End')
  await gesture(7, 0)
  await tv.getByText('Masuk parit').waitFor()
  assert.equal(await tv.locator('#left').innerText(), '10')
  assert.equal(launches, 2)
  await hp.close()
  await tv.locator('#pair').waitFor()
  const scan = await browser.newPage()
  await scan.goto(base + url.pathname + url.search)
  await scan.waitForSelector('#pad')
  await tv.waitForSelector('#linked')
  console.log('QR, manual, duplicate, swipe, motion OK')
} finally {
  await browser.close()
}
