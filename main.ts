import { mountAbout } from './about'
import { setupNavigation } from './navigation'
import { portfolio, mountPortfolio } from './portfolio'
import { motion, reveal, motionLabel } from './motion'
import { contact, setupFooter } from './footer'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/inter-tight/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import { setup } from './interface'
import { gsap } from 'gsap'
const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
const all = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q))

import { installFlow } from './flow-control'
let current = 0
const model = $('#model')
import { createGallery } from './gallery'
let english = false
const tr = (pt: string, en: string) => `<span data-en="${en}">${pt}</span>`
const dialog = document.createElement('dialog')
document.body.append(dialog)
dialog.setAttribute('aria-labelledby', 'caseName')
$('#rest').innerHTML = `
<div class="reading-track"><div class="reading-frame"><div class="reading-sheet">
<section id="sobre"><div class="about-stage">
<h2>${tr('Sobre', 'About')}<svg aria-hidden="true" viewBox="0 0 215 18" fill="none" stroke-linecap="round">
<path id="reading-line" pathLength="1" d="M2 10C50 10 59 -3 111 5S165 11 211 8"/>
<use href="#reading-line" stroke="var(--hair)" stroke-width="2"/>
<use class="reading-path" href="#reading-line" stroke="var(--fire)" stroke-width="3" stroke-dasharray="1"/>
</svg></h2>
<div><p>${tr('Sou João, estudante de desenvolvimento de software. Na web, crio sites para empresas. No mobile, meu foco é Flutter e Dart.', 'I’m João, a software development student. I build websites for businesses and focus on Flutter and Dart for mobile apps.')}</p>
<p>${tr('Gosto de começar pelo que a pessoa veio fazer. Na DiPaula, por exemplo, ela pode montar um pedido enquanto navega pela vitrine e levar a seleção direto para o WhatsApp.', 'I like to start with what someone came to do. On DiPaula, for instance, visitors can build an order while browsing the storefront and take their selection straight to WhatsApp.')}</p>
<p>${tr('Concluí uma formação em Flutter e Dart pela Udemy. Hoje também estudo Java e Supabase e pratico a integração de aplicativos com bancos de dados.', 'I completed a Flutter and Dart course on Udemy. I’m also studying Java and Supabase and practicing connecting apps to databases.')}</p>
<a href="#projetos" class="to-work">${tr('Explorar projetos','Explore work')}<i class="down"></i></a>
</div></div>
</section></div></div></div>
${portfolio(tr)}
${contact(tr)}`
$('.reading-sheet').prepend($('#inicio'))
setupFooter()
setup()
setupNavigation()
const about = mountAbout()
const show = createGallery(dialog, () => english)
mountPortfolio(show)
const lang = $('#lang')
lang.onclick = () => {
  about.reset()
  english = !english
  $('#theme').title = $('#theme').ariaLabel = english ? 'Dark mode' : 'Modo escuro'
  document.documentElement.lang = english ? 'en' : 'pt-BR'
  all('[data-en]').forEach((el) => {
    el.dataset.pt ??= el.textContent!
    el.textContent = english ? el.dataset.en! : el.dataset.pt
  })
  lang.innerHTML = english
    ? '<span>PT</span> / <strong>EN</strong>'
    : '<strong>PT</strong> / <span>EN</span>'
  all('#audio,.links .circle').forEach((el, i) => {
    el.dataset.label ??= el.ariaLabel!
    el.ariaLabel = english ? ['Sound', 'Top'][i] : el.dataset.label
  })
  about.render()
  motionLabel()
  all('header nav, .intro p, h1 span:last-child').forEach((el, i) => reveal(el, 8, 35 * i))
}
let ctx: AudioContext | undefined,
  enabled = false
function tone(freq: number) {
  if (!enabled || !ctx) return
  const t = ctx.currentTime
  const osc = ctx.createOscillator(),
    volume = ctx.createGain()
  osc.frequency.value = freq
  volume.gain.setValueAtTime(0.0001, t)
  volume.gain.exponentialRampToValueAtTime(0.075, t + 0.012)
  volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.55)
  osc.connect(volume).connect(ctx.destination)
  osc.start()
  osc.stop(t + 0.6)
}
$('#audio').onclick = () => {
  ctx ??= new AudioContext()
  ctx.resume()
  enabled = !enabled
  $('#audio').ariaPressed = String(enabled)
}
document.addEventListener('click', (e) => {
  if ((e.target as Element).closest('button,a')) tone([330, 415, 494][current])
})
installFlow(model, (n) => {
  current = n
  tone(n ? 494 : 330)
})
motion.events.addEventListener('change', () => {
  if (motion.reduced) {
    for (const tween of gsap.getTweensOf('h1 span,.art,footer h2,.screen'))
      tween.progress(1)
  }
})
if (!motion.reduced) {
  gsap.from('h1 span', {
    clipPath: 'inset(0 0 100% 0)',
    y: 32,
    stagger: 0.13,
    duration: 0.85,
    ease: 'power3.out',
  })
  gsap.from('.art', { scale: 0.78, rotation: -18, opacity: 0, duration: 1.15, ease: 'power3.out' })
}
const observer = new IntersectionObserver(
  (entries) =>
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return
      observer.unobserve(entry.target)
      if (motion.reduced || entry.target.closest('.incoming,.arriving')) return
      gsap.from(entry.target, { clipPath: 'inset(0 0 100% 0)', duration: 0.92, ease: 'power3.out' })
    }),
  { threshold: 0.08 },
)
all('footer h2').forEach((el) => observer.observe(el))

document.getElementById('boot')?.remove()

