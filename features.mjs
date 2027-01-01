import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const b = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const url = process.env.URL || 'http://localhost:3000/'
const offline = process.env.OFFLINE === '1'
try {
  for (const width of [1440, 390, 320, 768]) {
    const p = await b.newPage({
      offline,
      viewport: { width, height: width === 1440 ? 900 : width === 320 ? 685 : 844 },
      reducedMotion: 'reduce',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('requestfailed', (r) => {
      if (!r.url().startsWith('data:')) errors.push(r.url().slice(0, 90))
    })
    p.setDefaultTimeout(5000)
    if (offline) await p.setContent(fs.readFileSync(process.env.HTML_OUTPUT || 'Portfolio-JPS.html', 'utf8'))
    else await p.goto(url)
    await p.evaluate(() => document.fonts.ready)
    const $ = (q) => p.locator(q)
    const click = (q) => $(q).first().click()
    const press = (k) => p.keyboard.press(k)
    async function check(name) {
      const dims = await p.evaluate(() =>
        [document.documentElement, ...document.querySelectorAll('dialog[open]')].map(
          (e) => e.scrollWidth - e.clientWidth,
        ),
      )
      assert(
        dims.every((d) => d <= 1),
        name + ' overflow ' + dims,
      )
      if (!process.env.CAPTURE || ![1440, 390].includes(width)) return
      await p.mouse.move(0, 0)
      await p.waitForTimeout(100)
      await p.screenshot({ path: '../' + name + '-' + width + '.png' })
    }
    assert.equal(await p.getAttribute('html', 'data-motion'), 'full')
    await click('#motion') // Exercise the demos with motion explicitly paused.
    await check('Inicio')
    assert.deepEqual(
      await $('main section, main footer').evaluateAll((nodes) => nodes.map((el) => el.id)),
      ['inicio', 'sobre', 'projetos', 'contato'],
    )
    for (const nav of ['header nav', 'footer nav']) {
      const hashes = await $(nav + ' a').evaluateAll((links) => links.map((a) => a.hash))
      assert.deepEqual(hashes.slice(-3), ['#sobre', '#projetos', '#contato'])
    }
    assert.equal(await $('.handset').count(), 7)
    await click('#theme')
    if (!offline) await p.reload()
    assert.equal(await $('#theme').getAttribute('aria-checked'), 'true')
    await check('Escuro')
    await click('#mode button:last-child')
    await check('Codigo')
    for (const part of ['.intro', '.art', '#sobre', '#projetos', 'footer']) {
      await click(part + ' .inspect')
      assert((await $('.inspector code').innerText()).length > 25)
      await check('Trecho-' + part.replace(/[^a-z]/g, ''))
      await press('Escape')
    }
    await click('#mode button:first-child')
    await click('#theme')
    assert.equal(await $('.card').count(), 7)
    await click('nav a[href="#projetos"]')
    await check('Galeria')
    await click('.card')
    await check('DiPaula')
    for (let i = 0; i < 3; i++) {
      assert.equal(await $('#caseName').innerText(), ['DiPaula', 'FCEMP', 'Kovenza Sports'][i])
      for (const phone of [true, false]) {
        await click(phone ? '.devices button:last-child' : '.devices button:first-child')
        for (let k = 0; k < 3; k++) {
          await $('.spot').nth(k).click()
          assert(await $('.explanation').isVisible())
          if (k === 0) await check('Zoom' + i + (phone ? 'movel' : ''))
          if (k === 0 && i === 2) {
            await click('.jump')
            await $('.showcase img').evaluate((img) => img.decode())
            assert.equal(await $('.external').getAttribute('href'), 'https://kovenzasports.com.br/app/')
            await check('Aplicativo' + (phone ? 'movel' : ''))
            await $('.spot').last().click()
            await click('.jump')
          } else await press('Escape')
        }
      }
      await click('.project-mode button:last-child')
      await click('.case .source-link')
      assert((await $('.inspector code').innerText()).includes('function'))
      await press('Escape')
      await click('.project-mode button:first-child')
      await click('.launch')
      await p.evaluate(() =>
        Promise.all(Array.from(document.querySelectorAll('.demo img')).map((img) => img.decode())),
      )
      await check('Demo' + i)
      if (!i) {
        await click('.filter-row button:nth-child(2)')
        assert.equal(await $('.product:visible').count(), 3)
        await click('.product button')
        await click('.step button:last-child')
        await $('.custom-cover input').fill('João Paulo')
        await click('.swatches button:last-child')
        await $('textarea').fill('Miolo pontilhado')
        await click('.preview')
        assert.match(await $('.draft').innerText(), /João Paulo/)
        assert.match(await $('.subtotal').innerText(), /158/)
        await check('Pedido')
        await press('Escape')
        await click('.product:nth-child(2) button')
        assert.match(await $('.subtotal').innerText(), /212/)
        await click('.back')
      } else if (i === 1) {
        await $('.finder input').fill('nr13')
        assert.equal(await $('.results button:visible').count(), 1)
        assert.match(await $('.service h3').innerText(), /pressão/)
        await check('Busca')
        await $('.finder input').fill('aaaa')
        await click('.service button')
        assert.equal(await $('.results button:visible').count(), 8)
      } else {
        await click('.hardware')
        await p.waitForFunction(() => document.querySelector('video')?.currentTime > 0)
        await click('.slow')
        assert.equal(await $('video').evaluate((v) => v.playbackRate), 0.5)
        await check('Replay')
        await click('.play-again')
      }
      await click('.demo [data-dismiss]')
      await click('.next')
    }
    for (const [name, host] of [
      ['Fitness', 'fitness-academia'],
      ['Amora', 'amora-floral'],
      ['papelaria.', 'papelaria-modelo'],
      ['Casa Pet', 'casa-pet-modelo'],
    ]) {
      assert.equal(await $('#caseName').innerText(), name)
      assert.equal(await $('.visit').getAttribute('href'), 'https://' + host + '-bbwjqxqtqa-wl.a.run.app/')
      await $('.showcase img').evaluate((img) => img.decode())
      await check(name)
      await click('.next')
    }
    await press('Escape')
    await click('.next-work')
    assert.equal(await $('.tick[aria-current=true]').getAttribute('aria-label'), 'FCEMP')
    assert.equal(await $('.work-count b').innerText(), '02')
    await click('.prev-work')
    assert.equal(await $('.tick[aria-current=true]').getAttribute('aria-label'), 'DiPaula')
    await click('#lang')
    assert.equal(await $('h1 b').innerText(), 'Code')
    assert.deepEqual(errors, [])
    console.log('OK', width, offline ? 'offline' : 'online')
    await p.close()
  }
} finally {
  await b.close()
}

