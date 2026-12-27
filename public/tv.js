import { updateFun, sparks } from './fun.js'
import { FrameMonitor } from './performance.js'
import { session, title } from './session.js'
import { configure, roll, impact, fanfare } from './audio.js'
import R from '@dimforge/rapier3d-compat'
import { Lane } from './physics.js'
import { arena } from './scene.js'
const el = (id) => document.getElementById(id)
const status = el('status'),
  metrics = el('metrics')
const benchmark = new URLSearchParams(location.search).has('uji')
metrics.hidden = !benchmark && !location.search.includes('stats')
const monitor = new FrameMonitor()
let stats = { p50: 0, p95: 0 },
  summary = monitor.summary()
async function main() {
  await R.init()
  const lane = new Lane(),
    { renderer, draw, reduce } = arena()
  const ws = session('host')
  let state = {},
    aim = 0,
    id,
    then = 0,
    acc = 0,
    scheduled = false
  function invalidate() {
    if (scheduled) return
    scheduled = true
    requestAnimationFrame(frame)
  }
  const send = (data) => {
    if (ws.readyState === 1)
      ws.send(JSON.stringify({ ...data, turn: state.turn }))
  }
  el('solo').onclick = () => send({ type: 'players', count: 1 })
  el('duel').onclick = () => send({ type: 'players', count: 2 })
  let struck = false,
    skin = 'galaxy',
    slow = 0
  for (let i = 0; i < 14; i++) {
    const light = document.createElement('i')
    light.style.animationDelay = i * 45 + 'ms'
    el('lights').append(light)
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.game) send({ type: 'pause' })
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key))
      return
    if (
      document.activeElement.type === 'range' &&
      ['ArrowLeft', 'ArrowRight'].includes(e.key)
    )
      return
    const list = [
      ...document.querySelectorAll('button:enabled,input:enabled'),
    ].filter((b) => b.offsetWidth)
    const step = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1
    list[
      (list.indexOf(document.activeElement) + step + list.length) % list.length
    ]?.focus()
    e.preventDefault()
  })
  ws.onclose = () => {
    status.textContent = 'Koneksi terputus • Muat ulang TV'
    el('modes').hidden =
      el('pair').hidden =
      el('local').hidden =
      el('linked').hidden =
        true
  }
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    invalidate()
    switch (m.type) {
      case 'room':
        el('qr').src = m.qr
        el('address').textContent = m.address.split('//')[1]
        el('code').textContent = m.code
        if (benchmark)
          import('./benchmark.js').then(({ run }) => run(m.code, metrics))
        break
      case 'state': {
        const changed = m.turn !== state.turn
        if (m.celebrating && !m.result.left && lane.pins.length) lane.reset([])
        else if (
          (!m.celebrating && (changed || state.celebrating)) ||
          !state.turn
        )
          lane.reset(m.pins)
        configure(m)
        if (changed && m.celebrating && m.result?.mark) fanfare(m.result.mark)
        state = m
        aim = m.aim
        el('aim').value = aim * 100
        el('modes').hidden = !!m.game
        el('solo').setAttribute('aria-pressed', String(!m.duel))
        el('duel').setAttribute('aria-pressed', String(m.duel))
        el('solo').disabled = el('duel').disabled =
          m.busy || m.players.length === 2
        el('local').hidden = m.connected
        el('pair').hidden = m.connected && !(m.duel && m.players.length === 1)
        el('pair').querySelector('b').textContent = m.duel
          ? m.players.length
            ? 'P2, pindai di sini'
            : 'Pindai dengan 2 HP'
          : 'Pindai untuk main'
        el('linked').textContent = m.game
          ? m.game.over
            ? 'Pilih Main lagi di HP'
            : m.paused
              ? 'Lanjut dari HP'
              : m.recover
                ? 'Buka kembali tab yang sama'
                : m.busy
                  ? 'Lihat lintasan'
                  : 'Bidik lalu lempar'
          : m.duel
            ? m.players.length === 1
              ? 'Menunggu P2'
              : 'Duel siap · Mulai dari HP'
            : '● HP terhubung'
        document.body.classList.toggle('still', m.still)
        el('burst').hidden = !(m.celebrating && m.result?.mark)
        el('lights').hidden = el('burst').hidden || m.still
        el('burst').textContent = m.result?.mark || ''
        el('burst').className = m.result?.mark === 'SPARE!' ? 'spare' : 'strike'
        el('map').replaceChildren()
        if (!m.busy && m.pins)
          for (const { p } of m.pins) {
            const dot = document.createElement('i')
            dot.style.left = 50 + p.x * 26 + '%'
            dot.style.top = 78 + (p.z + 10) * 29 + '%'
            el('map').append(dot)
          }
        el('map').hidden = m.busy || !m.pins?.length
        skin = updateFun(m)
        showBoard(m)
        el('linked').hidden = !m.connected
        el('left').textContent = m.celebrating ? m.result.left : m.left
        if (m.celebrating)
          el('linked').textContent = m.result.fallen + ' pin jatuh'
        for (const e of el('local').children)
          for (const control of [e, ...e.querySelectorAll('input')])
            control.disabled = m.busy
        el('roll').disabled = m.busy || !m.left
        const r = m.result
        status.textContent = m.busy
          ? 'Bola melaju!'
          : !m.left
            ? 'Pin habis! Atur ulang'
            : r?.gutter
              ? 'Masuk parit'
              : r
                ? r.fallen + ' pin jatuh'
                : m.connected
                  ? 'Bidik lalu lempar'
                  : 'Latihan bebas'
        if (m.game || m.recover) status.textContent = title(m)
        else if (m.duel && !m.busy)
          status.textContent = [
            'Duel · Hubungkan 2 HP',
            'Duel · Menunggu P2',
            'Duel · Mulai dari HP P1',
          ][m.players.length]
        break
      }
      case 'aim':
        aim = m.aim
        break
      case 'reset':
        lane.reset()
        break
      case 'launch':
        struck = false
        roll(m.power)
        id = m.id
        lane.launch(m.aim, m.power, m.special)
        slow = 0
        monitor.start()
        then = performance.now()
        acc = 0
        break
    }
  }
  el('aim').oninput = (e) => send({ type: 'aim', aim: e.target.value / 100 })
  el('roll').onclick = () =>
    send({
      type: 'launch',
      aim: el('aim').value / 100,
      power: el('power').value / 100,
    })
  el('reset').onclick = () => send({ type: 'reset' })
  addEventListener('resize', invalidate)
  renderer.domElement.addEventListener('webglcontextrestored', invalidate)
  invalidate()
  function frame(now) {
    scheduled = false
    if (lane.ball) {
      const dt = Math.max(0, now - then)
      then = now
      acc += Math.min(150, dt) * (now < slow ? 0.45 : 1)
      monitor.step(dt)
      while (acc >= 1000 / 60 && lane.ball) {
        acc -= 1000 / 60
        const result = lane.step()
        if (
          !struck &&
          lane.ball &&
          (lane.gutter || lane.ball.translation().z < -9.5)
        ) {
          struck = true
          if (
            lane.gutter ||
            lane.pins.some((p) => Math.hypot(p.linvel().x, p.linvel().z) > 0.15)
          ) {
            if (!lane.gutter) monitor.hit()
            if (!lane.gutter) {
              sparks()
              send({ type: 'impact', id })
            }
            impact(lane.gutter)
          } else struck = false
        }
        if (
          lane.ball &&
          struck &&
          !slow &&
          !state.still &&
          state.fun &&
          !lane.gutter
        ) {
          let tilt = -1
          for (const pin of lane.pins) {
            const q = pin.rotation()
            const n = q.x * q.x + q.z * q.z
            if (n >= 0.146 || pin.translation().y <= 0) continue
            if (tilt >= 0) {
              tilt = -1
              break
            }
            tilt = n
          }
          if (tilt > 0.012) slow = now + 420
        }
        if (result) {
          stats = monitor.finish()
          if (stats.slow) reduce()
          if (!metrics.hidden) summary = monitor.summary()
          send({ type: 'done', id, result, pins: lane.snapshot() })
        }
      }
      if (lane.ball) invalidate()
    }
    draw(
      lane,
      aim,
      state.still,
      state.celebrating || state.game?.over,
      skin,
      state.fun,
    )
    const { calls, triangles } = renderer.info.render
    if (metrics.hidden) return
    metrics.dataset.aim = String(aim)
    if (lane.ball) return
    const { width, height } = renderer.domElement
    const { geometries, textures } = renderer.info.memory
    const report = {
      ...summary,
      width,
      height,
      calls,
      triangles,
      geometries,
      textures,
    }
    metrics.dataset.report = JSON.stringify(report)
    metrics.value =
      width +
      '×' +
      height +
      ' · ' +
      calls +
      ' calls · ' +
      triangles +
      ' tris · ' +
      geometries +
      ' geo · ' +
      textures +
      ' tex · ' +
      summary.impacts +
      ' benturan · p50 ' +
      (summary.p50 ?? stats.p50) +
      ' ms · p95 ' +
      (summary.p95 ?? stats.p95) +
      ' ms'
  }
}
main().catch((e) => {
  console.error(e)
  status.textContent =
    'Arena gagal dimuat. Coba Chrome di laptop dengan WebGL 2.'
})

function showBoard(m) {
  const board = el('board'),
    g = m.game
  board.hidden = !g
  document.querySelector('header').hidden = !!g
  if (!g) return
  board.className = g.over ? 'final' : ''
  board.replaceChildren()
  for (const [i, c] of g.cards.entries()) {
    const panel = document.createElement('section')
    panel.className = i === g.active && !g.over ? 'active' : ''
    function append(tag, text) {
      const b = document.createElement(tag)
      b.textContent = text
      panel.append(b)
    }
    append('strong', (i ? '◆ ' : '● ') + m.players[i].name)
    append('b', c.total)
    const row = document.createElement('div')
    c.cells.forEach(({ marks, score }, j) => {
      const cell = document.createElement('span')
      cell.textContent = (marks.join(' ') || '·') + '\n' + (score ?? '–')
      if (g.frame === j + 1 && !g.over) cell.className = 'current'
      row.append(cell)
    })
    panel.append(row)
    if (c.waiting) append('div', 'Bonus menunggu')
    if (g.over) append('div', c.strikes + ' strike · ' + c.spares + ' spare')
    board.append(panel)
  }
}
