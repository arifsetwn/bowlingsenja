export const clamp = (x) => Math.min(1, Math.max(0, x))
export function swipe(dy, ms) {
  return dy < 45 || ms > 1800 ? null : clamp(dy / Math.max(60, ms) / 1.25)
}
export class Swing {
  constructor() {
    this.reference = 6
  }
  start() {
    this.peak = 0
    this.previous = null
    this.active = true
  }
  sample(event) {
    if (!this.active) return
    const a = event.acceleration?.x != null ? event.acceleration : null
    const raw = a || event.accelerationIncludingGravity
    if (raw?.x == null) return
    const vector = [raw.x, raw.y, raw.z]
    if (!this.previous) this.previous = vector
    const strength = a
      ? Math.hypot(...vector)
      : Math.hypot(...vector.map((x, i) => x - this.previous[i]))
    this.previous = vector
    this.peak = Math.max(this.peak, strength)
  }
  finish(calibrate) {
    this.active = false
    if (this.peak < 1.6) return null
    if (calibrate) this.reference = Math.max(3, Math.min(9, this.peak))
    return clamp((0.75 * this.peak) / this.reference)
  }
}
