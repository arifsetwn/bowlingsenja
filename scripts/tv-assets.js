import { chromium } from 'playwright'
import { readFile, writeFile } from 'node:fs/promises'
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  for (const [file, width] of [
    ['sky.jpg', 1280],
    ['miko.png', 864],
    ['cat.png', 288],
  ]) {
    const data = await readFile('public/' + file)
    const url = await page.evaluate(
      async ({ file, width, src }) => {
        const img = new Image()
        img.src =
          'data:image/' +
          (file.endsWith('.png') ? 'png' : 'jpeg') +
          ';base64,' +
          src
        await img.decode()
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = Math.round((width * img.height) / img.width)
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL('image/webp', 0.87)
      },
      { file, width, src: data.toString('base64') },
    )
    await writeFile(
      'public/' + file.split('.')[0] + '-tv.webp',
      Buffer.from(url.split(',')[1], 'base64'),
    )
  }
} finally {
  await browser.close()
}
