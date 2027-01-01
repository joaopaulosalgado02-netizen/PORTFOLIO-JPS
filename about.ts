import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { motion } from './motion'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Keep whole words together and leave a single accessible label per paragraph.
export function mountAbout() {
  const section = document.querySelector<HTMLElement>('#sobre')!
  const stage = section.querySelector<HTMLElement>('.about-stage')!
  const paragraphs = Array.from(section.querySelectorAll('p'))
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
    const splits = paragraphs.map((p) =>
      SplitText.create(p.querySelector('[data-en]')!, {
        type: 'words',
        tag: 'span',
        aria: 'auto',
        wordsClass: 'reading-word',
      }),
    )
    // The sticky stage and the animation share the same scroll distance.
    // Keep the opening words visible as a lead-in, then read one paragraph at a time.
    const reading = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: () => '+=' + (section.clientHeight - stage.offsetHeight),
        scrub: true,
      },
    })
    splits.forEach(({ words }, index) => {
      const targets = index === 0 ? words.slice(2) : words
      gsap.set(targets, { opacity: 0.21 })
      reading.to(targets, { opacity: 1, duration: 3, stagger: 1, ease: 'sine.inOut' })
    })
    const duration = reading.duration()
    reading.fromTo(
      section.querySelector('.reading-path'),
      { attr: { 'stroke-dashoffset': 1 } },
      { attr: { 'stroke-dashoffset': 0 }, duration, ease: 'none' },
      0,
    )
    // Only move the copy when zoom or a short viewport would hide the last lines.
    reading.fromTo(stage, { '--read': 0 }, { '--read': 1, duration, ease: 'none' }, 0)
    undo = () => {
      reading.scrollTrigger?.kill()
      reading.kill()
      stage.style.removeProperty('--read')
      splits.forEach((split) => split.revert())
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
