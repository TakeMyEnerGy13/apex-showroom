import {
  DirectionalLight, FramebufferTexture, Group, HemisphereLight, PerspectiveCamera, Scene,
  ShaderMaterial, Vector2, Vector4,
  type Texture, type WebGLRenderer
} from 'three'
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js'
import { cars } from './cars'
import { reduced } from './motion'
import { loadVehicle, type Vehicle } from './vehicle'

function staticBays(renderer: WebGLRenderer) {
  const cache = new Map<number, { texture: FramebufferTexture, bounds: Vector4 }>()
  const rect = new Vector4()
  const origin = new Vector2()
  const tile = { value: null as FramebufferTexture | null }
  const quad = new FullScreenQuad(new ShaderMaterial({
    uniforms: { tile, origin: { value: origin } },
    depthTest: false,
    depthWrite: false,
    vertexShader: `
      void main() {
        gl_Position = vec4(position.xy, 0., 1.);
      }
    `,
    fragmentShader: `
      uniform sampler2D tile;
      uniform vec2 origin;
      void main() {
        gl_FragColor = texelFetch(tile, ivec2(gl_FragCoord.xy - origin), 0);
      }
    `
  }))

  function restore(index: number) {
    renderer.getCurrentViewport(rect)
    origin.set(rect.x, rect.y)
    const bay = cache.get(index)
    if (!bay?.bounds.equals(rect)) return false
    tile.value = bay.texture
    quad.render(renderer)
    return true
  }

  function capture(index: number) {
    const { width, height } = renderer.domElement
    if (rect.x < 0 || rect.y < 0 || rect.x + rect.z > width || rect.y + rect.w > height) return
    let bay = cache.get(index)
    if (!bay || bay.bounds.z !== rect.z || bay.bounds.w !== rect.w) {
      bay?.texture.dispose()
      bay = { texture: new FramebufferTexture(rect.z, rect.w), bounds: new Vector4() }
      cache.set(index, bay)
    }
    bay.bounds.copy(rect)
    renderer.copyFramebufferToTexture(bay.texture, origin)
  }

  function clear() {
    tile.value = null
    cache.forEach(bay => bay.texture.dispose())
    cache.clear()
  }

  return { restore, capture, clear }
}

export function createParking(renderer: WebGLRenderer, environment: Texture, prepare: (car: Vehicle) => Promise<unknown>) {
  const canvas = renderer.domElement
  const stage = canvas.parentElement!
  const scene = new Scene()
  scene.environment = environment
  const key = new DirectionalLight(0xfffaf4, 1.65)
  key.position.set(-2, 5, 2)
  scene.add(key, new HemisphereLight(0xe4eeff, 0x9ea0aa, .47))
  const camera = new PerspectiveCamera(12, 2.5, .15, 25)
  const parked = new Map<number, Group>()
  const still = staticBays(renderer)
  const angles = cars.map(() => 0)
  let slots: HTMLButtonElement[] = []
  let focus = -1
  let frame = 0
  let open = false
  let last = 0

  function invalidate() {
    if (open && !frame) frame = requestAnimationFrame(paint)
  }

  function paint(now: number) {
    frame = 0
    const dt = Math.min(42, Math.max(0, now - last))
    last = now
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    renderer.autoClear = false
    renderer.clear()
    renderer.setScissorTest(true)
    for (const [index, root] of parked) {
      const slot = slots[index]
      const rect = slot.querySelector('.parked')!.getBoundingClientRect()
      const left = Math.round(rect.left)
      const bottom = Math.round(height - rect.bottom)
      const w = Math.round(rect.width)
      const h = Math.round(rect.height)
      const target = focus === index ? 1 : 0
      const delta = target - angles[index]
      if (!reduced.matches && Math.abs(delta) > .002) {
        angles[index] += delta * (1 - Math.exp(-dt / 135))
        invalidate()
      } else angles[index] = target
      const angle = angles[index]
      if (slot.getAttribute('aria-busy') !== 'false') slot.setAttribute('aria-busy', 'false')
      if (bottom + h <= 0 || bottom >= height || !w || !h) continue
      renderer.setViewport(left, bottom, w, h)
      renderer.setScissor(left, bottom, w, h)
      if (!angle && still.restore(index)) continue
      const yaw = .96 - .42 * angle
      const distance = 10.1 - angle * 1.18
      camera.position.set(-Math.sin(yaw) * distance, 1.76 - angle * .35, Math.cos(yaw) * distance)
      camera.lookAt(0, .61, 0)
      camera.aspect = w / h
      camera.fov = Math.atan((index === 4 ? 2.56 : 2.43) / (10.1 * camera.aspect)) * 360 / Math.PI
      camera.updateProjectionMatrix()
      camera.projectionMatrix.elements[8] = .058
      scene.environmentIntensity = .81 + .19 * angle
      scene.add(root)
      renderer.render(scene, camera)
      scene.remove(root)
      if (!angle) still.capture(index)
    }
    renderer.setScissorTest(false)
    renderer.setViewport(0, 0, width, height)
    renderer.autoClear = true
  }

  async function prepareBay(index: number) {
    if (parked.has(index)) return
    const car = await loadVehicle(cars[index]).catch(() => null)
    if (!car) {
      slots[index]?.removeAttribute('aria-busy')
      return
    }
    await prepare(car)
    const root = car.root.clone()
    root.position.set(0, 0, 0)
    root.rotation.set(0, 0, 0)
    const body = root.getObjectByName('Chassis')!
    body.rotation.set(0, 0, 0)
    body.position.set(0, 0, 0)
    root.traverse(child => {
      if (child.name.startsWith('Hub')) child.rotation.y = 0
      if (child.type === 'Sprite') child.visible = false
    })
    await renderer.compileAsync(root, camera, scene)
    parked.set(index, root)
    invalidate()
  }

  function show(dialog: HTMLDialogElement, buttons: HTMLButtonElement[]) {
    open = true
    slots = buttons
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.filter = ''
    dialog.prepend(canvas)
    slots.forEach((slot, index) => {
      slot.setAttribute('aria-busy', 'true')
      prepareBay(index)
    })
    last = performance.now()
    invalidate()
  }

  function close() {
    open = false
    cancelAnimationFrame(frame)
    frame = 0
    focus = -1
    angles.fill(0)
    still.clear()
    stage.prepend(canvas)
    canvas.removeAttribute('aria-hidden')
  }

  function turn(index: number) {
    focus = index
    invalidate()
  }

  function resize() {
    still.clear()
    invalidate()
  }

  return { show, close, turn, resize, invalidate, get open() { return open } }
}
