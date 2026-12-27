// Run in a separate TV tab. Exercise the normal room and controller protocol.
export function run(code, metrics) {
  const panel = document.createElement('div')
  panel.id = 'benchmark'
  panel.style.cssText =
    'position:fixed;bottom:5%;left:4%;background:#16112fee;padding:.6em;border-radius:.6em;font-size:1.22vw;white-space:pre-line;max-width:33vw'
  document.body.append(panel)
  const history = []
  let pending = false,
    complete = false,
    turn = '',
    timer,
    start = performance.now()
  const ws = new WebSocket(location.origin.replace(/^http/, 'ws'))
  function stop(message) {
    if (complete) return
    complete = true
    clearTimeout(timer)
    panel.textContent = message
    panel.dataset.done = JSON.stringify({ message, history })
    ws.close()
  }
  function watchdog() {
    clearTimeout(timer)
    timer = setTimeout(() => stop('Terhenti • server tidak merespons'), 30000)
  }
  function send(data) {
    watchdog()
    ws.send(JSON.stringify(data))
  }
  panel.textContent = 'Menyiapkan uji 11 pertandingan'
  ws.onopen = () => send({ type: 'join', code })
  ws.onclose = () => stop('Terhenti • koneksi terputus')
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data)
    if (m.type === 'error' || m.recover)
      return stop(m.message || 'Terhenti • TV terputus')
    if (m.type !== 'state' || complete) return
    watchdog()
    if (!m.game) {
      send({ type: 'start', turn: m.turn })
      return
    }
    if (m.count) {
      pending = false
      return
    }
    if (m.busy || m.celebrating || pending) return
    if (m.game.over) {
      pending = true
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (complete) return
          const report = JSON.parse(metrics.dataset.report)
          const heap = performance.memory?.usedJSHeapSize
          history.push({
            ...report,
            score: m.game.cards[0].total,
            seconds: Math.round((performance.now() - start) / 1000),
            heapMB: heap ? Math.round(heap / 1048576) : null,
          })
          panel.dataset.history = JSON.stringify(history)
          if (history.length === 11) {
            const stable = history.every(
              (h) =>
                h.textures === report.textures &&
                h.geometries === report.geometries,
            )
            const pass =
              stable &&
              report.impacts === 30 &&
              report.p50 <= 34 &&
              report.p95 <= 50
            stop(
              '11 pertandingan selesai • ' +
                (pass ? 'Target render tercapai' : 'Perlu evaluasi') +
                '\n' +
                report.impacts +
                ' benturan · p50 ' +
                report.p50 +
                ' ms · p95 ' +
                report.p95 +
                ' ms\n' +
                report.width +
                '×' +
                report.height +
                ' · ' +
                report.geometries +
                ' geo · ' +
                report.textures +
                ' tex\nHeap JS (MB) ' +
                history.map((h) => h.heapMB ?? '–').join(' / '),
            )
          } else {
            start = performance.now()
            send({ type: 'again', turn: m.turn })
          }
        }),
      )
    } else if (turn !== m.turn) {
      turn = m.turn
      panel.textContent =
        'Uji TV · ' +
        (history.length + 1) +
        '/11 · Frame ' +
        m.game.frame +
        '/5'
      send({ type: 'launch', turn, aim: 0.08, power: 1 })
    }
  }
  watchdog()
}
