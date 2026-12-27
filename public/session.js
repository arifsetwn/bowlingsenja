export function session(role) {
  const ws = new WebSocket(location.origin.replace(/^http/, 'ws'))
  const key = 'bowling-' + role
  const saved = JSON.parse(sessionStorage.getItem(key) || '{}')
  const code = new URLSearchParams(location.search).get('room') || saved.code
  ws.addEventListener('open', () => {
    if (role === 'host' || code)
      ws.send(JSON.stringify({ type: role, code, token: saved.token }))
  })
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.type === 'session') sessionStorage.setItem(key, JSON.stringify(m))
    if (m.type === 'error') sessionStorage.removeItem(key)
  })
  ws.addEventListener('close', (e) => {
    if (e.code === 1006) setTimeout(() => location.reload(), 1500)
  })
  return ws
}
export function title(m) {
  const g = m.game
  if (m.recover && !m.busy) return 'Sambung ulang · ' + m.recover + ' dtk'
  if (m.paused) return 'Jeda'
  if (m.count) return 'Siap · ' + m.count
  if (m.busy) return 'Bola melaju!'
  if (m.celebrating && m.result)
    return (
      (m.result.retry ? 'Miko · Lempar lagi!' : '') ||
      m.result.mark ||
      (m.result.gutter ? 'Masuk parit' : m.result.fallen + ' pin jatuh')
    )
  if (!g) return ''
  if (g.over)
    return g.cards.length === 1
      ? 'Rekor sesi · ' + m.record
      : g.winner === -1
        ? 'Seri'
        : m.players[g.winner].name + ' menang!'
  return (
    'Giliran ' +
    m.players[g.active].name +
    ' · ' +
    g.frame +
    '/5 · Bola ' +
    g.shot
  )
}
