export function random() {
  let state = 13
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function mask() {
  const canvas = document.createElement('canvas')
  canvas.width = 780
  canvas.height = 408
  const ctx = canvas.getContext('2d')!
  ctx.font = '850 380px "Inter Tight Variable", sans-serif'
  ctx.letterSpacing = '-30px'
  ctx.textAlign = 'center'
  ctx.fillText('jps.', 375, 307)
  const pixels = ctx.getImageData(0, 0, 780, 408).data
  const spots = []
  for (let p = 3; p < pixels.length; p += 4) if (pixels[p] > 145) spots.push((p - 3) / 4)
  if (!spots.length) throw new Error('Máscara sem pixels')
  return spots
}

// Lightweight 2D path when the GPU is unavailable. Samples the same typographic mask.
export type Frame = {
  time: number
  action: number
  x: number
  y: number
  hover: number
  rx: number
  ry: number
  dark: boolean
}
export function cpu(canvas: HTMLCanvasElement, spots: number[]) {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D indisponível')
  const rng = random(),
    tau = Math.PI * 2,
    count = 13000
  const dest = Array.from({ length: count }, () => {
    const i = spots[Math.floor(rng() * spots.length)]
    return {
      x: ((i % 780) - 390) * 0.00925,
      y: (201 - Math.floor(i / 780)) * 0.00925,
      delay: rng(),
      v: rng() * tau,
    }
  })
  return (state: Frame) => {
    const { time, action, x, y, hover, rx, ry, dark } = state
    const t = time * 0.38,
      w = canvas.width,
      scale = w / 8
    ctx.clearRect(0, 0, w, w)
    ctx.globalCompositeOperation = dark ? 'lighter' : 'source-over'
    const C = Math.cos(ry - 0.32 * (1 - action)),
      S = Math.sin(ry - 0.32 * (1 - action)),
      A = Math.cos(rx + 0.58 * (1 - action)),
      B = Math.sin(rx + 0.58 * (1 - action))
    const palettes = dark
      ? ['#fe490f8a', '#fd893daa', '#ffac4277']
      : ['#47211399', '#fa4a00be', '#ff6d0cc9']
    for (let i = 0; i < count; i++) {
      const d = dest[i]
      if (i % Math.ceil(count / 3) === 0) ctx.fillStyle = palettes[Math.floor(i / Math.ceil(count / 3))]
      const a = (tau * (i % 500)) / 500
      const angle = a + t + 0.42 * Math.sin(2 * d.v + t)
      const wave = d.v + 0.85 * Math.sin(3 * a - 1.3 * t) + 0.46 * Math.cos(2 * d.v + 3 * a + t)
      const radius =
        2.13 + 0.46 * Math.sin(3 * angle + t + 0.48 * Math.cos(2 * wave)) + 0.89 * Math.cos(wave)
      const f = Math.max(0, Math.min(1, action * 1.35 - 0.35 * d.delay))
      const roll = Math.sin(f * Math.PI)
      let u = radius * Math.cos(angle) * (1 - f) + d.x * f + roll * Math.cos(wave)
      let v = radius * Math.sin(angle) * (1 - f) + d.y * f + roll * Math.sin(wave)
      const z = (Math.sin(wave) + Math.cos(2 * angle + wave + t)) * (1 - f)
      const px = u * C + z * S,
        py = v * A - (z * C - u * S) * B,
        dx = px - x,
        dy = py - y
      const force = hover * Math.exp(-1.8 * (dx * dx + dy * dy))
      const size = Math.max(1.15, ((1.95 + d.delay * 1.6 + z * 0.49) * w) / 780)
      ctx.fillRect(
        w / 2 + scale * (px + dx * force * 1.7),
        w / 2 - scale * (py + dy * force * 1.7),
        size,
        size,
      )
    }
  }
}
