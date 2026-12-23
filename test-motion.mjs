import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'

const url = process.env.URL || 'http://localhost:3000/'
const offline = process.env.OFFLINE === '1'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const engine of ['webgl', '2d', 'still']) {
    const mobile = engine === '2d'
    const p = await browser.newPage({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1152, height: 768 },
      hasTouch: mobile,
      isMobile: mobile,
      reducedMotion: 'reduce',
      offline,
    })
    p.setDefaultTimeout(10000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    const init = (type) => {
      window.draws = 0
      const GL = WebGL2RenderingContext.prototype
      const draw = GL.drawArrays
      GL.drawArrays = function (mode, start, count) {
        if (count === 112000) window.draws++
        return draw.apply(this, arguments)
      }
      const ctx = CanvasRenderingContext2D.prototype,
        clear = ctx.clearRect
      ctx.clearRect = function () {
        window.draws++
        return clear.apply(this, arguments)
      }
      if (type !== 'webgl') {
        const old = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (id, ...args) {
          return type === 'still' || id === 'webgl2' ? null : old.call(this, id, ...args)
        }
      }
    }
    if (offline) {
      await p.evaluate(init, engine)
      await p.setContent(readFileSync(process.env.HTML_OUTPUT || 'Portfolio-JPS.html', 'utf8'))
    } else {
      await p.addInitScript(init, engine)
      await p.goto(url)
    }
    const model = p.locator('#model')
    const press = (s) => (mobile ? p.tap(s) : p.click(s))
    await p.waitForSelector('#model[data-engine="' + engine + '"]')
    // A fresh visit must animate even when the OS requests reduced motion.
    assert.equal(await p.getAttribute('html', 'data-motion'), 'full')
    assert.equal(await p.getAttribute('#motion', 'aria-label'), 'Pausar animações')
    const draws = () => p.evaluate(() => window.draws)
    if (engine !== 'still') await p.waitForFunction((n) => window.draws >= n + 4, await draws())
    await press('#motion')
    if (!offline) {
      await p.reload()
      await p.waitForSelector('#model[data-engine="' + engine + '"]')
    }
    assert.equal(await p.getAttribute('html', 'data-motion'), 'reduced')
    assert.equal(await p.getAttribute('#motion', 'aria-label'), 'Ativar animações')
    await p.waitForTimeout(250)
    const n = await draws()
    await p.waitForTimeout(200)
    assert.equal(await draws(), n)
    await press('#motion')
    assert.equal(await p.getAttribute('html', 'data-motion'), 'full')
    if (engine !== 'still') await p.waitForFunction((n) => window.draws >= n + 4, n)
    await press('#model')
    assert.equal(await model.getAttribute('aria-pressed'), 'true')
    if (engine === 'still') {
      await p.waitForTimeout(890)
      assert.equal(
        await p
          .locator('.still')
          .last()
          .evaluate((e) => getComputedStyle(e).opacity),
        '1',
      )
    } else {
      const before = await draws()
      await p.waitForFunction((n) => window.draws > n + 4, before)
    }
    await press('#model')
    assert.equal(await model.getAttribute('aria-pressed'), 'false')
    if (!offline) {
      await p.reload()
      await p.waitForSelector('#model[data-engine="' + engine + '"]')
      assert.equal(await p.getAttribute('html', 'data-motion'), 'full')
    }
    assert(
      (await p.evaluate(() => {
        document.querySelector('.card').click()
        return document.querySelector('dialog').getAnimations({ subtree: true }).length
      })) > 5,
    )
    await p.keyboard.press('Escape')
    await p.waitForSelector('dialog[open]', { state: 'detached' })
    if (engine !== 'still') await p.waitForFunction((n) => window.draws >= n + 3, await draws())
    await press('#motion')
    assert.equal(await p.getAttribute('html', 'data-motion'), 'reduced')
    assert.deepEqual(errors, [])
    console.log('OK ·', engine, offline ? 'offline' : url)
    await p.close()
  }
} finally {
  await browser.close()
}
