import { balls } from './public/balls.js'
import express from 'express'
import { createServer } from 'node:http'
import { createServer as secure } from 'node:https'
import { readFileSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { randomInt, randomUUID } from 'node:crypto'
import { WebSocketServer } from 'ws'
import QRCode from 'qrcode'
const app = express(),
  env = process.env
app.disable('x-powered-by')
app.get('/healthz', (_, res) =>
  res.set('Cache-Control', 'no-store').json({ ok: true }),
)
const publicUrl = env.PUBLIC_URL?.trim().replace(/\/+$/, '')
if (publicUrl) {
  const url = new URL(publicUrl)
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.pathname !== '/' ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  )
    throw Error('PUBLIC_URL harus berupa URL dasar tanpa path')
}
const server = env.CERT
  ? secure({ cert: readFileSync(env.CERT), key: readFileSync(env.KEY) }, app)
  : createServer(app)
const ip =
  Object.values(networkInterfaces())
    .flat()
    .find((n) => n.family === 'IPv4' && !n.internal)?.address || 'localhost'
app.use(express.static('public'))
app.use('/three', express.static('node_modules/three/build'))
app.get('/rapier.js', (_, res) =>
  res.sendFile('node_modules/@dimforge/rapier3d-compat/rapier.es.js', {
    root: process.cwd(),
  }),
)
const rooms = new Map()
const send = (s, data) => {
  if (s?.readyState === 1) s.send(JSON.stringify(data))
}
const valid = (x, a, b) => Number.isFinite(x) && x >= a && x <= b
import { Match } from './match.js'
function reset(r, playing = false, first = 0) {
  r.game = playing ? new Match(r.players.length, first) : null
  Object.assign(r, {
    pending: null,
    aim: 0,
    turn: randomUUID(),
    left: 10,
    pins: null,
    result: null,
    paused: false,
    count: playing ? 3 : 0,
    until: 0,
  })
  for (const p of r.players)
    Object.assign(p, { again: false, used: false, combo: 0 })
  r.special = null
}
function missing(r) {
  return !r.tv || r.players.some((p) => !p.ws)
}
function sync(r) {
  const state = {
    type: 'state',
    connected: !!r.players.length,
    fun: !!r.fun,
    players: r.players.map(({ name, ws, again, ball, used }) => ({
      ball,
      used: !!used,
      name,
      online: !!ws,
      again,
    })),
    duel: r.duel,
    busy: !!r.pending,
    turn: r.turn,
    aim: r.aim,
    left: r.left,
    result: r.result,
    game: r.game?.view,
    record: r.record,
    count: r.count,
    paused: r.paused,
    recover: missing(r)
      ? Math.max(1, Math.ceil((r.deadline - Date.now()) / 1000))
      : 0,
    celebrating: r.until > Date.now(),
    still: r.still,
    sound: r.sound,
    music: r.music,
  }
  send(r.tv, { ...state, pins: r.pins })
  r.players.forEach((p, me) => send(p.ws, { ...state, me }))
}
function tick() {
  for (const r of rooms.values()) {
    if (missing(r)) {
      if (Date.now() >= r.deadline) {
        if (!r.tv) {
          rooms.delete(r.code)
          for (const p of r.players) p.ws?.close()
          continue
        }
        r.players = r.players.filter((p) => p.ws)
        reset(r)
        r.duel = false
      }
      sync(r)
    } else if (r.count && !r.paused && Date.now() >= r.next) {
      r.next += 1000
      r.count--
      sync(r)
    } else if (r.until && Date.now() >= r.until) {
      r.until = 0
      sync(r)
    }
  }
}
setInterval(tick, 200).unref()
function handle(r, s, m) {
  const i = r.players.findIndex((p) => p.ws === s)
  const g = r.game
  if (m.type === 'impact' && s === r.tv && r.pending && m.id === r.pending) {
    send(r.players[g?.active ?? 0]?.ws, { type: 'impact' })
    return
  }
  if (m.type === 'done' && s === r.tv && r.pending && m.id === r.pending) {
    const res = m.result
    if (
      !Number.isInteger(res?.left) ||
      res.left < 0 ||
      res.left > r.left ||
      !Array.isArray(m.pins) ||
      m.pins.length !== res.left
    )
      return
    const fallen = r.left - res.left
    const player = r.players[g?.active ?? 0]
    const retry = r.special === 'miko' && fallen === 0
    if (r.special) player.used = true
    const mark = g && !retry ? g.roll(fallen) : ''
    if (player && !retry)
      player.combo = mark === 'STRIKE!' ? (player.combo || 0) + 1 : 0
    r.left = g ? g.left : res.left
    if (!retry) r.pins = r.left === 10 && g ? null : m.pins
    const record = !!(
      g?.over &&
      r.players.length === 1 &&
      g.view.cards[0].total > r.record
    )
    if (record) r.record = g.view.cards[0].total
    r.result = {
      ...res,
      fallen,
      mark,
      id: m.id,
      combo: player?.combo || 0,
      record,
      retry,
      special: r.special,
    }
    r.special = null
    r.pending = null
    r.turn = randomUUID()
    r.aim = 0
    if (g) r.until = Date.now() + (mark ? 1800 : 1000)
    return sync(r)
  }
  if (['still', 'sound', 'music'].includes(m.type)) {
    r[m.type] = !r[m.type]
    return sync(r)
  }
  if (r.pending || missing(r) || m.turn !== r.turn || r.until) return
  if (m.type === 'lobby' && g) {
    reset(r)
    return sync(r)
  }
  if (!g) {
    if (m.type === 'fun' && i === 0) {
      r.fun = !r.fun
      return sync(r)
    }
    if (
      m.type === 'ball' &&
      i >= 0 &&
      typeof m.ball === 'string' &&
      Object.hasOwn(balls, m.ball)
    ) {
      r.players[i].ball = m.ball
      return sync(r)
    }
    if (m.type === 'name' && i >= 0 && typeof m.name === 'string') {
      r.players[i].name = m.name.trim().slice(0, 10) || 'P' + (i + 1)
      return sync(r)
    }
    if (
      m.type === 'players' &&
      s === r.tv &&
      r.players.length < 2 &&
      [1, 2].includes(m.count)
    ) {
      r.duel = m.count === 2
      return sync(r)
    }
    if (m.type === 'duel' && i === 0 && r.players.length === 1) {
      r.duel = !r.duel
      return sync(r)
    }
    if (
      m.type === 'start' &&
      i === 0 &&
      r.players.length === (r.duel ? 2 : 1)
    ) {
      reset(r, true)
      r.next = Date.now() + 1000
      return sync(r)
    }
  } else {
    if (g.over) {
      if (m.type === 'again' && i >= 0) {
        r.players[i].again = true
        if (r.players.every((p) => p.again)) {
          reset(r, true, (g.first + 1) % r.players.length)
          r.next = Date.now() + 1000
        }
        sync(r)
      }
      return
    }
    if (m.type === 'pause') {
      r.paused = !r.paused
      r.next = Date.now() + 1000
      return sync(r)
    }
    if (r.count || r.paused) return
  }
  if (s !== (r.players[g?.active ?? 0]?.ws || r.tv)) return
  if (m.type === 'aim' && valid(m.aim, -1, 1)) {
    r.aim = m.aim
    send(r.tv, { type: 'aim', aim: r.aim })
  } else if (
    m.type === 'launch' &&
    valid(m.aim, -1, 1) &&
    valid(m.power, 0, 1) &&
    r.left
  ) {
    const player = r.players[i]
    r.special =
      g && r.fun && m.super === true && player && !player.used
        ? player.ball
        : null
    r.pending = r.turn
    r.aim = m.aim
    sync(r)
    send(r.tv, {
      type: 'launch',
      id: r.turn,
      aim: m.aim,
      power: m.power,
      special: r.special,
    })
  } else if (m.type === 'reset' && !g) {
    reset(r)
    sync(r)
  }
}
const wss = new WebSocketServer({ server, maxPayload: 8192 })
setInterval(() => {
  for (const s of wss.clients) {
    if (s.dead) {
      s.terminate()
      continue
    }
    s.dead = true
    s.ping()
  }
}, 5000).unref()
wss.on('connection', (s, req) => {
  let room
  s.on('pong', () => (s.dead = false))
  s.on('message', (raw) => {
    let m
    try {
      m = JSON.parse(raw)
    } catch {
      return
    }
    if (!m?.type) return
    if (room) return handle(room, s, m)
    if (m.type === 'host') {
      let r = rooms.get(m.code)
      if (!r || r.token !== m.token) {
        let code
        do {
          code = String(randomInt(100000, 1000000))
        } while (rooms.has(code))
        r = {
          code,
          token: randomUUID(),
          players: [],
          record: 0,
          duel: false,
          sound: true,
          music: true,
          still: false,
        }
        rooms.set(code, r)
        reset(r)
      }
      const old = r.tv
      r.tv = s
      room = r
      old?.close()
      if (r.pending) {
        r.pending = null
        r.turn = randomUUID()
      }
      const host = req.headers.host.replace(
        /^(localhost|127\.0\.0\.1)(?=:|$)/,
        ip,
      )
      const https =
        env.CERT ||
        req.headers['x-forwarded-proto']?.split(',')[0].trim() === 'https'
      const address =
        (publicUrl || (https ? 'https://' : 'http://') + host) + '/hp.html'
      send(s, { type: 'session', code: r.code, token: r.token })
      QRCode.toDataURL(address + '?room=' + r.code, {
        margin: 4,
        width: 384,
      }).then((qr) => send(s, { type: 'room', code: r.code, address, qr }))
      sync(r)
    } else if (m.type === 'join') {
      const r = rooms.get(m.code)
      if (!r)
        return send(s, {
          type: 'error',
          message: 'Kode salah atau kedaluwarsa',
        })
      let p = r.players.find((p) => p.token === m.token)
      if (!p) {
        if (r.game || r.players.length >= (r.duel ? 2 : 1))
          return send(s, { type: 'error', message: 'Ruang penuh' })
        p = {
          ball: 'galaxy',
          token: randomUUID(),
          name: 'P' + (r.players.length + 1),
        }
        r.players.push(p)
      }
      const old = p.ws
      p.ws = s
      room = r
      old?.close()
      send(s, { type: 'session', code: r.code, token: p.token })
      sync(r)
    }
  })
  s.on('error', () => s.terminate())
  s.on('close', () => {
    if (!room) return
    const p = room.players.find((p) => p.ws === s)
    if (!missing(room)) room.deadline = Date.now() + 60000
    if (room.tv === s) {
      room.tv = null
      room.pending = null
      room.turn = randomUUID()
    } else if (p) {
      if (!room.game && !room.pending) {
        room.players = room.players.filter((x) => x !== p)
        room.duel = false
      } else p.ws = null
    } else return
    sync(room)
  })
})
server.listen(Number(env.PORT || 5173), '0.0.0.0', () =>
  console.log('Bowling Senja', ip, server.address().port),
)
