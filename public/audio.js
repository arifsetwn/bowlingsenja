let ctx,
  master,
  noise,
  rolling,
  beat = 0,
  settings = { sound: true, music: true }
function tone(hz, length, volume = 0.075, delay = 0) {
  if (!ctx || !settings.sound) return
  const at = ctx.currentTime + delay,
    osc = ctx.createOscillator(),
    gain = ctx.createGain()
  osc.frequency.value = hz
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(master)
  osc.start(at)
  osc.stop(at + length)
}
function unlock() {
  if (!window.AudioContext) return
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.connect(ctx.destination)
    master.gain.value = Number(settings.sound)
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    setInterval(() => {
      if (
        !settings.music ||
        settings.busy ||
        settings.paused ||
        settings.recover
      )
        return
      const note = [0, 7, 12, 16, 14, 7, 12, 7, -3, 4, 9, 12, 7, 4, 2, 7][
        beat++ % 16
      ]
      tone(220 * 2 ** (note / 12), 0.45, 0.023)
      if (beat % 4 === 1) tone(beat % 16 < 9 ? 110 : 92.5, 0.8, 0.04)
    }, 290)
  }
  ctx.resume().then(() => {
    document.getElementById('unlock').hidden = true
  })
}
for (const event of ['pointerdown', 'keydown']) addEventListener(event, unlock)
export function configure(m) {
  settings = m
  if (master) master.gain.value = Number(m.sound)
  if (!m.busy && rolling) {
    rolling.stop()
    rolling = null
  }
}
function burst(hz, duration, volume, delay = 0) {
  if (!ctx) return
  const source = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain()
  const at = ctx.currentTime + delay
  source.buffer = noise
  source.loop = true
  filter.frequency.value = hz
  gain.gain.setValueAtTime(volume, at)
  gain.gain.exponentialRampToValueAtTime(0.001, at + duration)
  source.connect(filter).connect(gain).connect(master)
  source.start(at)
  source.stop(at + duration)
  return source
}
export function roll(power) {
  rolling = burst(190 + power * 260, 6, 0.48)
}
export function impact(gutter) {
  if (rolling) {
    rolling.stop()
    rolling = null
  }
  if (gutter) {
    tone(155, 0.32)
    tone(98, 0.38, 0.1, 0.16)
    return
  }
  for (let i = 0; i < 7; i++) {
    burst(2100 + i * 200, 0.13, 0.36, i * 0.038)
    tone(350 + i * 69, 0.12, 0.12, i * 0.038)
  }
}
export function fanfare(mark) {
  const notes = mark === 'STRIKE!' ? [523, 659, 784, 1047, 1319] : [659, 988]
  notes.forEach((n, i) => tone(n, 0.45, 0.11, i * 0.11))
}

export function clap() {
  if (!ctx || !settings.sound) return
  for (const delay of [0, 0.17, 0.34]) {
    burst(1650, 0.098, 0.21, delay)
    burst(2900, 0.074, 0.12, delay + 0.015)
  }
}
