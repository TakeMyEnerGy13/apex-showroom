import {
  DirectionalLight, Group, HemisphereLight, PerspectiveCamera, Scene,
  type Texture, type WebGLRenderer
} from 'three'
import { cars } from './cars'
import { reduced } from './motion'
import { loadVehicle, type Vehicle } from './vehicle'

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
      renderer.setViewport(left, bottom, w, h)
      renderer.setScissor(left, bottom, w, h)
      renderer.render(scene, camera)
      scene.remove(root)
      slot.setAttribute('aria-busy', 'false')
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
    stage.prepend(canvas)
    canvas.removeAttribute('aria-hidden')
  }

  function turn(index: number) {
    focus = index
    invalidate()
  }

  return { show, close, turn, prepareBay, invalidate, get open() { return open } }
}
