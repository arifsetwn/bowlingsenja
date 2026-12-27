import R from '@dimforge/rapier3d-compat'
export const width = 1.65,
  radius = 0.31,
  start = 3,
  slope = 0.21
export const profile = [
  [0, 0],
  [0.12, 0],
  [0.18, 0.13],
  [0.195, 0.28],
  [0.18, 0.39],
  [0.094, 0.64],
  [0.085, 0.76],
  [0.132, 0.93],
  [0.127, 1],
  [0.09, 1.065],
  [0, 1.1],
]
export function down({ x, z, y }, q) {
  return (
    Math.abs(x) > width ||
    z < -13 ||
    y < -0.1 ||
    1 - 2 * (q.x * q.x + q.z * q.z) <= Math.SQRT1_2
  )
}
const speed = (v) => Math.hypot(v.x, v.y, v.z)
export class Lane {
  constructor() {
    this.world = new R.World({ x: 0, y: -15, z: 0 })
    this.world.timestep = 1 / 60
    this.world.createCollider(
      R.ColliderDesc.cuboid(width, 0.15, 10)
        .setTranslation(0, -0.15, -3)
        .setFriction(0.45),
    )
    this.reset()
  }
  snapshot() {
    return this.pins.map((b) => ({
      p: { ...b.translation() },
      q: { ...b.rotation() },
    }))
  }
  reset(snapshot) {
    if (this.ball) {
      this.world.removeRigidBody(this.ball)
      this.ball = null
    }
    for (const b of this.pins || []) this.world.removeRigidBody(b)
    this.pins = []
    const count = snapshot?.length ?? 10
    for (let row = 0; row < 4 && this.pins.length < count; row++)
      for (let i = 0; i <= row && this.pins.length < count; i++) {
        const b = this.world.createRigidBody(
          R.RigidBodyDesc.dynamic()
            .setTranslation((i - row / 2) * 0.83, 0.001, -10 - row * 0.72)
            .setAngularDamping(0.65)
            .setLinearDamping(0.42),
        )
        const shape = (d, y, m) =>
          this.world.createCollider(
            d
              .setTranslation(0, y, 0)
              .setMass(m)
              .setFriction(0.52)
              .setRestitution(0.31),
            b,
          )
        shape(R.ColliderDesc.cylinder(0.085, 0.129), 0.085, 0.35)
        shape(R.ColliderDesc.ball(0.195), 0.28, 0.8)
        shape(R.ColliderDesc.capsule(0.21, 0.092), 0.63, 0.25)
        shape(R.ColliderDesc.ball(0.132), 0.956, 0.15)
        this.pins.push(b)
      }
    if (snapshot) {
      snapshot.forEach(({ p, q }, i) => {
        this.pins[i].setTranslation(p, true)
        this.pins[i].setRotation(q, true)
      })
    }
  }
  launch(aim, power, special = null) {
    if (this.ball) return
    this.special = special
    this.triggered = false
    if (special === 'ice') {
      for (const pin of this.pins) {
        pin.setLinearDamping(0.05)
        for (let j = 0; j < pin.numColliders(); j++) {
          const part = pin.collider(j)
          part.setFriction(0.025)
          part.setFrictionCombineRule(R.CoefficientCombineRule.Min)
        }
      }
    }
    const v = 6 + power * 8
    this.ball = this.world.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(0, radius, start)
        .setLinvel(v * aim * slope, 0, -v)
        .setAngvel({ x: -v / radius, y: 0, z: (-v * aim * slope) / radius })
        .setCcdEnabled(true),
    )
    this.world.createCollider(
      R.ColliderDesc.ball(radius)
        .setMass(special === 'fire' ? 12 : 6)
        .setFriction(0.25)
        .setRestitution(special === 'fire' ? 0.72 : 0.28),
      this.ball,
    )
    this.gutter = false
    this.elapsed = this.quiet = this.after = 0
  }
  step() {
    if (!this.ball) return
    this.world.step()
    const b = this.ball,
      p = b.translation()
    this.elapsed++
    if (
      this.special === 'rainbow' &&
      Math.abs(p.x) > width - radius &&
      p.z > -9.65 &&
      Math.sign(p.x) === Math.sign(b.linvel().x)
    ) {
      b.setLinvel({ ...b.linvel(), x: -b.linvel().x }, true)
      b.setAngvel({ ...b.angvel(), z: -b.angvel().z }, true)
      return
    }
    if (!this.gutter && p.z < -8.7 && !this.triggered) {
      this.triggered = true
      if (this.special === 'galaxy') {
        for (const pin of this.pins)
          pin.applyImpulse({ x: -pin.translation().x * 3, y: 0, z: 0 }, true)
      }
      if (this.special === 'lightning') {
        const dist = (pin) =>
          Math.hypot(pin.translation().x - p.x, pin.translation().z - p.z)
        const target = this.pins.reduce((a, c) => (dist(a) < dist(c) ? a : c))
        target.applyImpulseAtPoint(
          { x: 0, y: 0.2, z: -4 },
          { ...target.translation(), y: 0.95 },
          true,
        )
      }
    }
    if (!this.gutter && Math.abs(p.x) > width && p.z > -9.65) {
      this.gutter = true
      b.setBodyType(R.RigidBodyType.KinematicVelocityBased, true)
      b.setTranslation(
        { x: Math.sign(p.x) * (width + 0.31), y: 0.07, z: p.z },
        true,
      )
      b.setLinvel({ x: 0, y: 0, z: b.linvel().z }, true)
      for (let i = 0; i < b.numColliders(); i++) b.collider(i).setSensor(true)
    }
    if (p.z > -13 && this.elapsed < 210) return
    this.after++
    const moving = this.pins.some(
      (pin) =>
        pin.translation().y > -0.1 &&
        (speed(pin.linvel()) > 0.08 || speed(pin.angvel()) > 0.18),
    )
    this.quiet = moving ? 0 : this.quiet + 1
    if (this.quiet < 30 && this.after < 240) return
    this.world.removeRigidBody(b)
    this.ball = null
    const before = this.pins.length
    this.pins = this.pins.filter((pin) => {
      if (!down(pin.translation(), pin.rotation())) return true
      this.world.removeRigidBody(pin)
      return false
    })
    return {
      fallen: before - this.pins.length,
      left: this.pins.length,
      gutter: this.gutter,
    }
  }
}
