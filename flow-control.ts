import { imageUrl } from './images'
import { motion } from './motion'
import { cpu, mask, type Frame } from './particles'

export function installFlow(el: HTMLElement, sound: (n: number) => void) {
  const root = document.documentElement
  const hint = document.querySelector<HTMLElement>('.gesture')!
  const frame: Frame = {
    time: 1.4,
    action: 0,
    x: 0,
    y: 0,
    hover: 0,
    rx: 0,
    ry: 0,
    dark: root.classList.contains('dark'),
  }
  const fallback = [0, 1].map(() => {
    const layer = document.createElement('div')
    layer.className = 'still'
    el.append(layer)
    return layer
  })
  let canvas: HTMLCanvasElement | undefined
  let draw: ((state: Frame) => void) | undefined
  let dispose: (() => void) | undefined
  let spots: number[] = []
  let requested = false,
    visible = true,
    last = 0,
    dirty = true,
    goal = 0,
    from = 0,
    progress = 1
  let px = 0,
    py = 0,
    force = 0,
    tx = 0,
    ty = 0
  let startX = 0,
    startY = 0,
    initialX = 0,
    initialY = 0,
    held = -1,
    dragged = false
  function labels() {
    const en = root.lang === 'en'
    const rotate = el.dataset.engine !== 'still'
    const action = goal
      ? en
        ? 'Release particles'
        : 'Soltar partículas'
      : en
        ? 'Form jps.'
        : 'Formar jps.'
    const tap = goal
      ? en
        ? 'Tap to release'
        : 'Toque para soltar'
      : en
        ? 'Tap for jps.'
        : 'Toque para formar jps.'
    hint.textContent = (rotate ? (en ? 'Drag to rotate · ' : 'Arraste para girar · ') : '') + tap
    el.ariaLabel =
      action +
      (rotate
        ? en
          ? '. Drag or use arrow keys to rotate.'
          : '. Arraste ou use as setas para girar.'
        : '')
    el.ariaPressed = String(!!goal)
  }
  function theme() {
    frame.dark = root.classList.contains('dark')
    if (!canvas)
      fallback.forEach(
        (node, i) =>
          (node.style.backgroundImage =
            'url(' + imageUrl('flux-' + i + '-' + (frame.dark ? 'd' : 'l')) + ')'),
      )
    invalidate()
  }
  function resize() {
    if (!canvas) return
    const size = Math.max(
      1,
      Math.min(el.dataset.engine === '2d' ? 860 : 1250, Math.round(el.clientWidth * devicePixelRatio)),
    )
    if (size !== canvas.width) canvas.width = canvas.height = size
    invalidate()
  }
  function mount(node: HTMLCanvasElement, paint: (state: Frame) => void, engine: string) {
    canvas = node
    draw = paint
    el.dataset.engine = engine
    el.replaceChildren(node)
    labels()
    resize()
    invalidate()
  }
  function alternative() {
    dispose?.()
    dispose = undefined
    try {
      if (!spots.length) throw new Error()
      const c = document.createElement('canvas')
      mount(c, cpu(c, spots), '2d')
    } catch {
      canvas = draw = undefined
      el.dataset.engine = 'still'
      el.replaceChildren(...fallback)
      labels()
      theme()
    }
  }
  async function init() {
    try {
      await document.fonts.load('850 80px "Inter Tight Variable"')
      spots = mask()
      const c = document.createElement('canvas')
      const gl = c.getContext('webgl2', { alpha: true, antialias: false })
      if (!gl) return alternative()
      const { start } = await import('./sculpture')
      const gpu = start(c, gl, spots)
      dispose = gpu.dispose
      c.addEventListener(
        'webglcontextlost',
        () => {
          if (canvas === c) alternative()
        },
        { once: true },
      )
      mount(c, gpu.draw, 'webgl')
    } catch {
      alternative()
    }
  }
  function request() {
    if (requested || !visible || !draw || document.hidden || document.querySelector('dialog[open]'))
      return
    requested = true
    requestAnimationFrame(loop)
  }
  function invalidate() {
    dirty = true
    request()
  }
  function loop(now: number) {
    requested = false
    if (!draw || !visible || document.hidden || document.querySelector('dialog[open]')) {
      last = 0
      return
    }
    const reduced = motion.reduced
    const dt = last ? Math.min(0.085, (now - last) / 1000) : 1 / 60
    if (!dirty && el.dataset.engine === '2d' && dt < 0.031) {
      request()
      return
    }
    dirty = false
    last = now
    if (!reduced) frame.time += dt
    progress = reduced ? 1 : Math.min(1, progress + dt / 1.36)
    frame.action = from + (goal - from) * progress * progress * (3 - 2 * progress)
    const speed = reduced ? 1 : 1 - Math.exp(-dt * 10)
    frame.x += (px - frame.x) * speed
    frame.y += (py - frame.y) * speed
    frame.hover += ((reduced ? 0 : force) - frame.hover) * speed
    frame.rx += (tx - frame.rx) * speed
    frame.ry += (ty - frame.ry) * speed
    try {
      draw(frame)
    } catch {
      alternative()
      return
    }
    if (!reduced) request()
  }
  function change() {
    from = frame.action
    goal = 1 - goal
    progress = 0
    if (goal) {
      tx = ty = force = 0
    }
    sound(goal)
    labels()
    invalidate()
  }
  function move(e: PointerEvent) {
    if (!e.isPrimary) return
    const rect = el.getBoundingClientRect()
    px = (8 * (e.clientX - rect.left)) / rect.width - 4
    py = 4 - (8 * (e.clientY - rect.top)) / rect.height
    force = goal ? 0.32 : 1
    if (held === e.pointerId) {
      const dx = e.clientX - startX,
        dy = e.clientY - startY
      dragged ||= Math.hypot(dx, dy) > 6
      if (dragged) {
        tx = initialX + (dy * 5.8) / rect.width
        ty = initialY + (dx * 5.8) / rect.width
        force = 0.25
      }
    }
    if (!motion.reduced || dragged) invalidate()
  }
  el.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return
    held = e.pointerId
    dragged = false
    startX = e.clientX
    startY = e.clientY
    initialX = frame.rx
    initialY = frame.ry
    el.setPointerCapture(held)
    move(e)
  }
  el.onpointermove = move
  el.onpointerleave = () => {
    force = 0
    invalidate()
  }
  el.onlostpointercapture = (e) => {
    if (held === e.pointerId) {
      held = -1
      force = 0
      invalidate()
    }
  }
  el.onclick = (e) => {
    if (!e.detail || !dragged) change()
    dragged = false
  }
  el.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!e.repeat) change()
      return
    }
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    tx += e.key === 'ArrowDown' ? 0.22 : e.key === 'ArrowUp' ? -0.22 : 0
    ty += e.key === 'ArrowRight' ? 0.22 : e.key === 'ArrowLeft' ? -0.22 : 0
    invalidate()
  }
  new ResizeObserver(resize).observe(el)
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    last = 0
    invalidate()
  }).observe(el)
  new MutationObserver(() => {
    if (frame.dark !== root.classList.contains('dark')) theme()
    labels()
  }).observe(root, { attributes: true, attributeFilter: ['class', 'lang'] })
  new MutationObserver(invalidate).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['open'],
  })
  document.addEventListener('visibilitychange', invalidate)
  motion.events.addEventListener('change', invalidate)
  labels()
  theme()
  init()
}
