import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
const script = readFileSync(
  new URL('../public/quality.js', import.meta.url),
  'utf8',
)
for (const [userAgent, deviceMemory, search, expected] of [
  ['Chrome desktop', 2, '', true],
  ['Chrome desktop', 8, '', false],
  ['Mozilla/5.0 (SMART-TV; Linux; Tizen 6.0)', undefined, '', true],
  ['Mozilla/5.0 (Linux; Android 11; Android TV)', 4, '', true],
  ['webOS', undefined, '?quality=normal', false],
  ['Chrome desktop', 8, '?quality=low', true],
]) {
  test('Profil ' + userAgent + ' ' + deviceMemory + ' ' + search, () => {
    const classList = new Set()
    runInNewContext(script, {
      document: { documentElement: { classList } },
      URLSearchParams,
      location: { search },
      navigator: { deviceMemory, userAgent },
    })
    assert.equal(classList.has('tv-low'), expected)
  })
}
