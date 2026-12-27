export function card(frames) {
  let total = 0,
    waiting = false,
    strikes = 0,
    spares = 0
  const cells = frames.map((f, i) => {
    let rack = 10
    const marks = f.map((n) => {
      rack -= n
      if (rack === 0) {
        rack = 10
        if (n === 10) {
          strikes++
          return 'X'
        }
        spares++
        return '/'
      }
      return n || '–'
    })
    const bonus = f[0] === 10 ? 2 : f[0] + f[1] === 10 ? 1 : 0
    const next = frames.slice(i + 1).flat()
    let score = null
    if (
      i === 4
        ? f.length === (bonus ? 3 : 2)
        : f.length > 0 && (bonus ? next.length >= bonus : f.length === 2)
    ) {
      total += [...f, ...(i < 4 ? next.slice(0, bonus) : [])].reduce(
        (a, b) => a + b,
        0,
      )
      score = total
    } else if (bonus) waiting = true
    return { marks, score }
  })
  return { cells, total, waiting, strikes, spares }
}
export class Match {
  constructor(count, first = 0) {
    this.frames = Array.from({ length: count }, () =>
      Array.from({ length: 5 }, () => []),
    )
    this.first = this.active = first
    this.frame = 0
    this.left = 10
    this.over = false
  }
  roll(n) {
    if (this.over || !Number.isInteger(n) || n < 0 || n > this.left)
      throw Error('Invalid roll')
    const f = this.frames[this.active][this.frame]
    f.push(n)
    this.left -= n
    const mark = this.left ? '' : n === 10 ? 'STRIKE!' : 'SPARE!'
    const finished =
      this.frame === 4
        ? f.length === 3 || (f.length === 2 && f[0] + f[1] < 10)
        : !this.left || f.length === 2
    if (finished) {
      this.active = (this.active + 1) % this.frames.length
      if (this.active === this.first) {
        if (this.frame === 4) this.over = true
        else this.frame++
      }
    }
    if (!this.left || finished) this.left = 10
    return mark
  }
  get view() {
    const cards = this.frames.map(card)
    const [a, b] = cards
    return {
      cards,
      frame: this.frame + 1,
      active: this.active,
      shot: this.frames[this.active][this.frame].length + 1,
      over: this.over,
      winner: !this.over
        ? null
        : !b
          ? 0
          : a.total === b.total
            ? -1
            : Number(b.total > a.total),
    }
  }
}
