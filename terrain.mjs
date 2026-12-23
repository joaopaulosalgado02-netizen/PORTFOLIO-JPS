// Elevation field sampled on a rectangular grid. Contours are baked once per design.
import { contours } from 'd3-contour'
import { writeFileSync } from 'node:fs'
const w = 260,
  h = 174,
  { sin, cos, exp } = Math
const heights = Array.from({ length: w * h }, (_, i) => {
  const u = (i % w) / h,
    v = Math.floor(i / w) / h
  const x = u + 0.056 * sin(10 * v + 3 * u) + 0.016 * cos(24 * v - 12 * u) + 0.005 * sin(51 * u + 18 * v)
  const y = v + 0.063 * cos(7 * u + 4 * v) + 0.013 * sin(22 * u + 14 * v) + 0.006 * cos(39 * v + 20 * u)
  const hill = (a, b, s, t) => exp(-(((x - a) / s) ** 2 + ((y - b) / t) ** 2))
  return (
    1.15 * hill(1.31, 0.22, 0.38, 0.34) +
    hill(0.56, 1.04, 0.44, 0.32) +
    0.91 * hill(0.2, -0.15, 0.32, 0.36) -
    0.54 * hill(0.72, 0.27, 0.23, 0.29) -
    0.6 * hill(0.02, 0.78, 0.26, 0.28) -
    0.77 * hill(1.38, 0.89, 0.24, 0.27) +
    0.078 * sin(x * 11 + y * 8)
  )
})
const curves = contours()
  .size([w, h])
  .thresholds(Array.from({ length: 49 }, (_, k) => (k - 20) / 24))(heights)
function path(ring) {
  // Keep the outer closure of each contour beyond the displayed bounds.
  const pts = ring.filter((_, j) => j % 3 === 0).map((v) => v.map((n) => Math.round(n * 16)))
  if (pts.length < 4) return ''
  const mid = (p, q) => p.map((n, i) => Math.round((n + q[i]) / 2)).join(' ')
  return (
    'M' +
    mid(pts.at(-1), pts[0]) +
    'Q' +
    pts.map((p, j) => p.join(' ') + ' ' + mid(p, pts[(j + 1) % pts.length])).join(' ') +
    'Z'
  )
}
const lines = curves
  .map(
    (c, i) =>
      `<path stroke-width="${i % 5 === 0 ? 3 : 1.85}" d="${c.coordinates.flat().map(path).join('')}"/>`,
  )
  .join('')
writeFileSync(
  'terrain.svg',
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="120 120 3920 2544" fill="none" stroke="black">${lines}</svg>`,
)
