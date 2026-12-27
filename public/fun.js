import { clap } from './audio.js'
import { balls, reaction } from './balls.js'
const el = (id) => document.getElementById(id)
const mascot = el('cat'),
  line = el('line'),
  fx = el('fx')
let last = '',
  timer
function speak(text) {
  if (!window.speechSynthesis || !el('unlock').hidden) return
  const voice = speechSynthesis.getVoices().find((v) => /^id[-_]/i.test(v.lang))
  if (!voice) return
  speechSynthesis.cancel()
  const clip = new SpeechSynthesisUtterance(text)
  clip.lang = 'id-ID'
  clip.voice = voice
  clip.rate = 1.12
  clip.pitch = 1.45
  speechSynthesis.speak(clip)
}
window.speechSynthesis?.getVoices()
function pose(n, text) {
  mascot.dataset.pose = n
  mascot.style.backgroundPosition =
    (n % 3) * 50 + '% ' + (n > 2 ? 100 : 0) + '%'
  line.textContent = text
  line.hidden = !text
}
export function sparks(kind = 'hit') {
  if (document.body.classList.contains('still')) return
  const small = kind === 'hit',
    gold = kind === 'record'
  fx.replaceChildren()
  fx.className = kind
  const lite = document.documentElement.classList.contains('tv-low')
  const count = lite ? (small ? 6 : 14) : small ? 12 : 36
  for (let i = 0; i < count; i++) {
    const star = document.createElement('i'),
      angle = i * 2.4
    const radius = (small ? 8 : 17) * (1 + (i % 5) / 6)
    star.style.cssText =
      'left:' +
      (small ? 50 : gold ? (i * 97) / count : i % 2 ? 22 : 78) +
      '%;top:' +
      (small ? 42 : gold ? -4 : 35) +
      '%;color:' +
      (gold ? '#ffdf49' : ['#fff491', '#ff79bc', '#78ffef', '#ffa337'][i % 4]) +
      ';--x:' +
      Math.cos(angle) * radius +
      'vw;--y:' +
      (gold ? 110 : Math.sin(angle) * radius * 1.6 + 12) +
      'vh;animation-delay:' +
      (i % 6) * 0.045 +
      's'
    star.textContent = small || gold || i % 3 === 0 ? '★' : '▰'
    fx.append(star)
  }
}
export function updateFun(m) {
  const player = m.players[m.game?.active ?? 0]
  const key = player?.ball || 'galaxy'
  const result = m.result
  const showing = m.celebrating || (!m.game && !!result && !m.busy)
  const combo = result?.mark === 'STRIKE!' ? result.combo : 0
  const banner = el('burst')
  banner.textContent =
    combo >= 3 ? 'SUPER COMBO!' : combo === 2 ? 'DOUBLE!' : result?.mark || ''
  banner.classList.toggle('combo', combo >= 2)
  el('badge').textContent = player
    ? (m.fun ? 'FUN' : 'KLASIK') +
      ' · ' +
      balls[key][1] +
      ' ' +
      balls[key][0] +
      (m.game && m.fun && !player.used ? ' · SUPER' : '')
    : ''
  el('badge').hidden = !player || m.busy || m.game?.over || m.celebrating
  mascot.classList.toggle('playing', !!m.game || m.busy)
  if (!m.sound) window.speechSynthesis?.cancel()
  if (m.still) fx.replaceChildren()
  if (m.busy) {
    clearTimeout(timer)
    pose(1, '')
  } else if (showing) {
    const [n, text] = reaction(result)
    pose(n, text)
    if (last !== result.id) {
      last = result.id
      if (m.sound) speak(text)
      if (n === 2 || result.mark) clap()
      if (result.mark)
        sparks(result.mark === 'SPARE!' ? 'rainbow' : 'fireworks')
      if (!m.game) timer = setTimeout(() => pose(0, ''), 2200)
    }
  } else if (m.game?.over) {
    pose(3, result.record ? 'Rekor baru!' : 'Hebat!')
    if (result.record && last !== 'record' + result.id) {
      last = 'record' + result.id
      sparks('record')
    }
  } else {
    pose(0, m.game && !m.paused && !m.recover ? 'Ayo, kamu pasti bisa!' : '')
    if (m.count === 2 && m.sound) speak('Ayo, kamu pasti bisa!')
  }
  return key
}
export function skin(c, key) {
  const [, icon, , color] = balls[key]
  const g = c.createLinearGradient(0, 0, 0, 256)
  const colors = {
    fire: ['#7b1231', '#ff5927', '#ffbe30'],
    galaxy: ['#121650', '#634bfb', '#ac59fa'],
    ice: ['#296ac7', '#66e6ff', '#e3ffff'],
    lightning: ['#152a68', '#3645c8', '#091645'],
    rainbow: ['#ff4444', '#ffa13a', '#ffeb51', '#49ed93', '#39c2ff', '#894cff'],
    miko: ['#ff9721', '#ffb949', '#ffe6bb'],
  }[key]
  colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
  c.fillStyle = g
  c.fillRect(0, 0, 512, 256)
  for (let i = 0; i < 48; i++) {
    const x = (i * 167) % 512,
      y = (i * 83) % 256
    c.lineWidth = 2 + (i % 4)
    c.strokeStyle = key === 'lightning' ? '#fff476' : '#ffffff99'
    c.beginPath()
    c.moveTo(x, y)
    if (key === 'galaxy') {
      c.arc(x, y, (i % 3) + 0.5, 0, 7)
    }
    if (key === 'lightning' && i % 4 === 0) {
      c.lineTo(x - 24, y + 42)
      c.lineTo(x + 3, y + 30)
      c.lineTo(x - 20, y + 78)
    }
    if (key === 'ice') {
      c.lineTo(x + 30, y - 20)
      c.lineTo(x + 37, y + 14)
      c.closePath()
    }
    if (key === 'fire') {
      c.strokeStyle = i % 2 ? '#ffe349' : '#a71c19'
      c.bezierCurveTo(x + 16, y + 56, x + 34, y - 32, x + 62, y + 21)
    }
    c.stroke()
  }
  c.font = '54px system-ui'
  c.textAlign = 'center'
  c.fillStyle = color
  for (const x of [80, 340]) c.fillText(icon, x, 150)
}
