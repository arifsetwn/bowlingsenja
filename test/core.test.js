import { test } from 'node:test'
import assert from 'node:assert/strict'
import R from '@dimforge/rapier3d-compat'
import { Lane, down } from '../public/physics.js'
import { Swing, swipe } from '../public/gesture.js'
await R.init()
function throwBall(lane, aim, power) {
  lane.launch(aim, power)
  let result
  for (let i = 0; !result && i < 460; i++) result = lane.step()
  assert.ok(result)
  return result
}
test('Lemparan lambat dan cepat mencapai pin, pin tersisa tetap di tempat', () => {
  const lane = new Lane()
  for (const power of [0, 0.5, 1]) {
    lane.reset()
    const r = throwBall(lane, 0, power)
    assert.ok(r.fallen > 0)
    assert.equal(r.left + r.fallen, 10)
    const positions = lane.pins.map((p) => p.translation())
    lane.launch(0.2, 1)
    assert.deepEqual(
      lane.pins.map((p) => p.translation()),
      positions,
    )
    while (lane.ball) lane.step()
    assert.ok(lane.pins.length <= r.left)
  }
  lane.world.free()
})
test('Parit kedua sisi tetap mengunci bola dan tidak menjatuhkan pin', () => {
  const lane = new Lane()
  for (const a of [-1, 1]) {
    lane.launch(a, 0.5)
    let result
    while (!result) {
      result = lane.step()
      if (lane.gutter && lane.ball)
        assert.ok(lane.ball.translation().x * a > 1.65)
    }
    assert.deepEqual(result, { gutter: true, left: 10, fallen: 0 })
  }
  lane.world.free()
})
test('Pin goyang yang kembali tegak bertahan sampai evaluasi akhir', () => {
  const lane = new Lane()
  const pin = lane.pins[0]
  pin.setAngvel({ x: 0.4, y: 0, z: 0 }, true)
  throwBall(lane, 1, 0)
  assert.ok(lane.pins.includes(pin))
  assert.equal(down(pin.translation(), { x: 0.6, z: 0 }), true)
  lane.world.free()
})
test('Usap pendek dan ayunan tanpa tombol tidak dihitung', () => {
  assert.equal(swipe(30, 100), null)
  assert.ok(swipe(100, 300) < swipe(100, 100))
  const swing = new Swing()
  swing.sample({ acceleration: { x: 10, y: 0, z: 0 } })
  swing.start()
  assert.equal(swing.finish(), null)
  swing.start()
  swing.sample({ acceleration: { x: 5, y: 0, z: 0 } })
  assert.equal(swing.finish(true), 0.75)
  swing.start()
  swing.sample({ acceleration: { x: 20, y: 0, z: 0 } })
  assert.equal(swing.finish(), 1)
})
