import { Match } from '../match.js'
import test from 'node:test'
import assert from 'node:assert/strict'
for (const [score, rolls] of [
  [77, [10, 7, 3, 8, 1, 0, 0, 10, 10, 10]],
  [18, [...Array(8).fill(0), 6, 4, 8]],
  [19, [...Array(8).fill(0), 10, 7, 2]],
  [150, Array(7).fill(10)],
  [0, Array(10).fill(0)],
]) {
  test('Solo ' + score, () => {
    const m = new Match(1)
    rolls.forEach((n) => m.roll(n))
    assert.equal(m.over, true)
    assert.equal(m.view.cards[0].total, score)
  })
}
test('Duel bonus terpisah, giliran dan seri', () => {
  const m = new Match(2, 1)
  m.roll(10)
  assert.equal(m.active, 0)
  m.roll(10)
  assert.equal(m.view.cards[1].total, 0)
  while (!m.over) m.roll(10)
  assert.equal(m.view.winner, -1)
  assert.deepEqual(
    m.view.cards.map((c) => c.total),
    [150, 150],
  )
})
