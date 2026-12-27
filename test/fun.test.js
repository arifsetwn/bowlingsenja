import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Lane } from '../public/physics.js'
import { balls, reaction } from '../public/balls.js'
import R from '@dimforge/rapier3d-compat'
await R.init()
function simulate(key, aim = 0.25) {
  const lane = new Lane()
  lane.launch(aim, 0.75, key)
  let r
  for (let i = 0; i < 460 && !r; i++) r = lane.step()
  lane.world.free()
  assert.ok(r)
  return r
}
test('Enam bola dan reaksi Miko', () => {
  assert.equal(Object.keys(balls).length, 6)
  assert.deepEqual(
    [0, 2, 7].map((fallen) => reaction({ fallen })[0]),
    [5, 2, 6],
  )
  assert.equal(reaction({ mark: 'STRIKE!' })[0], 3)
  assert.equal(reaction({ mark: 'SPARE!' })[0], 4)
})
test('Pelangi memantul di kedua sisi', () => {
  for (const side of [1, -1]) {
    assert.equal(simulate(null, side).gutter, true)
    const r = simulate('rainbow', side)
    assert.equal(r.gutter, false)
    assert.ok(r.fallen > 0)
  }
})
test('Kekuatan memengaruhi simulasi, Miko tetap memakai fisika biasa', () => {
  const base = simulate(null)
  assert.deepEqual(simulate('miko'), base)
  for (const key of ['fire', 'ice', 'lightning', 'galaxy'])
    assert.notEqual(simulate(key).fallen, base.fallen)
})
