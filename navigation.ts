import { gsap } from 'gsap'
import { motion } from './motion'
import './navigation.css'

// One contour glides between labels in each menu, including after language changes.
function trace(nav: HTMLElement) {
  let hovered: HTMLAnchorElement | null = null
  function align() {
    const link = hovered ?? nav.querySelector<HTMLAnchorElement>('a:focus-visible')
    if (!link) {
      nav.classList.remove('tracing')
      return
    }
    const rect = link.getBoundingClientRect()
    nav.style.setProperty('--trace-x', rect.left - nav.getBoundingClientRect().left + 'px')
    nav.style.setProperty('--trace-w', rect.width + 'px')
    nav.classList.add('tracing')
  }
  for (const link of nav.querySelectorAll('a')) {
    link.addEventListener('pointerenter', () => {
      hovered = link
      align()
    })
    link.addEventListener('focus', align)
    link.addEventListener('blur', () => requestAnimationFrame(align))
  }
  nav.addEventListener('pointerleave', () => {
    hovered = null
    align()
  })
  new ResizeObserver(align).observe(nav)
}

// Give each destination the same rhythm, following the reading order of that section.
const sequences: Record<string, string> = {
  inicio: '.eyebrow, .intro p, .art, .foot',
  projetos: '.works',
  sobre: '.to-work',
  contato: '.email, .signature, nav, .profiles a, .fine-print',
}

let landing: HTMLElement | undefined
let cleanup = 0
function finishLanding() {
  clearTimeout(cleanup)
  if (!landing) return
  landing.classList.remove('incoming', 'arriving')
  for (const a of landing.getAnimations({ subtree: true })) {
    if (a.id === 'nav-entrance') a.cancel()
  }
  landing = undefined
}

function enter(section: HTMLElement, heading: HTMLElement) {
  section.classList.remove('incoming')
  section.classList.add('arriving')
  const items = section.querySelectorAll<HTMLElement>(sequences[section.id])
  const ease = 'cubic-bezier(.16,.82,.21,1)'
  const timing = { id: 'nav-entrance', easing: ease, fill: 'backwards' as const }
  heading.animate(
    [
      { opacity: 0, translate: '0 28px', clipPath: 'inset(-10% -5% 94% -5%)' },
      { opacity: 1, translate: '0 0', clipPath: 'inset(-10% -5% -35% -5%)' },
    ],
    { ...timing, duration: 680 },
  )
  items.forEach((item, i) => {
    const image = item.matches('.art,.works')
    const small = item.matches('.profiles a')
    const delay = section.id === 'contato' ? 130 + i * 48 : 140 + i * 110
    item.animate(
      [
        {
          opacity: 0,
          translate: small ? '0 10px' : image ? '0 36px' : '0 20px',
          scale: image ? '.96' : '1',
        },
        { opacity: 1, translate: '0 0', scale: '1' },
      ],
      { ...timing, delay, duration: image ? 840 : 560 },
    )
  })
  section.querySelector('h1 svg, .invitation h2 svg')?.animate(
    [
      { rotate: '-125deg', scale: '.45' },
      { rotate: '0deg', scale: '1' },
    ],
    { ...timing, duration: 850, delay: 90 },
  )
  cleanup = window.setTimeout(finishLanding, 2200)
}

function destination(section: HTMLElement) {
  if (section.id === 'inicio') return 0
  if (section.id === 'sobre') {
    const start = section.closest<HTMLElement>('.reading-track')?.dataset.readStart
    if (start !== undefined) return Number(start)
  }
  return scrollY + section.getBoundingClientRect().top
}

export function setupNavigation() {
  // Resolve deep links after the biography's measured scroll space is in place.
  const hash = location.hash
  if (['#sobre', '#projetos', '#contato'].includes(hash)) {
    document.fonts.ready.then(() =>
      requestAnimationFrame(() => {
        if (location.hash !== hash || motion.reduced) return
        const section = document.getElementById(hash.slice(1))
        if (section) window.scrollTo({ top: destination(section), behavior: 'instant' })
      }),
    )
  }
  document.querySelectorAll<HTMLElement>('nav').forEach(trace)
  let journey: gsap.core.Tween | undefined
  const stop = () => {
    journey?.kill()
    journey = undefined
    if (landing?.classList.contains('incoming') || motion.reduced) finishLanding()
  }
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate', 'pagehide'])
    window.addEventListener(type, stop, { passive: true })
  motion.events.addEventListener('change', stop)

  document
    .querySelectorAll<HTMLAnchorElement>('nav a, .foot a, .to-work, a[href="#inicio"]')
    .forEach((link) => {
      link.addEventListener('click', (event) => {
        if (
          motion.reduced ||
          event.defaultPrevented ||
          event.button !== 0 ||
          event.ctrlKey ||
          event.metaKey ||
          event.altKey ||
          event.shiftKey
        )
          return
        const section = document.getElementById(link.hash.slice(1))
        if (!section) return
        if (location.hash !== link.hash) {
          try {
            history.pushState(null, '', link.hash)
          } catch {
            return // Keep native fragment navigation in restricted offline viewers.
          }
        }
        event.preventDefault()
        stop()
        finishLanding()
        landing = section
        const bounds = section.getBoundingClientRect()
        if (bounds.top >= innerHeight || bounds.bottom <= 0) section.classList.add('incoming')
        const y = Math.min(
          destination(section),
          document.documentElement.scrollHeight - innerHeight,
        )
        const heading = section.querySelector<HTMLElement>('h1, h2')!
        const distance = Math.abs(y - scrollY)
        const position = { y: scrollY }
        let arrived = false
        const threshold = Math.min(innerHeight * (y > scrollY ? 0.62 : 0.38), distance * 0.48)
        journey = gsap.to(position, {
          y,
          duration: Math.min(1.1, 0.46 + (0.21 * distance) / innerHeight),
          ease: 'power2.inOut',
          onUpdate: () => {
            window.scrollTo({ top: position.y, behavior: 'instant' })
            if (!arrived && Math.abs(y - position.y) <= threshold) {
              arrived = true
              enter(section, heading)
            }
          },
          onComplete: () => {
            journey = undefined
            if (!arrived) enter(section, heading)
            heading.tabIndex = -1
            heading.focus({ preventScroll: true })
          },
        })
      })
    })
}
