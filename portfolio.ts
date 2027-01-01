import { projects } from './projects'
import { motion } from './motion'
import { imageUrl } from './images'
import './portfolio.css'
const labels = [
  [
    ['Personalização', 'Customization'],
    ['Orçamento', 'Quote'],
    ['WhatsApp', 'WhatsApp'],
  ],
  [
    ['Serviços', 'Services'],
    ['Blog técnico', 'Technical blog'],
    ['Busca', 'Search'],
  ],
  [
    ['Web app', 'Web app'],
    ['Replay', 'Replay'],
    ['Flutter', 'Flutter'],
  ],
  [
    ['Musculação', 'Weight training'],
    ['Horários', 'Schedule'],
    ['Visitas', 'Visits'],
  ],
  [
    ['Buquês', 'Bouquets'],
    ['Presentes', 'Gifts'],
    ['WhatsApp', 'WhatsApp'],
  ],
  [
    ['Catálogo', 'Catalog'],
    ['Sacola', 'Bag'],
    ['Pedidos', 'Orders'],
  ],
  [
    ['Serviços', 'Services'],
    ['Preços', 'Pricing'],
    ['Agendamento', 'Booking'],
  ],
] as const
const number = (i: number) => String(i + 1).padStart(2, '0')
export function artwork(i: number) {
  return `<span class="object obj${i}" aria-hidden="true"><img alt="" loading="lazy" src="${imageUrl('cover' + i)}"></span>`
}
export function portfolio(tr: (pt: string, en: string) => string) {
  return `<section id="projetos" aria-labelledby="work-title" style="--steps:${projects.length - 1}">
 <div class="works">
 <h2 id="work-title">${tr('Projetos', 'Work')}</h2>
 ${projects
   .map(
     (p, i) => `<button class="card scene${i}" aria-haspopup="dialog" ${i ? 'inert hidden' : ''}>
 <span class="poster">
 <span class="echo" aria-hidden="true">${p.name}</span>
 ${artwork(i)}
 <span class="sheet">
 <span class="folio"><b>${number(i)} / ${number(projects.length - 1)}</b>${p.url ? tr('Demonstração', 'Demo') : i === 2 ? 'Web + Mobile' : 'Web'}</span>
 <strong>${p.name}</strong>
 <span class="discipline">${tr(...p.tag)}</span>
 <span class="keywords">${labels[i].map(([a, b]) => `<span>${tr(a, b)}</span>`).join('')}</span>
 <span class="view">${tr('Ver projeto', 'View project')} <i class="ne" aria-hidden="true"></i></span>
 </span></span></button>`,
   )
   .join('')}
 <div class="work-nav"><div class="jumps">
 <button class="prev-work"><span aria-hidden="true">←</span><span class="sr">${tr('Projeto anterior', 'Previous project')}</span></button>
 ${projects.map((p, i) => `<button class="tick" aria-label="${p.name}" aria-current="${!i}"></button>`).join('')}
 <button class="next-work"><span aria-hidden="true">→</span><span class="sr">${tr('Próximo projeto', 'Next project')}</span></button>
 </div>
 <a href="#contato" class="skip-work">${tr('Contato', 'Contact')} <i aria-hidden="true"></i></a>
 </div>
 <span class="sr" aria-live="polite"></span>
 </div></section>
 <div class="archive">
 <div class="archive-header"><h2>${tr('Todos os projetos', 'All projects')} <sup>(${number(projects.length - 1)})</sup></h2>
 <div class="browse"><button><i class="left"></i><span class="sr">${tr('Voltar', 'Back')}</span></button><button><i></i><span class="sr">${tr('Avançar', 'Forward')}</span></button></div></div>
 <div class="reel">${projects.map((p, i) => `<button class="mini scene${i}">${artwork(i)}<span>${p.name} <i class="ne"></i></span></button>`).join('')}</div>
 </div>`
}

export function mountPortfolio(open: (index: number, dir?: number, from?: HTMLElement) => void) {
  const section = document.querySelector<HTMLElement>('#projetos')!
  const stage = section.querySelector<HTMLElement>('.works')!
  const cards = Array.from(stage.querySelectorAll<HTMLButtonElement>('.card'))
  const ticks = Array.from(stage.querySelectorAll<HTMLButtonElement>('.tick'))
  const last = cards.length - 1
  let active = 0
  const current = () => cards[active]
  const reel = document.querySelector<HTMLElement>('.reel')!
  const minis = Array.from(reel.querySelectorAll<HTMLButtonElement>('.mini'))
  minis.forEach((btn, i) => (btn.onclick = () => open(i, 0, btn)))
  function fan() {
    const middle = reel.clientWidth / 2
    for (const btn of minis) {
      const d = (btn.offsetLeft + btn.offsetWidth / 2 - reel.scrollLeft - middle) / middle
      btn.style.transform = motion.reduced
        ? 'none'
        : `rotateY(${-d * 30}deg) translateZ(${-Math.abs(d) * 95}px)`
    }
  }
  document.querySelectorAll<HTMLButtonElement>('.browse button').forEach((btn, i) => {
    btn.onclick = () => {
      const distance = minis[1].offsetLeft - minis[0].offsetLeft
      const end = reel.scrollWidth - reel.clientWidth
      const left = i
        ? reel.scrollLeft >= end - 1
          ? 0
          : reel.scrollLeft + distance
        : reel.scrollLeft < 1
          ? end
          : reel.scrollLeft - distance
      reel.scrollTo({ left, behavior: motion.reduced ? 'instant' : 'smooth' })
    }
  })
  reel.onscroll = fan
  motion.events.addEventListener('change', fan)
  new ResizeObserver(fan).observe(reel)
  fan()
  cards[1].querySelector('img')!.loading = 'eager'
  const step = () => (section.offsetHeight - stage.offsetHeight) / last
  let entered = false
  function change(i: number, first = false) {
    if (i === active && !first) return
    const prev = current()
    const focus = prev === document.activeElement
    if (!first) prev.inert = true
    active = i
    const card = current()
    card.hidden = false
    const next = cards[i + 1]?.querySelector('img')
    if (next) next.loading = 'eager'
    card.inert = false
    if (focus) card.focus({ preventScroll: true })
    ticks.forEach((t, k) => t.setAttribute('aria-current', String(k === active)))
    stage.querySelector('[aria-live]')!.textContent = projects[i].name
    for (const c of cards) {
      c.getAnimations({ subtree: true }).forEach((a) => a.cancel())
      c.hidden = c !== card && c !== prev
    }
    if (motion.reduced) {
      if (prev !== card) prev.hidden = true
      return
    }
    const timing = {
      duration: 520,
      easing: 'cubic-bezier(.22,.74,.18,1)',
      fill: 'backwards' as const,
    }
    const word = document.createElement('span')
    word.className = 'wipe'
    word.textContent = projects[i].name.split(' ')[0]
    word.style.backgroundImage = `url("${imageUrl('cover' + i)}"),linear-gradient(var(--glow),var(--tint))`
    word.ariaHidden = 'true'
    card.append(word)
    const flash = word.animate(
      [
        { transform: 'scale(.62)', opacity: 0 },
        { transform: 'scale(1)', opacity: 1, offset: 0.32 },
        { transform: 'scale(11)', opacity: 0 },
      ],
      { duration: 410, easing: 'cubic-bezier(.42,0,.64,1)' },
    )
    flash.onfinish = flash.oncancel = () => word.remove()
    const fade = card
      .querySelector('.poster')!
      .animate([{ opacity: 0 }, { opacity: 1 }], { ...timing, delay: 155, duration: 170 })
    fade.onfinish = () => {
      if (prev !== current()) prev.hidden = true
    }
    card.querySelector('.sheet')!.animate(
      [
        { transform: 'translateY(40px)', opacity: 0 },
        { transform: 'none', opacity: 1 },
      ],
      { ...timing, delay: 180 },
    )
    card
      .querySelector('.object')!
      .animate([{ transform: 'translate(7%,8%) scale(.86) rotate(6deg)' }, { transform: 'none' }], {
        ...timing,
        delay: 135,
        duration: 730,
      })
  }
  function sync() {
    if (document.querySelector('dialog[open]')) return
    const y = -section.getBoundingClientRect().top
    const first = !entered && y > -stage.offsetHeight * 0.48 && y < step() / 2
    if (first || y >= 0) entered = true
    if (y < -stage.offsetHeight) entered = false
    change(Math.max(0, Math.min(last, Math.round(y / step()))), first)
  }
  function go(i: number) {
    const n = (i + cards.length) % cards.length
    window.scrollTo({
      top: scrollY + section.getBoundingClientRect().top + n * step(),
      behavior: 'instant',
    })
    sync()
  }
  cards.forEach((c, i) => (c.onclick = () => open(i)))
  ticks.forEach((t, i) => (t.onclick = () => go(i)))
  stage.querySelector<HTMLButtonElement>('.prev-work')!.onclick = () => go(active - 1)
  stage.querySelector<HTMLButtonElement>('.next-work')!.onclick = () => go(active + 1)
  stage.onkeydown = (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      go(active + (e.key === 'ArrowRight' ? 1 : -1))
    }
  }
  let start: Touch | undefined
  stage.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 ? e.touches[0] : undefined
    },
    { passive: true },
  )
  stage.addEventListener(
    'touchend',
    (e) => {
      if (!start) return
      const end = e.changedTouches[0],
        dx = end.clientX - start.clientX
      if (Math.abs(dx) > Math.max(50, 1.6 * Math.abs(end.clientY - start.clientY)))
        go(active + (dx < 0 ? 1 : -1))
      start = undefined
    },
    { passive: true },
  )
  stage.onpointermove = (e) => {
    if (e.pointerType !== 'mouse' || motion.reduced) return
    const rect = stage.getBoundingClientRect()
    stage.style.setProperty('--mx', e.clientX - rect.left + 'px')
    stage.style.setProperty('--my', e.clientY - rect.top + 'px')
    stage.style.setProperty('--dx', ((e.clientX - rect.left) / rect.width - 0.5) * 32 + 'px')
    stage.style.setProperty('--dy', ((e.clientY - rect.top) / rect.height - 0.5) * 24 + 'px')
  }
  stage.onpointerleave = () => {
    stage.style.removeProperty('--mx')
    stage.style.removeProperty('--my')
    stage.style.removeProperty('--dx')
    stage.style.removeProperty('--dy')
  }
  window.addEventListener('scroll', sync, { passive: true })
  new ResizeObserver(sync).observe(section)
  sync()
}
