import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const url = process.env.URL || 'http://localhost:3000/'
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const errors = []
try {
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 690],
    [768, 1024],
  ]) {
    const p = await browser.newPage({ viewport: { width, height }, hasTouch: width < 760 })
    p.setDefaultTimeout(10000)
    const snap = async (name) => {
      if (process.env.CAPTURE)
        await p.screenshot({ path: process.env.CAPTURE + '/' + name + width + '.png' })
    }
    p.on('pageerror', (e) => errors.push(e.message))
    await p.addInitScript(() => localStorage.setItem('jps-motion', 'reduced'))
    await p.goto(url + '#contato')
    await p.waitForSelector('footer .signature')
    await p.evaluate(() => document.fonts.ready)
    await p.waitForTimeout(200)
    assert.equal(await p.locator('#boot').count(), 0)
    const checkWidth = async () =>
      assert(
        await p.evaluate(() =>
          [document.documentElement, ...document.querySelectorAll('dialog[open],.legal-copy')].every(
            (el) => el.scrollWidth <= el.clientWidth + 1,
          ),
        ),
        'overflow ' + width,
      )
    await checkWidth()
    assert.equal(
      await p
        .locator('.eyebrow')
        .innerText()
        .then((s) => s.toLowerCase()),
      'joão paulo',
    )
    assert.match(await p.locator('#sobre p').first().textContent(), /^Sou João, /)
    assert.doesNotMatch(await p.locator('body').innerText(), /Salgado|Gomides/)
    await snap('rodape')
    const linked = p.getByRole('link', { name: 'LinkedIn', exact: true })
    assert.equal(
      decodeURI(await linked.evaluate((e) => e.href)),
      'https://www.linkedin.com/in/joão-paulo-361415458',
    )
    assert.equal(await linked.getAttribute('target'), '_blank')
    assert.equal(await p.locator('footer nav a').count(), 4)
    assert.equal(await p.locator('.profiles a[target="_blank"]').count(), 4)
    const links = p.locator('.fine-print a')
    for (const en of [false, true]) {
      if (en) {
        await p.locator('.links .circle').click()
        await p.click('#lang')
        await p.click('#theme')
        await p.locator('header nav a').last().click()
      }
      for (const i of [0, 1]) {
        const link = links.nth(i)
        await link.click()
        const hash = (en ? ['#privacy', '#terms'] : ['#privacidade', '#termos'])[i]
        assert(new URL(p.url()).hash === hash)
        const panel = p.locator('.legal[open]')
        await panel.waitFor()
        assert.doesNotMatch(await panel.innerText(), /Salgado|Gomides/)
        assert.equal(await panel.locator('h2').textContent(), await link.textContent())
        assert.equal(await panel.locator('a[href="mailto:joaopsalgs@gmail.com"]').count(), 1)
        assert((await panel.textContent()).includes('Kovenza'))
        await checkWidth()
        await snap((i ? 'termos' : 'priv') + (en ? 'EN' : ''))
        if (!en && i === 0) {
          await p.goBack()
          await panel.waitFor({ state: 'detached' })
          await p.goForward()
          await panel.waitFor()
        }
        if (i) await panel.locator('[data-dismiss]').click()
        else await p.keyboard.press('Escape')
        await panel.waitFor({ state: 'detached' })
        await p.waitForFunction(() => location.hash === '#contato')
      }
    }
    await p.locator('footer nav a').nth(1).click()
    assert.equal(new URL(p.url()).hash, '#projetos')
    await p.goto(url + '#privacidade')
    await p.reload()
    await p.waitForSelector('dialog.legal[lang="pt-BR"][open]')
    await p.keyboard.press('Escape')
    await p.waitForFunction(() => location.hash === '#contato')
    await p.close()
    console.log('OK footer', width)
  }
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  p.setDefaultTimeout(12000)
  p.on('pageerror', (e) => errors.push(e.message))
  let openJS, openImages
  const js = new Promise((done) => (openJS = done))
  const pics = new Promise((done) => (openImages = done))
  await p.route('**/*', async (r) => {
    const req = r.request()
    if (req.resourceType() === 'script') await js
    if (/\/(desk[01]|phone0)\.webp/.test(req.url())) await pics
    await r.continue()
  })
  await p.goto(url, { waitUntil: 'commit' })
  await p.waitForSelector('#boot')
  if (process.env.CAPTURE) await p.screenshot({ path: process.env.CAPTURE + '/boot.png' })
  openJS()
  await p.waitForSelector('#boot', { state: 'detached' })
  await p.locator('#projetos').evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
  await p.waitForSelector('.capture[aria-busy=true] .ghost')
  await p.waitForTimeout(1100)
  if (process.env.CAPTURE) await p.screenshot({ path: process.env.CAPTURE + '/skeleton.png' })
  const screen = p.locator('.card .capture').first()
  const before = await screen.boundingBox()
  await p.locator('.card').first().click()
  await p.waitForSelector('.image-area[aria-busy=true] .ghost')
  await p.waitForTimeout(940)
  if (process.env.CAPTURE) await p.screenshot({ path: process.env.CAPTURE + '/screen.png' })
  await p.click('.devices button:last-child')
  await p.waitForSelector('.phone .image-area[aria-busy=true] .ghost')
  openImages()
  await p.waitForSelector('.phone [data-preview=ready]')
  await p.waitForSelector('.capture[data-preview=ready]')
  assert.equal(await p.locator('.phone .ghost').count(), 0)
  assert.equal((await screen.boundingBox()).height, before.height)
  await p.keyboard.press('Escape')
  await p.waitForSelector('dialog[open]', { state: 'detached' })
  assert.deepEqual(errors, [])
  console.log('OK skeleton')
} finally {
  await browser.close()
}
