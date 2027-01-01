import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { motion } from './motion'

gsap.registerPlugin(ScrollTrigger, SplitText)

// Keep whole words together and leave a single accessible label per paragraph.
export function mountAbout() {
  const section = document.querySelector<HTMLElement>('#sobre')!
  const copy = section.querySelectorAll('p > [data-en]')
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
    const split = SplitText.create(copy, {
      type: 'words,chars',
      tag: 'span',
      aria: 'auto',
      charsClass: 'letter',
    })
    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 32%',
        end: 'bottom 105%',
        scrub: 0.62,
      },
    })
    timeline.fromTo(
      split.chars,
      { opacity: 0.21, y: '0.13em' },
      {
        opacity: 1,
        y: '0em',
        duration: 24,
        stagger: 1,
        ease: 'sine.inOut',
      },
    )
    timeline.fromTo(
      section.querySelector('.reading-path'),
      { attr: { 'stroke-dashoffset': 1 } },
      { attr: { 'stroke-dashoffset': 0 }, duration: timeline.duration(), ease: 'none' },
      0,
    )
    undo = () => {
      timeline.scrollTrigger?.kill()
      timeline.kill()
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
