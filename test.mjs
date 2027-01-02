import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 680],
    [768, 1024],
    [1280, 720],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      reducedMotion: width === 1440 || width === 390 ? 'no-preference' : 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e))
    if (width === 320)
      await p.addInitScript(() => (HTMLCanvasElement.prototype.getContext = () => null))
    await p.goto(process.env.URL || 'http://localhost:3000/')
    await p.waitForSelector(width === 320 ? '#model[data-engine="still"]' : 'canvas')
    await p.waitForTimeout(width === 1440 ? 2200 : 300)

    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (width !== 320) {
      await p.focus('#model')
      await p.keyboard.press('ArrowRight')
    }
    assert.equal(await p.locator('.controls').count(), 0)
    assert.equal(await p.textContent('h1 b'), 'Código')
    if (width !== 320) await p.keyboard.press('Enter')
    await p.click('#lang')
    if (width === 1440 || width === 390) {
      const track = p.locator('.reading-track[data-read-start]')
      const first = p.locator('.reading-letter').first()
      const start = Number(await track.getAttribute('data-read-start'))
      const end = Number(await track.getAttribute('data-read-end'))
      const readAt = (top) =>
        p.evaluate(async (y) => {
          window.scrollTo({ top: y, behavior: 'instant' })
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          )
          const letters = Array.from(document.querySelectorAll('.reading-letter'))
          return letters.filter((el) => +getComputedStyle(el).opacity > 0.96).length
        }, top)
      const opening = await readAt(start)
      const box = await first.boundingBox()
      assert(Math.abs(box.y + box.height - height) < 6)
      assert((await readAt(start + 45)) > opening)
      assert(Math.abs((await first.boundingBox()).y - box.y) < 2)
      const middle = await readAt((start + end) / 2)
      assert((await first.boundingBox()).y < box.y - 40)
      assert(middle > opening && middle < (await p.locator('.reading-letter').count()))
      assert.equal(await readAt(end + 3), await p.locator('.reading-letter').count())
      assert(
        Math.abs(
          (await p.locator('#projetos').boundingBox()).y -
            (await p.locator('#sobre').evaluate((s) => s.getBoundingClientRect().bottom)),
        ) < 2,
      )
      assert.equal(await readAt(start), opening)
      await readAt(0)
    } else {
      assert.equal(await p.locator('#sobre .reading-word').count(), 0)
    }
    await p.click('#audio')
    assert.equal(await p.getAttribute('#audio', 'aria-pressed'), 'true')
    await p.click('nav a[href="#projetos"]')
    await p.locator('.card').first().click()
    for (let i = 0; i < 7; i++) {
      await p.waitForSelector('.outgoing', { state: 'detached' })
      await p.click('.devices button:last-child')
      await p.locator('.showcase img').evaluate((img) => img.decode())
      assert.equal(await p.getAttribute('.showcase img', 'src'), '/phone' + i + '.webp')
      await p.click('.devices button:first-child')
      await p.locator('.showcase img').evaluate((img) => img.decode())
      assert.equal(await p.getAttribute('.showcase img', 'src'), '/desk' + i + '.webp')
      await p.click('.next')
      await p.waitForSelector('.outgoing', { state: 'detached' })
    }
    await p.click('.next')
    await p.waitForSelector('.outgoing', { state: 'detached' })
    assert.equal(await p.textContent('#caseName'), 'FCEMP')
    await p.keyboard.press('Escape')
    await p.click('nav a:last-child')
    assert.equal(await p.textContent('footer h2'), 'Let’s talk.')
    assert.deepEqual(errors, [])
    console.log('OK', width)
    await p.close()
  }
} finally {
  await b.close()
}
