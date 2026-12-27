export const balls = {
  galaxy: ['Galaksi', '🪐', 'Tarik pin ke tengah lintasan', '#8145fa'],
  fire: ['Api', '🔥', 'Hantam pin dengan tenaga ekstra', '#ff632c'],
  ice: ['Es', '❄️', 'Buat pin meluncur lebih jauh', '#69dcff'],
  lightning: ['Petir', '⚡', 'Sambar satu pin terdekat', '#ffe046'],
  rainbow: ['Pelangi', '🌈', 'Pantulkan bola dari tepi lintasan', '#ff67bc'],
  miko: ['Miko', '🐱', 'Ulangi lemparan jika tidak ada pin jatuh', '#ffae38'],
}
export function reaction(r) {
  if (r.retry) return [4, 'Coba lagi, yuk!']
  if (r.mark === 'STRIKE!')
    return [
      3,
      r.combo >= 3 ? 'Luar biasa!' : r.combo === 2 ? 'Dua kali!' : 'Kereeen!',
    ]
  if (r.mark === 'SPARE!') return [4, 'Mantap!']
  if (!r.fallen) return [5, 'Coba lagi, yuk!']
  if (r.fallen <= 3) return [2, 'Bagus sekali!']
  return [6, r.fallen >= 8 ? 'Wah, hampir semuanya!' : 'Hebat!']
}
