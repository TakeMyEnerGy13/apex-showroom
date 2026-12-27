import {
  ACESFilmicToneMapping, PCFShadowMap, Scene, WebGLRenderer
} from 'three'
import { createCamera } from './camera'
import { createFloor } from './floor'
import { lights } from './lighting'
import { clamp, range, smooth } from './motion'
import { createParking } from './parking'
import { createTunnel } from './tunnel'
import type { Vehicle } from './vehicle'

export function createStudio(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = .93
  const world = new Scene()
  world.matrixWorldAutoUpdate = false
  const camera = createCamera()
  const tunnel = createTunnel()
  const floor = createFloor(renderer, world)
  const light = lights(world, renderer, tunnel.scene)
  const parking = createParking(renderer, world.environment!, prepare)
  world.add(tunnel.scene)
  const stagePrograms = renderer.compileAsync(world, camera.view)
  let active: Vehicle | undefined
  let travel = 0
  let chapter = 0
  let drive = 0
  let pitch = 0
  let steer = 0
  let flash = 0
  let brake = 0

  function draw(updateShadow = true) {
    if (parking.open || !active) return
    const tunnelFade = smooth(range(chapter, .36, .86))
    const day = active.car.light ? 1 - tunnelFade : 0
    const reach = travel < 0 ? .82 * camera.span + 2.62 : .74 * camera.span + 1.98
    const distance = drive ? drive * drive * 48 : travel * reach
    active.pose(distance, steer, pitch, steer * -.043, drive > 0)
    camera.compose(active, chapter, drive, travel)
    active.light(camera.view.position, flash, brake, tunnelFade)
    tunnel.scene.visible = tunnelFade > 0
    light.set(distance, travel, day, tunnelFade)
    tunnel.fade.value = tunnelFade
    renderer.shadowMap.needsUpdate = updateShadow
    world.updateMatrixWorld()
    floor.reflect(camera.view, camera.focus, active, tunnelFade, day, brake)
    renderer.render(world, camera.view)
  }

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    const ratio = Math.min(Math.max(1.5, devicePixelRatio), 2, 3200 / Math.max(width, height))
    renderer.setDrawingBufferSize(width, height, ratio)
    floor.resize(canvas.width, canvas.height)
    camera.resize(width, height)
    if (parking.open) parking.resize()
    else draw(travel !== 0)
  }

  function show(car: Vehicle) {
    if (active === car) return
    if (active) world.remove(active.root)
    active = car
    world.add(car.root)
    canvas.setAttribute('aria-label', car.car.maker + ' ' + car.car.name + ' in 3D')
  }

  function move(car: Vehicle, offset: number, tilt = 0, steering = 0, pulse = 0) {
    const changed = car !== active || offset !== travel || tilt !== pitch || steering !== steer || drive !== 0
    if (!changed && pulse === flash && chapter === 0) return
    show(car)
    travel = offset
    pitch = tilt
    steer = steering
    flash = pulse
    brake = clamp(tilt * 58)
    chapter = drive = 0
    draw(changed)
  }

  function tour(car: Vehicle, position: number, acceleration = 0) {
    const changed = car !== active || !!travel || !!pitch || !!drive || !!acceleration
    show(car)
    const perspective = position === 3 ? ' from behind' : position === 2 ? ' front wheel' : ' in 3D'
    canvas.setAttribute('aria-label', car.car.maker + ' ' + car.car.name + perspective)
    travel = steer = 0
    chapter = position
    drive = acceleration
    pitch = -.017 * Math.sin(Math.PI * acceleration)
    flash = .18 * Math.sin(Math.PI * range(position, 0, 1))
    brake = smooth(range(position, 2.58, 3)) * (1 - smooth(range(acceleration, 0, .24)))
    canvas.style.filter = acceleration > .8 ? `brightness(${1 - smooth(range(acceleration, .8, 1))})` : ''
    draw(changed)
  }

  const programs = new WeakMap<Vehicle, Promise<unknown>>()
  function prepare(car: Vehicle) {
    let ready = programs.get(car)
    if (!ready) {
      car.materials.forEach(light.bind)
      floor.prepare(car.root)
      ready = Promise.all([stagePrograms, renderer.compileAsync(car.root, camera.view, world)])
      programs.set(car, ready)
    }
    return ready
  }

  resize()
  floor.prepare(tunnel.scene)
  window.addEventListener('resize', resize)
  function park(dialog: HTMLDialogElement, slots: HTMLButtonElement[]) {
    light.blend.value = 0
    parking.show(dialog, slots)
  }

  function leave() {
    parking.close()
    draw()
  }

  return { move, tour, camera, prepare, park, leave, parking, redraw: () => draw(false) }
}

export type Studio = ReturnType<typeof createStudio>
