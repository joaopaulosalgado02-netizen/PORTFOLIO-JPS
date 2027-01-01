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
      reducedMotion: width === 1440 ? 'no-preference' : 'reduce',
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
    if (width === 1440) {
      const stage = p.locator('.about-stage')
      await p.waitForSelector('#sobre .reading-word')
      const readAt = (fraction) =>
        p.locator('#sobre').evaluate((section, progress) => {
          const stage = section.querySelector('.about-stage')
          window.scrollTo({
            top:
              section.getBoundingClientRect().top +
              scrollY +
              progress * (section.clientHeight - stage.offsetHeight),
            behavior: 'instant',
          })
        }, fraction)
      await readAt(0.1)
      await p.waitForFunction(
        () => +document.querySelectorAll('#sobre .reading-word')[3].style.opacity === 1,
      )
      const start = await stage.boundingBox()
      await readAt(0.55)
      await p.waitForFunction(() => {
        const words = document.querySelectorAll('#sobre p:nth-of-type(2) .reading-word')
        return +words[0].style.opacity === 1 && +words[words.length - 1].style.opacity < 0.5
      })
      const halfway = await stage.boundingBox()
      assert(Math.abs(start.y) < 2 && Math.abs(halfway.y) < 2)
      await readAt(1.02)
      await p.waitForFunction(() =>
        [...document.querySelectorAll('#sobre .reading-word')].every(
          (el) => getComputedStyle(el).opacity === '1',
        ),
      )
      assert((await stage.boundingBox()).y < 0)
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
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
