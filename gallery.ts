import paper from './media/p2.webp'
import gift from './media/p5.webp'
import planner from './media/p0.webp'
import factory from './media/s0.webp'
import tanks from './media/s1.webp'
import cranes from './media/s2.webp'
import { artwork } from './portfolio'
import { preview } from './loading'
import { motion } from './motion'
import { imageUrl } from './images'
import { projects } from './projects'
import './gallery.css'
import { installSpots } from './spots'
import appDesk from './media/desk-app.webp'
import appPhone from './media/phone-app.webp'
import { demo } from './demo'
import { wireMode, openSource } from './source'

const strips = [
  [planner, paper, gift],
  [factory, tanks, cranes],
  [appDesk, appPhone],
  ['espaco-1', 'professor', 'equipe-0'].map(imageUrl),
  ['b1', 'peony', 'b4'].map(imageUrl),
  ['cat-canetas', 'hero-scene', 'cat-organizadores'].map(imageUrl),
  ['groom-1', 'groom-3', 'groom-2'].map(imageUrl),
]
function motif(i: number) {
  if (i === 2)
    return `<svg class="motif" viewBox="-500 -500 1000 1000" aria-hidden="true" stroke="currentColor" fill="none">${Array.from({ length: 13 }, (_, n) => `<path transform="rotate(${n * 14})" d="M-490 0 Q-140 -410 0 0T490 0" stroke-width="2"/>`).join('')}<circle r="420"/><circle r="430"/></svg>`
  const paths = Array.from({ length: 24 }, (_, k) => {
    if (i === 0) return `<ellipse rx="135" ry="315" cy="-165" transform="rotate(${k * 15})"/>`
    return `<g transform="rotate(${k * 15})"><path d="M0 -360V-392M0 -411V-414"/><circle cy="-379" r="4"/></g>`
  }).join('')
  return `<svg aria-hidden="true" class="motif" viewBox="-500 -500 1000 1000" fill="none" stroke="currentColor">${paths}${i === 1 ? '<circle r="360"/><circle r="406"/><circle r="413"/><path d="M-500 0H500M0 -500V500"/>' : ''}</svg>`
}
const icons = [
  '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M10 19h4"/>',
].map(
  (d) =>
    `<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true">${d}</svg>`,
)

export function createGallery(dialog: HTMLDialogElement, isEnglish: () => boolean) {
  let active = 0,
    origin: HTMLElement,
    closing = false,
    mobile = false
  let spots: ReturnType<typeof installSpots> | undefined
  const cards = document.querySelectorAll<HTMLElement>('.card')
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
    dialog.querySelector<T>(selector)!
  const wrap = (index: number) => (index + projects.length) % projects.length
  const play = (target: Element, frames: Keyframe[], duration: number, delay = 0) =>
    target.animate(frames, {
      duration,
      delay,
      easing: 'cubic-bezier(.22,.78,.16,1)',
      fill: 'backwards',
    })
  function clip() {
    const r = origin.querySelector('.poster')!.getBoundingClientRect()
    return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`
  }
  function close() {
    if (closing || !dialog.open) return
    closing = true
    const finish = () => {
      dialog.close()
      dialog.replaceChildren()
      origin.focus({ preventScroll: true })
      closing = false
    }
    if (motion.reduced) {
      finish()
      return
    }
    const page = $('.case')
    const exit = play(
      page,
      [
        { clipPath: 'inset(0px)', opacity: 1 },
        { clipPath: clip(), opacity: 0 },
      ],
      470,
    )
    // Release focus even when a background tab suspends its animation timeline.
    const timer = setTimeout(() => exit.finish(), 800)
    exit.onfinish = exit.oncancel = () => {
      clearTimeout(timer)
      finish()
    }
  }
  function show(index: number, dir = 0) {
    if (closing) return
    const opening = !dialog.open
    if (opening) {
      origin = cards[index]
      mobile = false
    }
    active = wrap(index)
    const en = isEnglish(),
      lang = Number(en),
      p = projects[active]
    const sport = active === 2
    let app = false
    const next = projects[wrap(active + 1)]
    const old = dialog.firstElementChild as HTMLElement | null
    if (old) {
      old.inert = true
      old.removeAttribute('id')
      old.querySelector('h2')!.removeAttribute('id')
      old.classList.add('outgoing')
    }
    const page = document.createElement('div')
    page.className = 'case brand' + active + ' scene' + active
    page.innerHTML = `
   <div class="decoration">${motif(active)}</div>
   <button class="logo" aria-label="${en ? 'Back to projects' : 'Voltar aos projetos'}">jps.</button>
   <div class="bar">
   <button class="close">${en ? 'Close' : 'Fechar'} <span aria-hidden="true">×</span></button></div>
   <div class="case-cover">
   <div class="cover-heading"><span class="folio">${p.url ? (en ? 'Demo' : 'Demonstração') : 'JPS'} &nbsp; / &nbsp; 0${active + 1}</span>
   <strong aria-hidden="true">${p.name}</strong>
   <span>${p.tag[lang]}</span></div>
   ${artwork(active)}
   <button class="read-case">${en ? 'Explore project' : 'Explorar projeto'} ↓</button>
   </div>
   <div class="devices">${['Desktop', en ? 'Mobile' : 'Celular'].map((label, k) => `<button aria-pressed="${mobile === !!k}">${icons[k]}${label}</button>`).join('')}</div>
   <article>
   <div class="sector mono">${p.tag[lang]}</div>
   <h2 id="caseName" aria-live="polite">${p.name}</h2>
   ${sport ? `<div class="surfaces"><button aria-pressed="true">Landing page</button><button aria-pressed="false">Web app</button></div>` : ''}
   <p class="overview">${p.description[lang]}</p>
   <div class="explanation" aria-live="polite" hidden></div>
   ${
     p.url
       ? `<a class="launch visit" href="${p.url}" target="_blank" rel="noopener noreferrer">${en ? 'Open demo' : 'Abrir demonstração'} <i class="ne"></i></a>`
       : `<button class="launch">${sport ? (en ? 'Try replay' : 'Testar replay') : active ? (en ? 'Explore services' : 'Explorar serviços') : en ? 'Build a quote' : 'Simular orçamento'}</button>
   ${sport ? `<a class="external" href="https://kovenzasports.com.br/" target="_blank" rel="noopener">${en ? 'Visit site' : 'Visitar site'} <i class="ne"></i></a>` : ''}
   <button class="source-link">&lt;/&gt; ${en ? 'Demo code' : 'Código da demonstração'}</button>`
   }

   <div class="tech">${p.tech}</div>
   </article>
   <div class="exhibit"><div class="showcase screen${mobile ? ' phone' : ''}"><div class="image-area"><img alt="${en ? 'Homepage of' : 'Página inicial de'} ${p.name}" src="${imageUrl((mobile ? 'phone' : 'desk') + active)}"></div></div></div>
   <div class="story">
   <div><span class="sector mono">${en ? 'Interaction' : 'Interação'}</span><p>${p.detail[lang]}</p></div>
   <img loading="lazy" alt="${en ? 'Mobile view' : 'Versão para celular'} · ${p.name}" src="${imageUrl('phone' + active)}">
   </div>
   <div class="strip" tabindex="0" role="group" aria-label="${en ? 'Project images' : 'Imagens do projeto'} · ${p.name}">
   ${strips[active].map((src) => `<img loading="lazy" alt="" src="${src}">`).join('')}
   </div>
   <div class="pager"><div class="project-mode"></div>
    <button class="next"><div><small>${en ? 'Other project' : 'Outro projeto'}</small>${next.name}</div><span><i></i></span></button>
   </div>`
    dialog.prepend(page)
    if (opening) dialog.showModal()
    dialog.scrollTop = 0
    const frame = $('.showcase')
    const img = $<HTMLImageElement>('.showcase img')
    preview(img)
    wireMode($('.project-mode'))
    const surfaces = page.querySelectorAll<HTMLButtonElement>('.surfaces button')
    const url = () => (app ? 'https://kovenzasports.com.br/app/' : 'https://kovenzasports.com.br/')
    function renderFrame() {
      spots?.layout(mobile, app)
      preview(
        img,
        app ? (mobile ? appPhone : appDesk) : imageUrl((mobile ? 'phone' : 'desk') + active),
      )
      img.alt =
        (app
          ? en
            ? 'App login · '
            : 'Entrada do aplicativo · '
          : en
            ? 'Homepage of '
            : 'Página inicial de ') + p.name
      if (motion.reduced) frame.animate([{ opacity: 0.55 }, { opacity: 1 }], { duration: 155 })
      else
        play(
          frame,
          [
            { opacity: 0, transform: 'perspective(900px) rotateY(-16deg) scale(.91)' },
            { opacity: 1, transform: 'none' },
          ],
          470,
        )
    }
    function switchSurface(useApp: boolean) {
      if (useApp === app) return
      app = useApp
      surfaces.forEach((b, k) => (b.ariaPressed = String(!!k === app)))
      const link = $<HTMLAnchorElement>('.external')
      link.href = url()
      link.innerHTML =
        (app ? (en ? 'Open app' : 'Abrir app') : en ? 'Visit site' : 'Visitar site') +
        ' <i class="ne"></i>'
      renderFrame()
    }
    surfaces.forEach((b, k) => (b.onclick = () => switchSurface(!!k)))
    spots = p.url ? undefined : installSpots(page, active, en, switchSurface)
    spots?.layout(mobile)
    $('.read-case').onclick = () =>
      dialog.scrollTo({
        top: $('.case-cover').offsetHeight,
        behavior: motion.reduced ? 'instant' : 'smooth',
      })
    if (!p.url) {
      $('.launch').onclick = () => demo(active, en)
      $('.source-link').onclick = () =>
        openSource(sport ? 'replay' : active ? 'services' : 'order', frame, en)
    }
    const buttons = page.querySelectorAll<HTMLButtonElement>('.devices button')
    buttons.forEach(
      (b, k) =>
        (b.onclick = () => {
          if (mobile === !!k) return
          mobile = !!k
          buttons.forEach((btn) => (btn.ariaPressed = String(btn === b)))
          frame.classList.toggle('phone', mobile)
          renderFrame()
        }),
    )
    $('.close').onclick = close
    $('.logo').onclick = close
    $('.next').onclick = () => show(active + 1, 1)
    $('.close').focus({ preventScroll: true })
    if (motion.reduced) {
      old?.remove()
      // Short opacity feedback keeps click states legible without spatial motion.
      page.animate([{ opacity: 0.65 }, { opacity: 1 }], { duration: 155 })
      return
    }
    if (old) {
      const cut = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'
      play(page, [{ clipPath: cut }, { clipPath: 'inset(0px)' }], 640).onfinish = () => old.remove()
    } else {
      play(page, [{ opacity: 0 }, { opacity: 1 }], 320)
    }
    play(
      $('.cover-heading'),
      [
        { opacity: 0, transform: 'translateY(12vh) scale(.76)' },
        { opacity: 1, transform: 'none' },
      ],
      760,
      90,
    )
    play(
      $('.case-cover .object'),
      [{ transform: 'translateY(55%) scale(1.25)' }, { transform: 'none' }],
      1000,
    )
    play($('.motif'), [{ transform: 'scale(.64) rotate(-18deg)' }, { transform: 'none' }], 1150)
    page.querySelectorAll('article > *, .bar,.pager,.devices').forEach((el, k) =>
      play(
        el,
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'none' },
        ],
        420,
        180 + k * 37,
      ),
    )
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    if (!spots?.reset()) close()
  }
  dialog.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      if (!e.repeat && !spots?.reset()) close()
      return
    }
    if (e.target instanceof Element && e.target.closest('.strip')) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      if (!e.repeat) {
        const step = e.key === 'ArrowRight' ? 1 : -1
        show(active + step, step)
      }
    }
  }
  return show
}
