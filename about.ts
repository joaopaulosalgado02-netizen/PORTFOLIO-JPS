import { gsap } from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { motion } from './motion'

gsap.registerPlugin(SplitText)

export function mountAbout() {
  const section = document.querySelector<HTMLElement>('#sobre')!
  const frame = document.querySelector<HTMLElement>('.reading-frame')!
  const sheet = document.querySelector<HTMLElement>('.reading-sheet')!
  const track = document.querySelector<HTMLElement>('.reading-track')!
  const logo = document.querySelector<HTMLElement>('.logo')!
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  let undo: (() => void) | undefined
  let ready = false

  function reset() {
    undo?.()
    undo = undefined
  }
  function render() {
    reset()
    if (!ready || motion.reduced || preference.matches) return

    const split = SplitText.create(section.querySelectorAll('p > [data-en]'), {
      type: 'words,chars',
      tag: 'span',
      aria: 'auto',
      wordsClass: 'reading-word',
      charsClass: 'reading-letter',
    })
    let reading: gsap.core.Timeline
    let start = 0
    let overlaps: [number, number][] = []
    function sync() {
      reading.time(Math.max(0, scrollY - start))
      // Keep the fixed mark from sitting over the opening type during a hold.
      const offset = scrollY - reading.time() - Number(gsap.getProperty(sheet, 'y'))
      logo.classList.toggle(
        'over-copy',
        overlaps.some(([from, to]) => offset >= from && offset <= to),
      )
    }
    // Measure the actual lines after font loading and after each reflow. Both
    // the words and their parent are translated, so their relative offsets stay stable.
    function layout() {
      const origin = sheet.getBoundingClientRect()
      const mark = logo.getBoundingClientRect()
      overlaps = Array.from(sheet.querySelectorAll('.intro, .foot, #sobre h2'), (el) => {
        const bounds = el.getBoundingClientRect()
        return [
          bounds.top - origin.top - mark.bottom - 4,
          bounds.bottom - origin.top - mark.top + 4,
        ]
      })
      const lines: { bottom: number; words: Element[] }[] = []
      for (const word of split.words) {
        const bottom = word.getBoundingClientRect().bottom - origin.top
        const row = lines.at(-1)
        if (!row || Math.abs(row.bottom - bottom) > 2) lines.push({ bottom, words: [word] })
        else row.words.push(word)
      }
      if (!lines.length) return
      reading?.kill()
      reading = gsap.timeline({ paused: true })
      const first = lines[0].bottom
      start = Math.max(0, first - innerHeight + 3)
      const welcome = new Set(split.words.slice(0, 2))
      gsap.set(split.chars, { opacity: 0.21 })
      for (const word of welcome) gsap.set(word.children, { opacity: 1 })
      gsap.set(sheet, { y: 0 })
      let distance = 0
      let lift = 0
      for (const [i, line] of lines.entries()) {
        // The first line stays at the lower edge while its remaining letters
        // darken. Each following line moves into view before its turn.
        const nextLift =
          line.bottom - first + (innerHeight * 0.085 * i) / Math.max(1, lines.length - 1)
        const rise = nextLift - lift
        if (rise > 0) {
          reading.to(sheet, { y: -nextLift, duration: rise, ease: 'sine.inOut' }, distance)
          distance += rise
        }
        lift = nextLift
        const letters = line.words
          .filter((w) => !welcome.has(w))
          .flatMap((w) => Array.from(w.children))
        if (!letters.length) continue
        const hold = i === 0 ? 64 : Math.min(72, 22 + letters.length * 0.75)
        const overlap = Math.min(hold * 0.38, rise * 0.45)
        const step = hold / (letters.length + 3)
        reading.to(
          letters,
          { opacity: 1, duration: step * 4, stagger: step, ease: 'sine.inOut' },
          distance - overlap,
        )
        distance += hold - overlap
      }
      reading.fromTo(
        section.querySelector('.reading-path'),
        { attr: { 'stroke-dashoffset': 1 } },
        { attr: { 'stroke-dashoffset': 0 }, duration: distance, ease: 'none' },
        0,
      )
      // The frame sticks at the exact point in the opening screen where the
      // first line becomes legible. Its final edge meets Projects without a gap.
      frame.style.top = -start + 'px'
      frame.style.height = origin.height - lift + 'px'
      track.style.height = origin.height - lift + distance + 'px'
      track.dataset.readStart = String(start)
      track.dataset.readEnd = String(start + distance)
      sync()
    }
    layout()
    const resize = new ResizeObserver(layout)
    resize.observe(sheet)
    window.addEventListener('resize', layout)
    window.addEventListener('scroll', sync, { passive: true })
    undo = () => {
      resize.disconnect()
      window.removeEventListener('resize', layout)
      window.removeEventListener('scroll', sync)
      reading.kill()
      logo.classList.remove('over-copy')
      gsap.set(sheet, { clearProps: 'transform' })
      track.style.removeProperty('height')
      frame.style.removeProperty('height')
      frame.style.removeProperty('top')
      delete track.dataset.readStart
      delete track.dataset.readEnd
      split.revert()
    }
  }
  document.fonts.ready.then(() => {
    ready = true
    render()
  })
  motion.events.addEventListener('change', render)
  preference.addEventListener('change', render)
  return { reset, render }
}
