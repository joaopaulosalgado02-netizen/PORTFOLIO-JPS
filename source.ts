import portfolioCSS from './portfolio.css?raw'
import styles from './style.css?raw'
import shader from './flux.ts?raw'
import { motion, reveal } from './motion'
import logic from './flows.ts?raw'
import './source.css'

// Collect the live declarations from the same stylesheet that renders the page.
const css = (selector: string) =>
  Array.from(styles.matchAll(/^([^{}\n]+)\s*\{([^{}]*)\}/gm))
    .filter((rule) => rule[1].trim() === selector)
    .map((rule) => rule[0])
    .join('\n')
const examples: Record<string, string[]> = {
  replay: [
    'flows.ts · Kovenza',
    'Etapas do replay',
    'Replay stages',
    logic.split('// Replay')[1].trim(),
  ],
  type: ['style.css', 'Tipografia fluida', 'Fluid typography', css('h1')],
  model: [
    'flux.ts · GLSL',
    'Da corrente à assinatura',
    'From current to signature',
    shader.slice(shader.indexOf('float f=smoothstep'), shader.indexOf('gl_Position=')).trim(),
  ],
  grid: [
    'portfolio.css',
    'Carrossel de projetos',
    'Project carousel',
    portfolioCSS.slice(0, portfolioCSS.indexOf('/* Hardware */')).trim(),
  ],
  about: ['style.css', 'Colunas da biografia', 'About columns', css('.about-stage')],
  footer: ['style.css', 'Área de contato', 'Contact section', css('footer')],
  order: [
    'flows.ts · DiPaula',
    'Orçamento da demonstração',
    'Demo quote',
    logic.split('// Services')[0].trim(),
  ],
  services: [
    'flows.ts · FCEMP',
    'Busca da demonstração',
    'Demo search',
    logic.split('// Services')[1].split('// Replay')[0].trim(),
  ],
}
export function wireMode(host: HTMLElement) {
  const en = document.documentElement.lang === 'en'
  host.innerHTML = `<div class="mode-switch" role="group" aria-label="Design / Code">
 <button><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="7.5" cy="10" r="5.5"/><rect x="8" y="4.5" width="10" height="11" rx="2"/></svg>Design</button>
 <button><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m6 5-5 5 5 5M14 5l5 5-5 5M12 2 8 18"/></svg><span data-en="Code" data-pt="Código">${en ? 'Code' : 'Código'}</span></button></div>`
  const buttons = host.querySelectorAll('button')
  function sync() {
    const coding = document.documentElement.classList.contains('code-view')
    document.querySelectorAll('.mode-switch').forEach((group) => {
      group.classList.toggle('show-code', coding)
      group.firstElementChild!.ariaPressed = String(!coding)
      group.lastElementChild!.ariaPressed = String(coding)
    })
  }
  buttons.forEach(
    (btn, k) =>
      (btn.onclick = () => {
        if (btn.ariaPressed === 'true') return
        document.documentElement.classList.toggle('code-view', k === 1)
        if (!host.closest('dialog')) reveal(document.querySelector('.intro')!, 7)
        sync()
      }),
  )
  sync()
}
export function overlay(className: string, html: string) {
  const panel = document.createElement('dialog')
  panel.className = className
  panel.innerHTML = html
  const heading = panel.querySelector('h2')
  if (heading) {
    heading.id = className.split(' ')[0] + '-title'
    panel.setAttribute('aria-labelledby', heading.id)
  } else panel.setAttribute('aria-labelledby', 'overlay-title')
  document.body.append(panel)
  panel.addEventListener('close', () => panel.remove(), { once: true })
  let closing = false
  const close = () => {
    if (closing) return
    if (motion.reduced) {
      panel.close()
      return
    }
    closing = true
    const animation = panel.animate(
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(10px) scale(.98)' },
      ],
      { duration: 180, easing: 'ease-in' },
    )
    animation.onfinish = animation.oncancel = () => panel.close()
  }
  panel.querySelector<HTMLButtonElement>('[data-dismiss]')!.onclick = close
  panel.addEventListener('cancel', (e) => {
    if (!e.defaultPrevented && !panel.querySelector('.order-drawer:not([hidden])')) {
      e.preventDefault()
      close()
    }
  })
  panel.onclick = (e) => {
    const b = panel.getBoundingClientRect()
    if (
      e.target === panel &&
      (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
    )
      close()
  }
  panel.showModal()
  return panel
}
export function openSource(token: string, el: HTMLElement, en: boolean) {
  const [file, pt, title, code] = examples[token]
  const panel = overlay(
    'inspector',
    `<div class="sheet-head"><span class="mono">${file}</span><button data-dismiss aria-label="${en ? 'Close' : 'Fechar'}">×</button></div>
 <h2 id="overlay-title">${en ? title : pt}</h2>
 <div class="geometry mono"></div><pre tabindex="0"><code></code></pre>`,
  )
  const box = el.getBoundingClientRect(),
    computed = getComputedStyle(el)
  const dims = [Math.round(box.width) + ' × ' + Math.round(box.height) + ' px']
  if (computed.display === 'grid') dims.push('gap ' + computed.columnGap)
  if (token === 'type')
    dims.push(
      'h1 · ' + parseFloat(getComputedStyle(el.querySelector('h1')!).fontSize).toFixed(1) + 'px',
    )
  if (token === 'model') dims.push('Three.js')
  panel.querySelector('.geometry')!.textContent = dims.join('  /  ')
  panel.querySelector('code')!.textContent = code
}
