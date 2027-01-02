import { gsap } from 'gsap'

// The inline SVG in index.html is also the first paint. Both phases use the
// same outline, so the silhouette stays put while the real page comes online.
export function CinematicIntro(): boolean {
  const root = document.documentElement
  const overlay = document.querySelector<SVGSVGElement>('#cinematic-intro')
  const media = matchMedia('(prefers-reduced-motion: reduce)')
  const guard = root.dataset.cinematic
  if (guard) clearTimeout(Number(guard))
  if (!overlay || !guard || media.matches || root.dataset.motion === 'reduced' || scrollY > 0) {
    overlay?.remove()
    delete root.dataset.cinematic
    return false
  }

  const timeline = gsap.timeline({ paused: true, id: 'CinematicIntro' })
  const listeners = new AbortController()
  const options = { signal: listeners.signal }
  const main = document.querySelector('main')!
  const logo = document.querySelector<HTMLElement>('body > .logo')!
  const deadline = window.setTimeout(finish, 4000)
  let done = false
  function finish() {
    if (done) return
    done = true
    clearTimeout(deadline)
    listeners.abort()
    try {
      timeline.revert()
    } finally {
      overlay?.remove()
      main.inert = logo.inert = false
      delete root.dataset.cinematic
    }
  }

  try {
    // Reserve space only if the browser actually has a non-overlay scrollbar.
    root.dataset.cinematic = innerWidth > root.clientWidth ? 'gutter' : 'locked'
    const cut = overlay.querySelector<SVGUseElement>('#jps-cut')!
    const ink = overlay.querySelector<SVGRectElement>('#jps-ink')!
    const aperture = overlay.querySelector<SVGMaskElement>('mask')!
    // A slightly inset rectangle guaranteed to be inside the P stem. Cover
    // both viewport axes with it, even in a very tall or wide window.
    const stem = { x: 299, y: 150, width: 90, height: 286 }
    const lens = { progress: 0 }
    let w = 0,
      h = 0,
      base = 0,
      end = 0
    function draw() {
      const p = lens.progress
      const s = base + (end - base) * p
      const cx = w / 2 + (stem.x - 400) * base * (1 - p)
      const cy = h / 2
      cut.setAttribute(
        'transform',
        'matrix(' + s + ' 0 0 ' + s + ' ' + (cx - stem.x * s) + ' ' + (cy - stem.y * s) + ')',
      )
    }
    function fit() {
      w = overlay!.clientWidth
      h = overlay!.clientHeight
      base = Math.min((0.75 * w) / 800, h / 300)
      end = Math.max(w / stem.width, h / stem.height) * 1.025
      overlay!.setAttribute('viewBox', '0 0 ' + w + ' ' + h)
      aperture.setAttribute('x', '0')
      aperture.setAttribute('y', '0')
      aperture.setAttribute('width', String(w))
      aperture.setAttribute('height', String(h))
      draw()
    }
    fit()
    overlay.dataset.ready = ''
    main.inert = logo.inert = true
    window.addEventListener('resize', fit, options)
    window.addEventListener('pagehide', finish, options)
    window.addEventListener('hashchange', finish, options)
    window.addEventListener(
      'keydown',
      (e) => {
        if (e.key === 'Escape') finish()
      },
      options,
    )
    media.addEventListener('change', finish, options)
    if (window.visualViewport) window.visualViewport.addEventListener('resize', fit, options)
    const dark = root.classList.contains('dark')
    // Keep a film of ink over the cutout until the lettering begins to grow:
    // the live hero uses the same paper color as the surrounding field.
    timeline
      .to(ink, { opacity: dark ? 0.32 : 0.49, duration: 0.7, ease: 'sine.inOut' }, 0.5)
      .to(ink, { opacity: 0, duration: 0.51, ease: 'sine.inOut' }, 1.59)
      .to(
        lens,
        {
          progress: 1,
          duration: 1.05,
          ease: (t) => 0.26 * t ** 1.6 + 0.74 * t ** 4.7,
          onUpdate: draw,
        },
        1.2,
      )
      .from(
        ['#inicio .art', '#inicio h1', '#inicio .intro p'],
        { opacity: 0.78, y: 7, duration: 0.31, stagger: 0.035, ease: 'power2.out' },
        2,
      )
      .from(
        ['#inicio .eyebrow', '#inicio header', '#inicio .foot'],
        { opacity: 0, y: 12, duration: 0.31, stagger: 0.08, ease: 'power2.out' },
        2,
      )
      .from(logo, { opacity: 0, duration: 0.3, ease: 'power2.out' }, 2.11)
      .call(() => overlay.remove(), [], 2.25)
    timeline.eventCallback('onComplete', finish)
    // Exclude the synchronous app setup from the first animation tick.
    gsap.ticker.tick()
    sessionStorage.setItem('jps-intro', '1')
    timeline.play()
    return true
  } catch {
    finish()
    return false
  }
}
