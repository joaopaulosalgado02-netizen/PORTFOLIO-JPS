import * as T from 'three'
import { gsap } from 'gsap'

const vertexShader = `
attribute float shade;
varying float ao;
varying vec3 norm;
void main(){
 ao=shade;
 norm=normalMatrix*normal;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
varying float ao;
varying vec3 norm;
void main(){
 vec3 n=normalize(norm);
 vec3 light=normalize(vec3(-.55,.85,.42));
 float d=dot(n,light);
 float brightness=clamp(.51+.59*d+.18*n.z,0.,1.);
 vec3 col=mix(vec3(.25,.018,.002),vec3(1.,.238,.012),smoothstep(.0,.62,brightness));
 col=mix(col,vec3(1.,.44,.105),smoothstep(.6,1.,brightness));
 float spec=pow(max(dot(n,normalize(light+vec3(0,0,1))),0.),24.);
 col+=spec*vec3(.23,.32,.25);
 col+=pow(max(dot(n,normalize(vec3(.9,.4,.2))),0.),8.)*vec3(.5,.27,.12);
 col*=vec3(ao,pow(ao,1.65),ao);
 col+=.032*(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5);
 gl_FragColor=vec4(col,1.);
}`

function shape(k: number) {
  const points = Array.from({ length: 360 }, (_, i) => {
    let t = (i * Math.PI) / 180,
      { sin: s, cos: c } = Math
    if (k === 0) return new T.Vector3(s(t) + 2 * s(2 * t), c(t) - 2 * c(2 * t), -1.15 * s(3 * t))
    if (k === 1) return new T.Vector3(2.2 * c(t), 1.85 * s(t), 1.05 * s(3 * t))
    return new T.Vector3(2.55 * c(t), 1.55 * s(2 * t), 1.24 * s(t))
  })
  const path = new T.CatmullRomCurve3(points, true)
  const count = [200, 176, 156][k],
    radius = [0.91, 0.79, 1.04][k]
  const frames = path.computeFrenetFrames(count, true)
  const centers = path.getSpacedPoints(count)
  const pos: number[] = [],
    idx: number[] = [],
    shade: number[] = []
  const N = 72,
    thick = (path.getLength() / count) * 0.445
  // Rounded edges and recessed grooves between consecutive rings
  const profile = [
    [-1, 0.77],
    [-1, 0.953],
    [-0.87, 0.982],
    [-0.52, 0.996],
    [0, 1],
    [0.52, 0.996],
    [0.87, 0.982],
    [1, 0.953],
    [1, 0.77],
  ]
  for (let i = 0; i < count; i++) {
    let p = centers[i],
      ns = frames.normals[i],
      b = frames.binormals[i],
      t = frames.tangents[i]
    let neighbors = centers.filter(
      (q, j) =>
        Math.min(Math.abs(j - i), count - Math.abs(j - i)) > count * 0.095 && p.distanceTo(q) < 4 * radius,
    )
    for (let j = 0; j < N; j++) {
      let a = (j * 2 * Math.PI) / N,
        v = ns.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a))
      let point = p.clone().addScaledVector(v, radius)
      let dist = neighbors.reduce((d, q) => Math.min(d, q.distanceTo(point)), 4 * radius)
      let ao = T.MathUtils.smoothstep(dist / radius, 0.7, 3.1) * 0.63 + 0.37
      const m = profile.length
      profile.forEach(([z, r], l) => {
        let o = p
          .clone()
          .addScaledVector(v, r * radius)
          .addScaledVector(t, z * thick)
        pos.push(o.x, o.y, o.z)
        shade.push(ao * [0.14, 0.53, 0.87, 0.98, 1, 0.98, 0.87, 0.53, 0.14][l])
        let x = (i * N + j) * m + l,
          y = (i * N + ((j + 1) % N)) * m + l
        if (l < m - 1) idx.push(x, y, x + 1, x + 1, y, y + 1)
        else {
          let h = (x + 1) % (count * N * m),
            w = (y + 1) % (count * N * m)
          idx.push(x, y, h, h, y, w)
        }
      })
    }
  }
  const g = new T.BufferGeometry()
  g.setIndex(idx)
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('shade', new T.Float32BufferAttribute(shade, 1))
  g.computeVertexNormals()
  g.rotateX([0.28, 0.44, 0.42][k])
  g.rotateY([-0.32, 0.38, 0.28][k])
  g.rotateZ([0.32, 0.25, 0.68][k])
  g.center()
  return g
}
export function start(el: HTMLElement, reduce: MediaQueryList) {
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: false })
  const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100)
  camera.position.z = 12
  const scene = new T.Scene(),
    material = new T.ShaderMaterial({ vertexShader, fragmentShader })
  const mesh = new T.Mesh(shape(0), material)
  scene.add(mesh)
  el.append(renderer.domElement)
  const resize = () => {
    const w = el.clientWidth
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1250 / w))
    renderer.setSize(w, w)
    draw()
  }
  const draw = () => renderer.render(scene, camera)
  new ResizeObserver(resize).observe(el)
  resize()
  let drag = false,
    x = 0,
    y = 0,
    vx = 0,
    vy = 0,
    phase = 0,
    last = 0,
    visible = true
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(el)
  el.onpointerdown = (e) => {
    drag = true
    x = e.clientX
    y = e.clientY
    vx = vy = 0
    el.setPointerCapture(e.pointerId)
  }
  el.onlostpointercapture = () => {
    drag = false
  }
  el.onpointermove = (e) => {
    if (!drag) return
    vx = (e.clientX - x) * 0.009
    vy = (e.clientY - y) * 0.009
    mesh.rotation.y += vx
    mesh.rotation.x += vy
    x = e.clientX
    y = e.clientY
    draw()
  }
  el.onkeydown = (e) => {
    if (!e.key.startsWith('Arrow')) return
    e.preventDefault()
    mesh.rotation.y += e.key === 'ArrowRight' ? 0.23 : e.key === 'ArrowLeft' ? -0.23 : 0
    mesh.rotation.x += e.key === 'ArrowDown' ? 0.23 : e.key === 'ArrowUp' ? -0.23 : 0
    draw()
  }
  renderer.setAnimationLoop((time) => {
    if (!visible || drag || reduce.matches || time - last < 30 || document.querySelector('dialog[open]'))
      return
    let dt = Math.min(2, (time - last) / 33)
    last = time
    phase += dt * 0.012
    mesh.rotation.y += (vx *= 0.9) * dt
    mesh.rotation.x += (vy *= 0.9) * dt
    scene.rotation.y = Math.sin(phase) * 0.26
    scene.rotation.z = Math.sin(phase * 0.78) * 0.09
    scene.position.y = 0.06 * Math.sin(phase * 1.5)
    draw()
  })
  return (k: number) => {
    const next = shape(k)
    const swap = () => {
      mesh.geometry.dispose()
      mesh.geometry = next
      mesh.rotation.set(0, 0, 0)
      vx = vy = 0
      draw()
    }
    if (reduce.matches) {
      swap()
      return
    }
    gsap.killTweensOf(mesh.scale)
    gsap.killTweensOf(mesh.rotation)
    gsap.to(mesh.rotation, { z: '+=1', duration: 0.28 })
    gsap.to(mesh.scale, {
      x: 0.01,
      y: 0.01,
      z: 0.01,
      duration: 0.28,
      ease: 'power3.in',
      onComplete: () => {
        swap()
        mesh.rotation.z = -1
        gsap.to(mesh.rotation, { z: 0, duration: 0.78, ease: 'power3.out', onUpdate: draw })
        gsap.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 0.75, ease: 'back.out(1.3)', onUpdate: draw })
      },
    })
  }
}
