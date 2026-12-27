export function percentile(samples, q) {
  if (!samples.length) return null
  const sorted = samples.slice().sort((a, b) => a - b)
  return Math.round(sorted[Math.ceil(q * sorted.length) - 1] * 100) / 100
}
export class FrameMonitor {
  constructor() {
    this.impacts = []
    this.start()
  }
  start() {
    this.frames = []
    this.contact = -1
    this.elapsed = 0
  }
  step(ms) {
    this.elapsed += ms
    this.frames.push(ms)
  }
  hit() {
    this.contact = this.elapsed
  }
  finish() {
    const p50 = percentile(this.frames, 0.5),
      p95 = percentile(this.frames, 0.95)
    if (this.contact >= 0) {
      let t = 0
      const frames = this.frames.filter((ms) => {
        t += ms
        return t >= this.contact && t - ms < this.contact + 500
      })
      this.impacts.push(frames)
      if (this.impacts.length > 30) this.impacts.shift()
    }
    return { p50, p95, slow: this.frames.length >= 15 && p50 > 34 }
  }
  summary() {
    const frames = this.impacts.flat()
    return {
      impacts: this.impacts.length,
      samples: frames.length,
      p50: percentile(frames, 0.5),
      p95: percentile(frames, 0.95),
    }
  }
}
