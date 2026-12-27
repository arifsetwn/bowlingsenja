import test from 'node:test'
import assert from 'node:assert/strict'
import { FrameMonitor, percentile } from '../public/performance.js'

test('Persentil memakai peringkat terdekat dan tidak mengubah sampel', () => {
  const a = [250, ...Array(19).fill(16)]
  assert.equal(percentile(a, 0.95), 16)
  assert.equal(a[0], 250)
  assert.equal(percentile([], 0.95), null)
})
test('Jendela pengukuran mencakup bingkai kontak dan setengah detik berikutnya', () => {
  const monitor = new FrameMonitor()
  monitor.step(150)
  monitor.step(55)
  monitor.hit()
  for (let i = 0; i < 25; i++) monitor.step(20)
  monitor.step(250)
  monitor.finish()
  assert.deepEqual(monitor.impacts[0], [55, ...Array(25).fill(20)])
  assert.equal(monitor.summary().p95, 20)
})
test('Tidak memasukkan parit atau data lama ke dalam 30 benturan terbaru', () => {
  const monitor = new FrameMonitor()
  for (let i = 0; i < 32; i++) {
    monitor.start()
    monitor.step(i ? 17 : 90)
    if (i !== 1) monitor.hit()
    monitor.finish()
  }
  assert.deepEqual(monitor.summary(), {
    impacts: 30,
    samples: 30,
    p50: 17,
    p95: 17,
  })
})
test('Pengurangan resolusi hanya setelah beban berkelanjutan', () => {
  const monitor = new FrameMonitor()
  for (let i = 0; i < 14; i++) monitor.step(40)
  assert.equal(monitor.finish().slow, false)
  monitor.step(40)
  assert.equal(monitor.finish().slow, true)
  monitor.start()
  for (let i = 0; i < 30; i++) monitor.step(i === 0 ? 180 : 33.33)
  assert.equal(monitor.finish().slow, false)
})
