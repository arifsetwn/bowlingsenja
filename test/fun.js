import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const base = process.env.BASE || 'http://localhost:5173'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const tv = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const hp = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  })
  const errors = []
  for (const p of [tv, hp]) {
    p.setDefaultTimeout(20000)
    p.on('pageerror', (e) => errors.push(e.message))
  }
  await tv.goto(base)
  await tv.waitForSelector('#code:not(:empty)')
  await tv.click('#unlock')
  await hp.goto(
    base + '/hp.html?room=' + (await tv.locator('#code').innerText()),
  )
  await hp.click('#fun')
  await hp.selectOption('#ball', 'miko')
  await tv.getByText(/FUN.*Miko/).waitFor()
  await hp.click('#start')
  await hp.click('#super')
  await hp.locator('#aim').press('End')
  await tv.screenshot({ path: 'docs/fun.png' })
  await hp.screenshot({ path: 'docs/super.png' })
  async function throwBall() {
    const pad = await hp.locator('#pad').boundingBox()
    await hp.mouse.move(155, pad.y + 155)
    await hp.mouse.down()
    await hp.mouse.move(155, pad.y + 10)
    await hp.mouse.up()
    await tv.getByText('Bola melaju!').waitFor()
    await tv.getByText(/Giliran P1/).waitFor()
    await hp.waitForSelector('#pause')
  }
  await throwBall()
  assert.match(await tv.locator('#status').innerText(), /Bola 1/)
  assert.equal(await hp.isVisible('#super'), false)
  await hp.reload()
  await hp.waitForSelector('#pause')
  assert.equal(await hp.isVisible('#super'), false)
  await hp.locator('#aim').press('End')
  await throwBall()
  assert.match(await tv.locator('#status').innerText(), /Bola 2/)
  await hp.click('#pause')
  await hp.click('#back')
  await hp.selectOption('#ball', 'rainbow')
  await hp.click('#start')
  await hp.click('#super')
  await hp.locator('#aim').press('End')
  await throwBall()
  assert.ok(
    Number(await tv.locator('#left').innerText()) < 10 ||
      /2\/5/.test(await tv.locator('#status').innerText()),
  )
  assert.deepEqual(errors, [])
  console.log('Miko retry, reload, one use, rainbow OK')
} finally {
  await browser.close()
}
