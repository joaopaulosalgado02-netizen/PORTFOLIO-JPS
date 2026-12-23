import { imageUrl } from './images'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/inter-tight/index.css'
import '@fontsource/ibm-plex-mono/latin-400.css'
import './style.css'
import { setup } from './interface'
import { gsap } from 'gsap'
const $ = <T extends HTMLElement = HTMLElement>(q: string) => document.querySelector<T>(q)!
const all = (q: string) => Array.from(document.querySelectorAll<HTMLElement>(q))
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
let current = 0
const model = $('#model')
import { createGallery } from './gallery'
import appPhone from './media/phone-app.webp'
import { projects } from './projects'
let english = false
const tr = (pt: string, en: string) => `<span data-en="${en}">${pt}</span>`
const poster = (i: number) =>
  `<div class="poster p${i}"><div class="screen"><img loading="lazy" src="${imageUrl('desk' + i)}" alt="" width="1440" height="900"></div>${i === 2 ? `<img class="peek" alt="" src="${appPhone}">` : ''}</div>`
const dialog = document.createElement('dialog')
document.body.append(dialog)
dialog.setAttribute('aria-labelledby', 'caseName')
$('#rest').innerHTML = `
<section id="projetos">
<h2>${tr('Projetos', 'Work')}<sup>(${String(projects.length).padStart(2, '0')})</sup></h2>
<div class="grid">${projects.map((p, i) => `<button class="card">${poster(i)}<div class="caption"><div>${p.name}<small>${tr(...(p.tag as [string, string]))}</small></div><div class="circle"><i class="ne"></i></div></div></button>`).join('')}</div>
</section>
<section id="sobre">
<h2>${tr('Sobre', 'About')}</h2>
<div><p>${tr('Sou João Paulo Salgado Gomides, estudante de desenvolvimento de software. Na web, crio sites para empresas. No mobile, meu foco é Flutter e Dart.', 'I’m João Paulo Salgado Gomides, a software development student. I build websites for businesses and focus on Flutter and Dart for mobile apps.')}</p>
<p>${tr('Gosto de começar pelo que a pessoa veio fazer. Na DiPaula, por exemplo, ela pode montar um pedido enquanto navega pela vitrine e levar a seleção direto para o WhatsApp.', 'I like to start with what someone came to do. On DiPaula, for instance, visitors can build an order while browsing the storefront and take their selection straight to WhatsApp.')}</p>
<p>${tr('Concluí uma formação em Flutter e Dart pela Udemy. Hoje também estudo Java e Supabase e pratico a integração de aplicativos com bancos de dados.', 'I completed a Flutter and Dart course on Udemy. I’m also studying Java and Supabase and practicing connecting apps to databases.')}</p>
<a href="https://github.com/joaopaulosalgado02-netizen/ESTUDO" target="_blank" rel="noopener">${tr('Ver estudos no GitHub', 'View studies on GitHub')} <i class="ne"></i></a></div>
</section>
<footer id="contato"><h2>${tr('Vamos conversar?', 'Let’s talk.')}</h2>
<a class="email" href="mailto:joaopsalgs@gmail.com">joaopsalgs@gmail.com <i class="ne"></i></a>
<div class="links"><a href="https://wa.me/5562998775144">WhatsApp <i class="ne"></i></a><a href="https://instagram.com/joaopsalgs">Instagram <i class="ne"></i></a><a href="https://github.com/joaopaulosalgado02-netizen">GitHub <i class="ne"></i></a><a href="#inicio" class="circle" aria-label="Topo"><i></i></a></div></footer>`
setup()
const show = createGallery(dialog, reduce, () => english)
all('.card').forEach((card, i) => {
  card.onclick = () => show(i)
  const pat = card.querySelector('.screen')!
  card.onpointermove = (e) => {
    if (reduce.matches) return
    const rect = card.getBoundingClientRect()
    gsap.to(pat, {
      rotationY: 9 * ((e.clientX - rect.left) / rect.width - 0.5),
      rotationX: -9 * ((e.clientY - rect.top) / rect.height - 0.5),
      duration: 0.65,
      overwrite: true,
    })
  }
  card.onpointerleave = () => gsap.to(pat, { rotationX: 0, rotationY: 0, overwrite: true })
})
const lang = $('#lang')
lang.onclick = () => {
  english = !english
  $('#theme').title = $('#theme').ariaLabel = english ? 'Dark mode' : 'Modo escuro'
  document.documentElement.lang = english ? 'en' : 'pt-BR'
  all('[data-en]').forEach((el) => {
    el.dataset.pt ??= el.textContent!
    el.textContent = english ? el.dataset.en! : el.dataset.pt
  })
  lang.innerHTML = english ? '<span>PT</span> / <strong>EN</strong>' : '<strong>PT</strong> / <span>EN</span>'
  all('#audio,#model,.links .circle').forEach((el, i) => {
    el.dataset.label ??= el.ariaLabel!
    el.ariaLabel = english
      ? ['Sound', '3D sculpture. Drag or use arrow keys to rotate. Tap or press Enter to reshape.', 'Top'][i]
      : el.dataset.label
  })
  if (!model.hasAttribute('role')) model.removeAttribute('aria-label')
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
let swap = (n: number) => model.style.setProperty('background-image', `url(${imageUrl('form' + n)})`)
let origin = [0, 0]
model.addEventListener('pointerdown', (e) => (origin = [e.clientX, e.clientY]))
function transform() {
  current = (current + 1) % 3
  swap(current)
  tone([330, 415, 494][current])
}
model.onclick = (e) => {
  if (!e.detail || Math.hypot(e.clientX - origin[0], e.clientY - origin[1]) < 6) transform()
}
model.addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && !e.repeat && model.onclick) {
    e.preventDefault()
    transform()
  }
})
swap(0)
function fallback() {
  model.onclick = null
  model.removeAttribute('role')
  model.replaceChildren()
  model.tabIndex = -1
  model.style.cursor = 'auto'
  model.style.touchAction = 'auto'
  model.removeAttribute('aria-label')
  $('.drag').hidden = true
  swap(current)
}
import('./sculpture')
  .then(({ start }) => {
    swap = start(model, reduce)
    if (current) swap(current)
    model.style.backgroundImage = 'none'
    $('canvas').addEventListener('webglcontextlost', fallback)
  })
  .catch(fallback)
if (!reduce.matches) {
  gsap.from('h1 span', {
    clipPath: 'inset(0 0 100% 0)',
    y: 32,
    stagger: 0.13,
    duration: 0.85,
    ease: 'power3.out',
  })
  gsap.from('.art', { scale: 0.78, rotation: -18, opacity: 0, duration: 1.15, ease: 'power3.out' })
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        observer.unobserve(entry.target)
        gsap.from(entry.target, { clipPath: 'inset(0 0 100% 0)', duration: 0.92, ease: 'power3.out' })
      }),
    { threshold: 0.08 },
  )
  all('.card .poster,#sobre p,footer h2').forEach((el) => observer.observe(el))
}
