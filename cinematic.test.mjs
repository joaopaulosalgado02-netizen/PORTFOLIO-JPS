import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const url = process.env.URL || 'http://localhost:3000/'
const dimensions = [
  [360, 800],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1440, 900],
  [1920, 1080],
]
try {
  for (const [width, height] of dimensions) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 800,
      hasTouch: width < 800,
      reducedMotion: 'no-preference',
    })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript((dark) => {
      if (dark) localStorage.setItem('jps-theme', 'dark')
      const probe = (window.probe = { runs: 0 })
      const observe = new MutationObserver(() => {
        const root = document.documentElement
        if (!root) return
        const overlay = document.querySelector('#cinematic-intro[data-ready]')
        if (overlay && !probe.start) {
          probe.runs++
          probe.start = performance.now()
          const m = document.getElementById('jps-cut').transform.baseVal.consolidate().matrix
          probe.width = 800 * m.a
          probe.center = [400 * m.a + m.e, 150 * m.d + m.f]
          probe.locked =
            document.querySelector('main').inert && getComputedStyle(root).overflowY === 'hidden'
          probe.stage = document.querySelector('.stage').getBoundingClientRect().width
        } else if (probe.start && !root.hasAttribute('data-cinematic')) {
          probe.ms = performance.now() - probe.start
          observe.disconnect()
        }
      })
      observe.observe(document, {
        subtree: true,
        attributes: true,
        attributeFilter: ['data-ready', 'data-cinematic'],
      })
    }, width === 430)
    await page.goto(url)
    await page.waitForFunction(() => window.probe.ms, undefined, { timeout: 7000 })
    const result = await page.evaluate(() => ({
      ...window.probe,
      free: !document.querySelector('main').inert && !document.getElementById('cinematic-intro'),
      after: document.querySelector('.stage').getBoundingClientRect().width,
      overflow: document.documentElement.scrollWidth > innerWidth,
      y: scrollY,
      about: getComputedStyle(document.querySelector('#sobre')).position,
    }))
    assert.equal(result.runs, 1)
    assert(result.locked && result.free && !result.overflow)
    assert.equal(result.y, 0)
    assert.notEqual(result.about, 'sticky')
    assert(Math.abs(result.width - width * 0.75) < 1)
    assert(
      Math.abs(result.center[0] - width / 2) < 1 && Math.abs(result.center[1] - height / 2) < 1,
    )
    assert.equal(result.stage, result.after)
    // Wall-clock time includes scheduling delays on a software renderer.
    assert(result.ms >= 2400 && result.ms <= 2700, JSON.stringify(result))
    await page.reload()
    await page.waitForFunction(() => window.probe.ms, undefined, { timeout: 7000 })
    assert.equal(await page.evaluate(() => window.probe.runs), 1)
    assert.equal(await page.locator('#cinematic-intro').count(), 0)
    await page.evaluate(() =>
      document.getElementById('projetos').scrollIntoView({ behavior: 'instant' }),
    )
    const margins = await page.evaluate(() => {
      const r = (q) => document.querySelector('.selected ' + q).getBoundingClientRect()
      return [r('.base').left, innerWidth - r('.handset').right]
    })
    assert(Math.abs(margins[0] - margins[1]) < width * 0.013)
    if (width < 700) assert(margins.every((m) => Math.abs(m - width * 0.05) < 3))
    if (width === 390 || width === 1440) {
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
      await page.click('header a[href="#projetos"]')
      await page.waitForFunction(
        () => Math.abs(document.querySelector('#projetos').getBoundingClientRect().top) < 2,
      )
      assert.equal(await page.locator('#cinematic-intro').count(), 0)
      await page.reload()
      await page.waitForFunction(() => window.probe.ms, undefined, { timeout: 7000 })
      assert.equal(await page.evaluate(() => window.probe.runs), 1)
      assert.equal(await page.evaluate(() => location.hash), '#projetos')
    }
    assert.deepEqual(errors, [])
    console.log('OK', width, Math.round(result.ms), 'ms', margins.map(Math.round))
    await page.close()
  }
  for (const mode of ['reduce', 'stored', 'escape', 'link', 'change']) {
    const p = await browser.newPage({
      reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
    })
    if (mode === 'stored')
      await p.addInitScript(() => localStorage.setItem('jps-motion', 'reduced'))
    await p.goto(url + (mode === 'link' ? '#projetos' : ''))
    if (mode === 'escape') await p.keyboard.press('Escape')
    if (mode === 'change') await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.waitForSelector('.card', { state: 'attached' })
    await p.waitForFunction(
      () => !document.querySelector('#cinematic-intro') && !document.querySelector('main').inert,
      undefined,
      { timeout: 1400 },
    )
    assert.equal(
      await p.evaluate(() => document.documentElement.hasAttribute('data-cinematic')),
      false,
    )
    await p.close()
    console.log('OK', mode)
  }
} finally {
  await browser.close()
}
