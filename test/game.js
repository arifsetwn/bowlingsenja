import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const base = process.env.BASE || 'http://localhost:5173'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const tv = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  const page = async () => {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(12000)
    await p.goto(
      base + '/hp.html?room=' + (await tv.locator('#code').textContent()),
    )
    return p
  }
  tv.on('pageerror', (e) => errors.push(e.message))
  await tv.goto(base + '/?stats')
  await tv.waitForSelector('#code:not(:empty)')
  const a = await page()
  await a.fill('#name', 'Rani')
  await a.locator('#name').blur()
  await a.click('#duel')
  const b = await page()
  await b.waitForSelector('#menu')
  const c = await page()
  await c.getByText('Ruang penuh').waitFor()
  await c.close()
  await a.click('#start')
  await a.waitForSelector('#pause')
  await a.click('#pause')
  await tv.getByText('Jeda', { exact: true }).waitFor()
  await a.click('#pause')
  await a.click('#still')
  await a.click('#music')
  await tv.getByText('Kamera tetap').waitFor()
  await a.reload()
  await a.waitForSelector('#pad')
  for (const width of [3840, 1920, 1280]) {
    await tv.setViewportSize({ width, height: (width * 9) / 16 })
    await tv.waitForTimeout(180)
    const metrics = await tv.locator('#metrics').innerText()
    assert.ok(Number(metrics.match(/(\d+) calls/)[1]) <= 60)
    assert.ok(Number(metrics.match(/(\d+) tris/)[1]) <= 100000)
    const overlap = await tv.evaluate(() => {
      const boxes = ['board', 'settings', 'status', 'pins', 'linked'].map(
        (id) => document.getElementById(id).getBoundingClientRect(),
      )
      return boxes.some(
        (b, i) =>
          b.left < 0 ||
          b.right > innerWidth ||
          b.bottom > innerHeight ||
          boxes
            .slice(i + 1)
            .some(
              (a) =>
                a.left < b.right &&
                b.left < a.right &&
                a.top < b.bottom &&
                a.bottom > b.top,
            ),
      )
    })
    assert.equal(overlap, false)
    console.log(width, metrics)
  }
  await tv.screenshot({ path: '/tmp/duel.png' })
  async function toss(p) {
    await p.waitForSelector('#pause')
    const box = await p.locator('#pad').boundingBox()
    await p.mouse.move(120, box.y + 155)
    await p.mouse.down()
    await p.mouse.move(120, box.y + 20)
    await p.mouse.up()
    await tv.getByText('Bola melaju!').waitFor()
  }
  await toss(a)
  await tv.reload()
  await tv.getByText(/Giliran Rani.*Bola 1/).waitFor()
  await toss(a)
  await b.reload()
  await tv.getByText(/Giliran Rani.*Bola 2/).waitFor()
  const left = await tv.locator('#left').innerText()
  await tv.reload()
  await tv.getByText(/Giliran Rani.*Bola 2/).waitFor()
  assert.equal(await tv.locator('#left').innerText(), left)
  await toss(a)
  await b.waitForSelector('#pause')
  await tv.getByText(/Giliran P2/).waitFor()
  assert.equal(await a.locator('#pad').isVisible(), false)
  await b.click('#pause')
  await b.click('#back')
  await a.waitForSelector('#start')
  console.log('Duel, pause, TV and phone refresh OK')
  await b.close()
  await a.getByText('Mulai Solo').waitFor()
  await a.click('#start')
  for (let j = 0; j < 10; j++) {
    await a.waitForSelector('#pause')
    await a.locator('#aim').press('End')
    await toss(a)
    await tv.getByText('Bola melaju!').waitFor({ state: 'hidden' })
  }
  await a.waitForSelector('#again')
  await tv.getByText('Rekor sesi · 0').waitFor()
  await tv.screenshot({ path: '/tmp/final.png' })
  await a.click('#again')
  await a.waitForSelector('#pause')
  assert.deepEqual(errors, [])
  console.log('Solo, replay OK')
} finally {
  await browser.close()
}
