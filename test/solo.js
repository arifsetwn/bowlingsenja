import { chromium } from 'playwright'
import WebSocket from 'ws'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
const base = process.env.BASE || 'http://localhost:5173'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
const tv = await browser.newPage({ viewport: { width: 1280, height: 720 } })
let state,
  hp,
  record = 0,
  strikes = 0
const errors = []
tv.on('pageerror', (e) => errors.push(e.message))
async function wait(condition) {
  const end = Date.now() + 12000
  while (!condition()) {
    if (Date.now() > end) throw Error(String(condition))
    await delay(25)
  }
}
try {
  await tv.goto(base)
  await tv.waitForSelector('#code:not(:empty)')
  await tv.click('#unlock')
  await tv.waitForSelector('#unlock', { state: 'hidden' })
  const code = await tv.locator('#code').innerText()
  hp = new WebSocket(base.replace('http', 'ws'))
  const send = (type, options) =>
    hp.send(JSON.stringify({ type, turn: state?.turn, ...options }))
  hp.on('open', () => send('join', { code }))
  hp.on('message', (data) => {
    const m = JSON.parse(data)
    if (m.type === 'state') state = m
  })
  await wait(() => state)
  for (const action of ['start', 'again']) {
    send(action)
    await wait(() => state.count)
    await wait(() => !state.count)
    while (!state.game.over) {
      const turn = state.turn
      send('launch', { power: 1, aim: 0.08 })
      await wait(() => state.turn !== turn)
      if (state.result.mark === 'STRIKE!') {
        strikes++
        const combo = state.result.combo
        await tv
          .locator('#burst')
          .filter({
            hasText:
              combo >= 3 ? 'SUPER COMBO!' : combo === 2 ? 'DOUBLE!' : 'STRIKE!',
          })
          .waitFor()
        if (strikes === 3) {
          await delay(420)
          await tv.screenshot({ path: 'docs/combo.png' })
        }
      }
      if (strikes === 1) {
        await tv.waitForSelector('#burst')
        await delay(430)
        await tv.screenshot({ path: '/tmp/strike.png' })
      }
      await wait(() => !state.celebrating)
    }
    if (action === 'start')
      await tv.locator('#fx.record').waitFor({ state: 'attached' })
    record = Math.max(record, state.game.cards[0].total)
    assert.equal(state.record, record)
    console.log(action, state.game.cards[0].total, record)
  }
  assert.ok(strikes > 0)
  assert.deepEqual(errors, [])
} finally {
  hp?.close()
  await browser.close()
}
