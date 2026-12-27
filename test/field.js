import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } })
  const base = process.env.BASE || 'http://localhost:5173'
  await tv.goto(base + '/uji.html')
  const report = tv.locator('#report')
  await tv.waitForSelector('[name=time10]')
  assert.match(await report.textContent(), /Belum lengkap/)
  await tv.evaluate(() => {
    const form = document.querySelector('form')
    for (let i = 1; i <= 10; i++) {
      form.elements['time' + i].value = i <= 8 ? 60 : 61
      form.elements['help' + i].value = 'Mandiri'
      form.elements['read' + i].value = i <= 9 ? 'Benar' : 'Salah'
    }
    form.elements.solo.value = '120 180 241'
    form.elements.duel.value = '240 480'
    form.elements.latency.value = [...Array(19).fill(150), 200].join(' ')
    form.dispatchEvent(new Event('input'))
  })
  await tv.reload()
  await tv.waitForSelector('[name=time10]')
  const value = await report.textContent()
  assert.match(value, /8\/10 · Lulus/)
  assert.match(value, /9\/10 · Lulus/)
  assert.match(value, /150 ms · Lulus/)
  assert.match(value, /2 dari 3/)
  await tv.fill('[name=latency]', Array(20).fill(151).join(' '))
  assert.match(await report.textContent(), /151 ms · Belum lulus/)
  const pending = tv.waitForEvent('download')
  await tv.click('#download')
  assert.equal((await pending).suggestedFilename(), 'uji-bowling.json')
  await tv.goto(base + '/?quality=low&stats')
  await tv.waitForSelector('#code:not(:empty)')
  const data = await tv
    .locator('#metrics')
    .evaluate((el) => JSON.parse(el.dataset.report))
  assert.equal(data.width, 960)
  assert.equal(data.height, 540)
  assert.ok(data.calls <= 60 && data.triangles <= 100000)
  console.log('Form, persistence, export, low profile OK', data)
} finally {
  await browser.close()
}
