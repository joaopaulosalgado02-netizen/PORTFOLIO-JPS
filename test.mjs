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
    await p.waitForFunction(() => !document.documentElement.hasAttribute('data-cinematic'))
    await p.waitForTimeout(300)

    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (width !== 320) {
      await p.focus('#model')
      await p.keyboard.press('ArrowRight')
    }
    assert.equal(await p.locator('.controls').count(), 0)
    assert.equal(await p.textContent('h1 b'), 'Código')
    if (width !== 320) await p.keyboard.press('Enter')
    await p.click('#lang')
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
