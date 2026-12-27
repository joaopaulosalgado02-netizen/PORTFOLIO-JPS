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

export function setupNavigation() {
  document.querySelectorAll<HTMLElement>('nav').forEach(trace)
  let journey: gsap.core.Tween | undefined
  const stop = () => {
    journey?.kill()
    journey = undefined
  }
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown', 'popstate', 'pagehide'])
    window.addEventListener(type, stop, { passive: true })
  motion.events.addEventListener('change', stop)

  document.querySelectorAll<HTMLAnchorElement>('nav a, .foot a, a[href="#inicio"]').forEach((link) => {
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
      const y = Math.min(
        scrollY + section.getBoundingClientRect().top,
        document.documentElement.scrollHeight - innerHeight,
      )
      const heading = section.querySelector<HTMLElement>('h1, h2')!
      const distance = Math.abs(y - scrollY)
      const position = { y: scrollY }
      let arrived = false
      const arrive = () => {
        if (arrived) return
        arrived = true
        heading
          .getAnimations()
          .filter((a) => a.id === 'arrive')
          .forEach((a) => a.cancel())
        heading.animate([{ translate: '0 15px' }, { translate: '0 0' }], {
          id: 'arrive',
          duration: 580,
          easing: 'cubic-bezier(.19,.8,.23,1)',
        })
        section.querySelector('h1 svg, h2 svg')?.animate(
          [
            { rotate: '-90deg', scale: '.78' },
            { rotate: '0deg', scale: '1' },
          ],
          { duration: 720, easing: 'cubic-bezier(.18,.78,.25,1)' },
        )
      }
      journey = gsap.to(position, {
        y,
        duration: Math.min(1.1, 0.46 + (0.21 * distance) / innerHeight),
        ease: 'power2.inOut',
        onUpdate: () => {
          window.scrollTo({ top: position.y, behavior: 'instant' })
          if (Math.abs(y - position.y) < innerHeight * 0.2) arrive()
        },
        onComplete: () => {
          journey = undefined
          heading.tabIndex = -1
          heading.focus({ preventScroll: true })
        },
      })
    })
  })
}
