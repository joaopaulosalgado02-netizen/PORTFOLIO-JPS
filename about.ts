import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { motion } from './motion'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Keep whole words together and leave a single accessible label per paragraph.
export function mountAbout() {
  const section = document.querySelector<HTMLElement>('#sobre')!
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
    // Adjacent paragraphs share a boundary. Their height sets the reading distance
    // even when the text wraps differently on a phone or after a language change.
    const ranges = paragraphs.map((trigger, i) => {
      const next = paragraphs[i + 1]
      const edge = (n: number) => 96 - (14 * n) / paragraphs.length + '%'
      return {
        trigger,
        start: 'top ' + edge(i),
        endTrigger: next ?? trigger,
        end: (next ? 'top ' : 'bottom ') + edge(i + 1),
        scrub: true,
      }
    })
    const splits = paragraphs.map((p) =>
      SplitText.create(p.querySelector('[data-en]')!, {
        type: 'words',
        tag: 'span',
        aria: 'auto',
        wordsClass: 'reading-word',
      }),
    )
    const animations = splits.map((split, i) =>
      gsap.fromTo(
        split.words,
        { opacity: 0.23 },
        {
          opacity: 1,
          stagger: 1,
          duration: 3.5,
          ease: 'sine.inOut',
          scrollTrigger: ranges[i],
        },
      ),
    )
    const last = ranges[ranges.length - 1]
    animations.push(
      gsap.fromTo(
        section.querySelector('.reading-path'),
        { attr: { 'stroke-dashoffset': 1 } },
        {
          attr: { 'stroke-dashoffset': 0 },
          ease: 'none',
          scrollTrigger: { ...ranges[0], endTrigger: last.endTrigger, end: last.end },
        },
      ),
    )
    undo = () => {
      for (const animation of animations) {
        animation.scrollTrigger?.kill()
        animation.kill()
      }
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
