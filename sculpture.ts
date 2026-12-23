import * as T from 'three'
import { flux, U } from './flux'
import type { Frame } from './particles'

export function start(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, spots: number[]) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true })
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100)
  camera.position.z = 12
  const pivot = new T.Group()
  const cloud = flux(spots)
  pivot.add(cloud.object)
  scene.add(pivot)
  let invalid = false
  renderer.debug.onShaderError = () => {
    invalid = true
  }
  function draw(state: Frame) {
    renderer.setViewport(0, 0, canvas.width, canvas.height)
    U.width.value = canvas.width
    U.action.value = state.action
    U.dark.value = Number(state.dark)
    U.hit.value.set(state.x, state.y, state.hover)
    U.time.value = state.time
    cloud.update(state.time, state.action)
    pivot.rotation.set(state.rx, state.ry, 0)
    renderer.render(scene, camera)
    if (invalid) throw new Error('Erro ao compilar o shader Fluxo')
  }
  return {
    draw,
    dispose: () => {
      cloud.object.geometry.dispose()
      cloud.object.material.dispose()
      renderer.dispose()
    },
  }
}
