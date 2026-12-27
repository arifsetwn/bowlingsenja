import { aimPad } from './aim.js'
import { balls } from './balls.js'
import { session, title } from './session.js'
import { Swing, swipe } from './gesture.js'
const el = (id) => document.getElementById(id)
const pad = el('pad'),
  aim = el('aim'),
  info = el('info'),
  hint = el('hint')
let armed = false
for (const [key, [name, icon]] of Object.entries(balls))
  el('ball').add(new Option(icon + ' ' + name, key))
el('ball').onchange = (e) => send({ type: 'ball', ball: e.target.value })
el('fun').onclick = () => send({ type: 'fun' })
el('super').onclick = () => {
  armed = !armed
  showSuper()
}
function showSuper() {
  el('super').classList.toggle('armed', armed)
  el('super').textContent =
    (armed ? 'SUPER aktif · Batal' : 'SUPER') +
    ' · ' +
    balls[state.players[state.me].ball][0]
}
const socket = session('join')
const swing = new Swing()
let state = {},
  motion = false,
  calibrate = false,
  press,
  failures = 0
const send = (data) => {
  if (socket.readyState === 1)
    socket.send(JSON.stringify({ ...data, turn: state.turn }))
}
const direction = aimPad(aim, el('center'), (value) =>
  send({ type: 'aim', aim: value }),
)
const join = (code) => send({ type: 'join', code })
socket.onopen = () => {
  const code = new URLSearchParams(location.search).get('room')
  if (code) return
  else {
    el('join').hidden = false
    info.textContent = 'Masukkan kode di TV'
  }
}
el('join').onsubmit = (e) => {
  e.preventDefault()
  join(el('code').value)
}
socket.onclose = () => {
  cancel()
  el('menu').hidden =
    el('options').hidden =
    el('controls').hidden =
    el('join').hidden =
      true
  info.textContent = 'Terputus. Pindai ulang QR di TV.'
}
socket.onmessage = ({ data }) => {
  const m = JSON.parse(data)
  if (m.type === 'impact') {
    navigator.vibrate?.([35, 30, 45])
    return
  }
  if (m.type === 'error') {
    el('join').hidden = false
    info.textContent = m.message
    return
  }
  if (m.type !== 'state') return
  const g = m.game,
    p = m.players[m.me]
  const mine = !g ? m.me === 0 : g.active === m.me
  const blocked = m.busy || m.recover || m.count || m.celebrating
  if (g && mine && !blocked && state.turn !== m.turn) navigator.vibrate?.(45)
  if (m.turn !== state.turn || !mine || p.used) armed = false
  state = m
  const ball = balls[p.ball]
  el('fun').disabled = m.me !== 0
  el('fun').textContent = m.me
    ? m.fun
      ? 'Mode Fun'
      : 'Mode Klasik'
    : m.fun
      ? 'Fun ✓ · Ubah'
      : 'Aktifkan Fun'
  el('ball').value = p.ball
  el('ability').textContent = m.fun
    ? 'SUPER 1× · ' + ball[2]
    : m.me
      ? 'Mode dipilih P1'
      : 'Mode Klasik · Semua bola setara'
  el('super').hidden = !g || !m.fun || p.used || !!blocked || m.paused
  showSuper()
  el('join').hidden = true
  el('options').hidden = el('menu').hidden = false
  el('lobby').hidden = !!g
  el('start').hidden = m.me !== 0
  el('duel').hidden = m.me !== 0 || m.players.length === 2
  el('start').disabled = !!blocked || (m.duel && m.players.length < 2)
  el('start').textContent = m.duel
    ? m.players.length === 2
      ? 'Mulai duel'
      : 'Tunggu P2'
    : 'Mulai Solo'
  el('duel').textContent = m.duel ? 'Batal duel' : 'Duel'
  el('scores').textContent = g
    ? g.cards.map((c, i) => m.players[i].name + ' · ' + c.total).join('   /   ')
    : m.duel
      ? m.players.length === 1
        ? 'P2, pindai QR di TV'
        : 'Duel siap · P1 tekan Mulai'
      : 'Latihan bebas'
  el('pause').hidden = !g || g.over || !!blocked
  el('pause').textContent = m.paused ? 'Lanjut' : 'Jeda'
  el('back').hidden = !(g?.over || m.paused) || !!blocked
  el('again').hidden = !g?.over || !!blocked
  el('again').disabled = !!p.again
  el('again').textContent = p.again ? 'Menunggu lawan' : 'Main lagi'
  el('reset').hidden = !!g
  el('controls').hidden = !!(
    g?.over ||
    !mine ||
    m.count ||
    m.recover ||
    m.celebrating
  )
  el('still').textContent = m.still ? 'Kamera tetap' : 'Ikuti bola'
  el('sound').textContent = m.sound ? 'Suara aktif' : 'Senyap'
  el('music').textContent = m.music ? 'Musik aktif' : 'Musik mati'
  info.textContent =
    (m.me === 0 ? '● P1' : '◆ P2') +
    ' · ' +
    (title(m) || (!m.left ? 'Atur ulang pin' : 'Terhubung')) +
    (m.left && !g?.over && !m.celebrating ? ' · ' + m.left + ' pin' : '')
  if (m.paused) state.busy = !calibrate
  direction.sync(m.aim)
  cancel()
}
function render() {
  for (const c of document.querySelectorAll('#controls button'))
    c.disabled = !!(state.busy || press)
  if (state.paused) {
    el('motion').disabled = el('touch').disabled = !!press
    aim.disabled = el('center').disabled = true
  }
  pad.disabled = !!(state.paused && !calibrate) || !!state.busy || !state.left
  pad.textContent = state.busy
    ? 'Lihat TV'
    : motion
      ? press
        ? 'Ayun lalu lepas'
        : calibrate
          ? 'Tahan untuk kalibrasi'
          : 'Tahan untuk lempar'
      : '↑ Usap ke atas'
  el('touch').className = motion ? 'alt' : ''
  el('motion').className = motion ? '' : 'alt'
  el('motion').textContent = motion ? 'Kalibrasi ulang' : 'Ayunan'
  hint.textContent = motion
    ? calibrate
      ? 'Coba ayunan pendek. Bola belum dilempar.'
      : 'Tahan tombol, ayun pendek, lalu lepas jari.'
    : 'Usap lebih cepat untuk menambah tenaga.'
}
function cancel() {
  direction.cancel()
  swing.active = false
  press = null
  render()
}
function touch(message) {
  motion = calibrate = false
  if (state.paused) state.busy = true
  cancel()
  if (message) hint.textContent = message
}
el('touch').onclick = () => touch()
el('motion').onclick = async () => {
  try {
    if (!isSecureContext || !window.DeviceMotionEvent) throw Error()
    if (
      DeviceMotionEvent.requestPermission &&
      (await DeviceMotionEvent.requestPermission()) !== 'granted'
    )
      throw Error()
    motion = calibrate = true
    if (state.paused) state.busy = false
    failures = 0
    cancel()
  } catch {
    touch(
      isSecureContext
        ? 'Sensor tidak tersedia. Gunakan usapan.'
        : 'Sensor memerlukan HTTPS. Gunakan usapan.',
    )
  }
}
addEventListener('devicemotion', (e) => swing.sample(e))
el('reset').onclick = () => send({ type: 'reset' })
pad.oncontextmenu = (e) => e.preventDefault()
pad.onpointerdown = (e) => {
  if (
    press ||
    direction.tracking ||
    state.busy ||
    !state.left ||
    e.button !== 0 ||
    !e.isPrimary
  )
    return
  pad.setPointerCapture(e.pointerId)
  press = {
    y: e.clientY,
    t: performance.now(),
    id: e.pointerId,
    aim: direction.direction,
  }
  if (motion) swing.start()
  render()
}
pad.onpointerup = (e) => {
  if (!press || e.pointerId !== press.id) return
  const locked = press.aim
  const power = motion
    ? swing.finish(calibrate)
    : swipe(press.y - e.clientY, performance.now() - press.t)
  cancel()
  if (power === null) {
    if (motion && ++failures >= 2)
      touch('Ayunan belum terbaca. Coba usapan atau kalibrasi ulang.')
    else
      hint.textContent = motion ? 'Coba ayun lagi' : 'Usap lebih jauh ke atas'
    return
  }
  failures = 0
  if (calibrate) {
    calibrate = false
    if (state.paused) state.busy = true
    render()
    info.textContent = 'Kalibrasi selesai · Siap'
    return
  }
  state.busy = true
  render()
  send({ type: 'launch', aim: locked, power, super: armed })
}
pad.onpointercancel = pad.onlostpointercapture = (e) => {
  if (press?.id === e.pointerId) cancel()
}
addEventListener('blur', cancel)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) cancel()
})

for (const type of [
  'start',
  'duel',
  'again',
  'pause',
  'still',
  'sound',
  'music',
])
  el(type).onclick = () => send({ type })
el('back').onclick = () => send({ type: 'lobby' })
el('name').onchange = (e) => send({ type: 'name', name: e.target.value })
