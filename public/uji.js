import { percentile } from './performance.js'
const form = document.querySelector('form'),
  report = document.querySelector('#report')
const key = 'bowling-uji-7'
for (let i = 1; i <= 10; i++) {
  const row = document.createElement('fieldset')
  row.innerHTML =
    '<b>P' +
    i +
    '</b><label>Detik<input type="number" name="time' +
    i +
    '" min="0" step="any"></label><label>Lempar<select name="help' +
    i +
    '"><option value="">—</option><option>Mandiri</option><option>Dibantu</option></select></label><label>Baca TV<select name="read' +
    i +
    '"><option value="">—</option><option>Benar</option><option>Salah</option></select></label>'
  document.querySelector('#rows').append(row)
}
const save = document.querySelector('#save')
try {
  const stored = JSON.parse(localStorage.getItem(key) || '{}')
  for (const [name, value] of Object.entries(stored))
    if (form.elements[name]) form.elements[name].value = value
} catch {}
function summary() {
  const data = Object.fromEntries(new FormData(form))
  let fast = 0,
    read = 0,
    answers = 0,
    throws = 0
  for (let i = 1; i <= 10; i++) {
    if (data['read' + i]) answers++
    if (data['read' + i] === 'Benar') read++
    if (data['help' + i] === 'Dibantu') throws++
    else if (data['help' + i] && Number(data['time' + i]) > 0) {
      throws++
      if (Number(data['time' + i]) <= 60) fast++
    }
  }
  const status = (ready, pass) =>
    !ready ? 'Belum lengkap' : pass ? 'Lulus' : 'Belum lulus'
  const list = (value) =>
    value.trim() ? value.trim().split(/\s+/).map(Number) : []
  function duration(mode, low, high) {
    const values = list(data[mode])
    if (values.some((n) => !(n > 0 && Number.isFinite(n))))
      return 'Periksa input'
    const inside = values.filter((n) => n >= low && n <= high).length
    return values.length
      ? inside + ' dari ' + values.length + ' dalam target'
      : 'Belum diukur'
  }
  const latency = list(data.latency)
  const p95 = percentile(latency, 0.95)
  const latencyResult = latency.some((n) => !Number.isFinite(n) || n < 0)
    ? 'Periksa input'
    : (p95 === null ? '' : p95 + ' ms · ') +
      status(latency.length >= 20, p95 <= 150)
  report.value = [
    'Mandiri ≤60 detik · ' + fast + '/10 · ' + status(throws === 10, fast >= 8),
    'Terbaca dari 3 m · ' + read + '/10 · ' + status(answers === 10, read >= 9),
    'Solo 2–4 menit · ' + duration('solo', 120, 240),
    'Duel 4–8 menit · ' + duration('duel', 240, 480),
    'Latensi p95 · ' + latencyResult,
  ].join('\n')
  try {
    localStorage.setItem(key, JSON.stringify(data))
    save.textContent = 'Data tersimpan di browser ini. Tidak dikirim ke server.'
  } catch {
    save.textContent =
      'Penyimpanan lokal tidak tersedia. Unduh sebelum menutup halaman.'
  }
  return { data, summary: report.value }
}
form.oninput = summary
summary()
document.querySelector('#download').onclick = () => {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(summary(), null, 2)], {
      type: 'application/json',
    }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'uji-bowling.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
