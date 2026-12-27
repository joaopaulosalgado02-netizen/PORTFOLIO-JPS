import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  for (const width of [1440, 390]) {
    const mobile = width === 390
    const p = await browser.newPage({
      viewport: { width, height: mobile ? 844 : 900 },
      hasTouch: mobile,
      isMobile: mobile,
    })
    p.setDefaultTimeout(10000)
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    await p.goto(process.env.URL || 'http://localhost:3000/')
    await p.evaluate(() => document.fonts.ready)
    await p.waitForSelector('footer')
    const click = async (selector) => (mobile ? p.tap(selector) : p.click(selector))
    assert.equal(await p.locator('#sobre a').count(), 0)
    assert.equal(await p.locator('.profiles a[aria-label="GitHub"]').count(), 1)
    const snap = async (key) => {
      if (process.env.CAPTURE)
        await p.screenshot({ path: process.env.CAPTURE + '/' + key + width + '.png' })
    }
    if (!mobile) {
      await p.hover('header nav a[href="#projetos"]')
      const x = await p.locator('header nav').evaluate((el) => el.style.getPropertyValue('--trace-x'))
      await p.hover('header nav a[href="#sobre"]')
      await p.waitForTimeout(550)
      assert.notEqual(
        x,
        await p.locator('header nav').evaluate((el) => el.style.getPropertyValue('--trace-x')),
      )
      await snap('nav')
    }
    for (const [area, target] of [
      ['header', 'sobre'],
      ['footer', 'inicio'],
      ['header', 'contato'],
      ['footer', 'projetos'],
      ['footer', 'sobre'],
    ]) {
      if (area === 'footer')
        await p.evaluate(() => document.querySelector('footer').scrollIntoView({ behavior: 'instant' }))
      const start = await p.evaluate(() => scrollY)
      await click(area + ' nav a[href="#' + target + '"]')
      await p.waitForFunction((start) => Math.abs(scrollY - start) > 1, start)
      await p.waitForFunction(
        (id) => document.activeElement?.closest('#' + id) && document.activeElement.matches('h1,h2'),
        target,
      )
      assert.equal(new URL(p.url()).hash, '#' + target)
      assert(Math.abs((await p.locator('#' + target).boundingBox()).y) < 1.2)
      const dest = p.locator('#' + target)
      assert(await dest.evaluate((el) => el.classList.contains('arriving')))
      await p.waitForTimeout(450)
      await snap(target)
      if (target === 'sobre') await p.waitForTimeout(900)
    }
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await click('#motion')
    await click('header nav a[href="#sobre"]')
    assert(Math.abs((await p.locator('#sobre').boundingBox()).y) < 1.2)
    await p.click('#lang')
    assert((await p.locator('#sobre p').first().textContent()).startsWith('I’m João,'))
    assert.deepEqual(errors, [])
    console.log('OK navigation', width)
    await p.close()
  }
} finally {
  await browser.close()
}
