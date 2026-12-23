// One preference shared by CSS, the gallery, replay and the Fluxo renderer.
const system = matchMedia('(prefers-reduced-motion: reduce)')
const root = document.documentElement
const key = 'jps-motion'
let choice: string | null = null
try {
  choice = localStorage.getItem(key)
} catch {}
export const motion = {
  get reduced() {
    return root.dataset.motion === 'reduced'
  },
  events: new EventTarget(),
}
const control = document.querySelector<HTMLButtonElement>('#motion')!
export function motionLabel() {
  const en = root.lang === 'en'
  const label = motion.reduced
    ? en
      ? 'Enable motion'
      : 'Ativar animações'
    : en
      ? 'Pause motion'
      : 'Pausar animações'
  control.title = label
  control.ariaLabel = label
  control.querySelector('span')!.textContent = label
}
function apply() {
  root.dataset.motion =
    choice === 'full' || choice === 'reduced' ? choice : system.matches ? 'reduced' : 'full'
  motionLabel()
  motion.events.dispatchEvent(new Event('change'))
}
control.onclick = () => {
  choice = motion.reduced ? 'full' : 'reduced'
  try {
    localStorage.setItem(key, choice)
  } catch {}
  apply()
}
system.addEventListener('change', apply)
apply()

export function reveal(element: Element, distance = 10, delay = 0) {
  if (motion.reduced) return
  element
    .getAnimations()
    .filter((a) => a.id === 'jps-enter')
    .forEach((a) => a.cancel())
  element.animate(
    [
      { opacity: 0.15, translate: '0 ' + distance + 'px' },
      { opacity: 1, translate: '0 0' },
    ],
    { id: 'jps-enter', duration: 410, delay, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.22,1)' },
  )
}
