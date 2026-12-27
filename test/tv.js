import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import WebSocket from 'ws'
import { setTimeout as delay } from 'node:timers/promises'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const base = process.env.BASE || 'http://localhost:5173'
let phone, state
const errors = []
async function wait(check) {
  const until = Date.now() + 20000
  while (!check()) {
    if (Date.now() > until) throw Error(String(check))
    await delay(20)
  }
}
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const cdp = await tv.context().newCDPSession(tv)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  await tv.addInitScript(() =>
    Object.defineProperty(navigator, 'deviceMemory', { value: 2 }),
  )
  tv.on('pageerror', (e) => errors.push(e.message))
  await tv.goto(base + '/?stats' + (process.env.AUTO ? '' : '&quality=low'))
  await tv.waitForSelector('#code:not(:empty)')
  await tv.click('#unlock')
  const code = await tv.locator('#code').textContent()
  phone = new WebSocket(base.replace('http', 'ws'))
  const post = (type, props = {}) =>
    phone.send(JSON.stringify({ type, turn: state?.turn, ...props }))
  phone.on('open', () => post('join', { code }))
  phone.on('message', (raw) => {
    const m = JSON.parse(raw)
    if (m.type === 'state') state = m
  })
  await wait(() => state)
  post('fun')
  await wait(() => state.fun)
  post('start')
  await wait(() => state.game && !state.count)
  const read = () =>
    tv.locator('#metrics').evaluate((el) => JSON.parse(el.dataset.report))
  await delay(350)
  const before = await read()
  const info = await tv.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    const images = performance
      .getEntriesByType('resource')
      .filter((e) => /\.(jpg|png|webp)$/.test(e.name))
    return {
      msaa: gl.getParameter(gl.SAMPLES),
      imageBytes: images.reduce((sum, x) => sum + x.encodedBodySize, 0),
    }
  })
  await tv.screenshot({ path: '/tmp/tv-bowling.png' })
  for (let i = 0; i < 3; i++) {
    const turn = state.turn
    post('launch', { aim: 0.08, power: 1 })
    await wait(() => state.turn !== turn && !state.celebrating)
    assert.equal(state.result.mark, 'STRIKE!')
  }
  await delay(300)
  const after = await read()
  const report = { browser: browser.version(), ...info, before, after, errors }
  console.log(report)
  assert.deepEqual(errors, [])
  assert.equal(after.impacts, 3)
  if (process.env.SAVE_REPORT)
    writeFileSync(
      'docs/' + process.env.SAVE_REPORT + '.json',
      JSON.stringify(report, null, 2) + '\n',
    )
  else {
    assert.equal(before.width, 960)
    assert.ok(before.calls <= 12)
    assert.equal(info.msaa, 0)
  }
} finally {
  phone?.close()
  await browser.close()
}
