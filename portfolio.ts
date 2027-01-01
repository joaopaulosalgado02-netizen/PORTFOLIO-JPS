import { gsap } from 'gsap'
import { imageUrl } from './images'
import { motion } from './motion'
import { projects } from './projects'
import './portfolio.css'

type Translate = (pt: string, en: string) => string
type Open = (index: number, dir?: number, phone?: boolean) => void

// The keyboard and palm rest share the lid's vanishing point. Draw a single
// metal deck and reuse it across all seven pairs of devices.
function deck() {
  const rows = [
    [1, ...Array(12).fill(1), 1],
    [1, ...Array(12).fill(1), 1.55],
    [1.45, ...Array(12).fill(1), 1.1],
    [1.8, ...Array(11).fill(1), 1.8],
    [2.25, ...Array(10).fill(1), 2.25],
    [1, 1, 1, 1.25, 5.6, 1.25, 1, 1, 1],
  ]
  const keys = rows
    .map((r, y) => {
      const total = r.reduce((a, b) => a + b)
      let x = 0
      return r
        .map((size, k) => {
          const width = size / total
          const at = (u: number, v: number) =>
            [75 - v * 28 + (399 + v * 44) * u, 9 + v * 42 + 13 * u].join(',')
          const u = x + 0.0017,
            right = x + width - 0.0017,
            top = y / 6,
            end = (y + 0.82) / 6
          const glow = (!y && !k) || (y === 3 && k === r.length - 1)
          x += width
          return `<polygon points="${at(u, top)} ${at(right, top)} ${at(right, end)} ${at(u, end)}" fill="url(#${glow ? 'lit' : 'key'})" stroke="#070606" stroke-width=".65" stroke-linejoin="round"/>`
        })
        .join('')
    })
    .join('')
  return `<svg class="hardware-defs" aria-hidden="true" width="0" height="0" xmlns="http://www.w3.org/2000/svg">
 <defs>
 <linearGradient id="edge"><stop stop-color="#282323"/><stop offset=".014" stop-color="#d6b7a5"/><stop offset=".035" stop-color="#614f4b"/><stop offset=".48" stop-color="#392f2d"/><stop offset=".85" stop-color="#705957"/><stop offset="1" stop-color="#1c1918"/></linearGradient>
 <linearGradient id="alloy" x1="0" x2=".98" y2=".28"><stop stop-color="#726360"/><stop offset=".21" stop-color="#b39a91"/><stop offset=".52" stop-color="#877673"/><stop offset=".84" stop-color="#c4aba1"/><stop offset="1" stop-color="#655858"/></linearGradient>
 <linearGradient id="key" x2="0" y2="1"><stop stop-color="#82716d"/><stop offset=".18" stop-color="#534949"/><stop offset=".9" stop-color="#302728"/><stop offset="1" stop-color="#141113"/></linearGradient>
 <linearGradient id="lit" x2="0" y2="1"><stop stop-color="#ffd8c4"/><stop offset=".35" stop-color="var(--fire)"/><stop offset="1" stop-color="#c42814"/></linearGradient>
 <linearGradient id="pad" x2=".15" y2="1"><stop stop-color="#4d403e"/><stop offset="1" stop-color="#82716b"/></linearGradient>
 <symbol id="deck" viewBox="0 0 544 120">
 <path d="M1 85 L541 103 L540 113 Q538 120 521 119 L13 101 Q1 101 1 94Z" fill="url(#edge)"/>
 <path d="M55 1 L493 15 Q498 15 501 21 L541 101 Q544 106 535 106 L7 87 Q-2 87 2 82 L49 4 Q51 1 55 1Z" fill="url(#alloy)" stroke="#dbc8b9" stroke-width=".9"/>
 <path d="M73 7L476 20L494 66L45 52Z" fill="#191517" stroke="#362626"/>
 ${keys}
 <path d="M182 60L328 65Q331 65 331 68L333 93L173 87L179 63Z" fill="url(#pad)" stroke="#4a3c3a" stroke-width="1.1"/>
 <path d="M7 87L534 106" stroke="#e9d3c6" stroke-width="1.8"/>
 <path d="M207 95L303 98Q302 101 297 101L213 98Z" fill="#352c2a"/>
 </symbol></defs></svg>`
}

export function portfolio(tr: Translate) {
  return `<section id="projetos" aria-labelledby="work-title">
 ${deck()}
 <div class="work-heading"><h2 id="work-title">${tr('Projetos', 'Work')}</h2>
 <span class="work-count mono" aria-hidden="true"><b>01</b><span></span>${String(projects.length).padStart(2, '0')}</span></div>
 <div class="works" role="group" aria-labelledby="work-title">
 <div class="rail">
 ${projects
   .map(
     (p, i) => `<div class="pair" data-index="${i}">
 <div class="rig">
 <button class="card laptop" aria-haspopup="dialog" aria-label="${p.name} · Notebook">
  <span class="lid"><span class="display"><img draggable="false" loading="lazy" width="1440" height="900" src="${imageUrl('desk' + i)}" alt=""></span></span>
  <svg class="base" viewBox="0 0 544 120" aria-hidden="true"><use href="#deck"/></svg>
 </button>
 <button class="handset" aria-haspopup="dialog" aria-label="${p.name} · Mobile"><span class="glass">
  <img draggable="false" loading="lazy" width="390" height="844" src="${imageUrl('phone' + i)}" alt="">
 </span></button>
 </div>
 </div>`,
   )
   .join('')}
 </div>
 <div class="work-meta">
 <button class="prev-work turn"><i class="left"></i><span class="sr">${tr('Projeto anterior', 'Previous project')}</span></button>
 <div class="selection" aria-live="polite" aria-atomic="true">
 ${projects.map((p, i) => `<button class="caption" aria-haspopup="dialog" ${i ? 'hidden' : ''}><strong>${p.name}</strong><span>${tr(...p.tag)}${p.url ? ' · ' + tr('Demonstração', 'Demo') : ''}</span></button>`).join('')}
 </div>
 <button class="next-work turn"><i></i><span class="sr">${tr('Próximo projeto', 'Next project')}</span></button>
 </div>
 <div class="indices">${projects.map((p, i) => `<button class="tick" aria-label="${p.name}" aria-current="${i === 0}"></button>`).join('')}</div>
 </div></section>`
}

export function mountPortfolio(open: Open) {
  const root = document.querySelector<HTMLElement>('.works')!
  const rail = root.querySelector<HTMLElement>('.rail')!
  const list = <T extends HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s))
  const pairs = list<HTMLElement>('.pair'),
    captions = list<HTMLButtonElement>('.caption'),
    ticks = list<HTMLButtonElement>('.tick')
  const counter = document.querySelector<HTMLElement>('.work-count')!
  const count = pairs.length
  const wrap = (v: number) => ((v % count) + count) % count
  // Compute positions continuously, including the short way from last to first.
  const distance = (index: number, position: number) =>
    wrap(index - position + count / 2) - count / 2
  const state = { position: 0 }
  let active = 0
  let dragging = false
  let gesture: { id: number; x: number; y: number; origin: number; time: number } | undefined
  let suppress = false
  function paint() {
    pairs.forEach((el, i) => {
      const d = distance(i, state.position),
        side = Math.min(Math.abs(d), 1)
      if (Math.abs(d) > 1.85) {
        el.style.visibility = 'hidden'
        return
      }
      el.style.visibility = 'visible'
      el.style.zIndex = String(Math.round(100 - Math.abs(d) * 25))
      el.style.setProperty('--slide', String(d))
      el.style.setProperty('--edge', String(side))
      el.style.setProperty('--yaw', String(Math.max(-1, Math.min(1, d))))
    })
  }
  function move(index: number, animate = true) {
    gsap.killTweensOf(state)
    const next = wrap(index)
    const moved = next !== active
    const focus =
      pairs[active].contains(document.activeElement) || captions[active] === document.activeElement
    active = next
    counter.querySelector('b')!.textContent = String(next + 1).padStart(2, '0')
    counter.style.setProperty('--progress', String((next + 1) / count))
    pairs.forEach((el, i) => {
      const selected = i === active
      el.classList.toggle('selected', selected)
      el.querySelectorAll('button').forEach((b) => (b.tabIndex = selected ? 0 : -1))
      el.setAttribute('aria-hidden', String(!selected))
      captions[i].hidden = !selected
      ticks[i].setAttribute('aria-current', String(selected))
    })
    if (moved && focus) captions[next].focus({ preventScroll: true })
    const target = state.position + distance(next, state.position)
    if (!animate || motion.reduced) {
      state.position = target
      paint()
      return
    }
    gsap.to(state, { position: target, duration: 0.68, ease: 'power3.out', onUpdate: paint })
    if (moved)
      captions[next].animate(
        [
          { opacity: 0, transform: 'translateY(10px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 400, easing: 'ease-out' },
      )
  }
  pairs.forEach((el, i) => {
    el.querySelectorAll('button').forEach((b, k) => {
      b.onclick = () => {
        if (i !== active) move(i)
        else open(i, 0, k === 1)
      }
    })
    captions[i].onclick = () => open(i)
    ticks[i].onclick = () => move(i)
  })
  root.querySelector<HTMLButtonElement>('.prev-work')!.onclick = () => move(active - 1)
  root.querySelector<HTMLButtonElement>('.next-work')!.onclick = () => move(active + 1)
  root.onkeydown = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(active + (e.key === 'ArrowRight' ? 1 : -1))
    }
  }
  function resetTilt() {
    rail.style.setProperty('--pitch', '0deg')
    rail.style.setProperty('--turn', '0deg')
  }
  rail.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return
    suppress = false
    gesture = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      origin: state.position,
      time: e.timeStamp,
    }
  }
  rail.onpointermove = (e) => {
    if (!gesture) {
      if (e.pointerType === 'mouse' && !motion.reduced) {
        const r = rail.getBoundingClientRect()
        rail.style.setProperty('--pitch', (0.5 - (e.clientY - r.top) / r.height) * 8 + 'deg')
        rail.style.setProperty('--turn', ((e.clientX - r.left) / r.width - 0.5) * 12 + 'deg')
      }
      return
    }
    if (gesture.id !== e.pointerId) return
    const dx = e.clientX - gesture.x,
      dy = e.clientY - gesture.y
    if (!dragging) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(dy)) return
      rail.setPointerCapture(e.pointerId)
      gsap.killTweensOf(state)
      resetTilt()
      dragging = suppress = true
    }
    if (!motion.reduced) {
      state.position = gesture.origin - Math.max(-1, Math.min(1, dx / pairs[0].offsetWidth))
      paint()
    }
  }
  function end(e: PointerEvent) {
    if (!gesture || gesture.id !== e.pointerId) return
    const dx = e.clientX - gesture.x,
      dt = e.timeStamp - gesture.time
    gesture = undefined
    if (!dragging) return
    dragging = false
    const step =
      Math.abs(dx) > Math.min(82, pairs[0].offsetWidth * 0.17) || (Math.abs(dx) > 22 && dt < 330)
    move(active + (step && e.type !== 'pointercancel' ? -Math.sign(dx) : 0))
  }
  rail.onpointerup = rail.onpointercancel = end
  rail.onpointerleave = (e) => {
    resetTilt()
    if (!dragging && e.pointerType === 'mouse') gesture = undefined
  }
  rail.addEventListener(
    'click',
    (e) => {
      if (suppress && e.detail) {
        e.stopPropagation()
        suppress = false
      }
    },
    true,
  )
  motion.events.addEventListener('change', () => {
    resetTilt()
    move(active, false)
  })
  move(0, false)
}
