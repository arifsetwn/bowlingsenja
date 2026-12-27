import WebSocket from 'ws'
import assert from 'node:assert/strict'
import { setTimeout as delay } from 'node:timers/promises'
const url = (process.env.BASE || 'http://localhost:5173').replace('http', 'ws')
const clients = []
async function connect(data) {
  const s = new WebSocket(url)
  clients.push(s)
  s.on('message', (buf) => {
    const msg = JSON.parse(buf)
    s[msg.type] = msg
  })
  s.post = (m) => s.send(JSON.stringify({ turn: s.state?.turn, ...m }))
  s.on('open', () => s.post(data))
  await wait(() => s.state)
  return s
}
async function wait(fn, timeout = 5500) {
  const end = Date.now() + timeout
  while (!fn()) {
    if (Date.now() > end) throw Error('Timeout ' + fn)
    await delay(15)
  }
}
try {
  const tv = await connect({ type: 'host' })
  const join = { type: 'join', code: tv.session.code }
  const a = await connect(join)
  a.post({ type: 'duel' })
  await wait(() => tv.state.duel)
  const b = await connect(join)
  await wait(() => a.state.players.length === 2)
  a.post({ type: 'fun' })
  a.post({ type: 'ball', ball: 'fire' })
  b.post({ type: 'ball', ball: 'ice' })
  await wait(
    () =>
      tv.state.fun &&
      tv.state.players[0].ball === 'fire' &&
      tv.state.players[1].ball === 'ice',
  )
  a.post({ type: 'start' })
  await wait(() => tv.state.game && !tv.state.count)
  b.post({ type: 'launch', power: 1, aim: 0 })
  await delay(100)
  assert.ok(!tv.launch)
  for (let i = 0; i < 14; i++) {
    const player = [a, b][tv.state.game.active]
    const turn = tv.state.turn
    tv.launch = null
    player.post({ type: 'launch', power: 1, aim: 0, super: true })
    await wait(() => tv.launch)
    assert.equal(tv.launch.special, i === 0 ? 'fire' : i === 1 ? 'ice' : null)
    const done = { type: 'done', id: turn, result: { left: 0 }, pins: [] }
    tv.post(done)
    tv.post(done)
    await wait(() => tv.state.turn !== turn && !tv.state.celebrating)
  }
  assert.equal(tv.state.game.winner, -1)
  assert.deepEqual(
    tv.state.game.cards.map((c) => c.total),
    [150, 150],
  )
  a.post({ type: 'again' })
  await wait(() => tv.state.players[0].again)
  assert.ok(tv.state.game.over)
  b.post({ type: 'again' })
  await wait(() => tv.state.count)
  assert.equal(tv.state.game.active, 1)
  assert.ok(tv.state.players.every((p) => !p.used))
  console.log('Full duel, duplicate results, tie, replay OK')
  b.close()
  await wait(() => tv.state.recover)
  await wait(() => !tv.state.game, 63000)
  assert.equal(tv.state.players.length, 1)
  assert.equal(tv.state.duel, false)
  console.log('60 second timeout OK')
} finally {
  clients.forEach((s) => s.close())
}
