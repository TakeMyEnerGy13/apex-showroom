import { cars } from './cars'
import { enableOrbit } from './orbit'
import { createStudio } from './studio'
import { loadVehicle, type Vehicle } from './vehicle'
import { createGate } from './gate'
import { createGarage } from './garage'
import { brake, clamp, range, reduced, smooth } from './motion'
import { artwork, createScene, type Scene } from './stage'
import { createTour } from './tour'

const main = document.querySelector('main')!
const stage = document.querySelector<HTMLElement>('#stage')!
const canvas = stage.querySelector<HTMLCanvasElement>('.viewport')!
const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
const requested = new URLSearchParams(location.search).get('car')
let current = cars.findIndex(car => car.id === requested)
if (current === -1) current = cars.findIndex(car => car.id === 'lada')
let active: Scene
if (context) active = createScene(cars[current])
const studio = context && createStudio(canvas, context)
const gate = createGate(select, current)
const identity = document.querySelector<HTMLElement>('.identity')!
const specs = document.querySelector<HTMLElement>('.specs')!
const failure = document.querySelector<HTMLElement>('.failure')!
const leftControls = document.querySelectorAll<HTMLElement>('.wordmark, .arrows button:first-child')
const rightControls = document.querySelectorAll<HTMLElement>('nav, .arrows button:last-child')
const wrap = (index: number) => (index + cars.length) % cars.length
const connection = (navigator as Navigator & { connection?: { saveData: boolean } }).connection

let target = current
let direction = 1
let shifting = true
let vehicle: Vehicle | null = null
const garage = createGarage(() => target, select, studio)
const tour = createTour({
  render(position, drive = 0) {
    if (!vehicle || !studio) return
    active.lift(1 - range(position, 0, .51), -1)
    active.emblem(1 - smooth(range(position, 0, .33)))
    if (position >= 1) orbit?.reset(true)
    else if (position) orbit?.pause()
    studio.tour(vehicle, position, drive)
  },
  index: () => current,
  shifting: () => shifting,
  prepareGarage,
  showGarage: garage.open
})

const orbit = studio && enableOrbit(stage, studio, {
  locked: () => shifting || tour.active() || !vehicle,
  change: step
})

function readout(index: number) {
  const car = cars[index]
  main.style.setProperty('--accent', car.accent)
  main.classList.toggle('light', car.light)
  identity.querySelector('.make')!.textContent = car.maker
  identity.querySelector('h1')!.textContent = car.name
  identity.querySelector('.engine')!.textContent = car.engine
  const values = [car.power, car.acceleration, car.speed, car.torque]
  specs.querySelectorAll('dd span').forEach((el, i) => { el.textContent = values[i] })
  gate.mark(index)
}

function dashboard(reveal: number) {
  for (const item of [specs, identity]) {
    item.style.opacity = String(reveal)
    item.style.translate = `0 ${(1 - reveal) * 14}px`
  }
}

function arrive(scene: Scene, car: Vehicle) {
  const listeners = new AbortController()
  let animation = 0
  function draw(t: number) {
    const approach = 1 - brake(range(t, 0, .73))
    const dip = Math.sin(Math.PI * range(t, .21, .71)) - .21 * Math.sin(Math.PI * range(t, .71, .99))
    studio!.move(car, -.15 * approach, .016 * dip, -.11 * approach, Math.sin(Math.PI * t))
    scene.lift(range(t, .08, .89), 1)
    scene.emblem(brake(range(t, .6, 1)))
    dashboard(brake(range(t, .29, .87)))
  }
  function finish() {
    listeners.abort()
    cancelAnimationFrame(animation)
    draw(1)
  }
  if (reduced.matches || scrollY || target !== current) return finish()
  for (const event of ['pointerdown', 'keydown', 'scroll', 'wheel']) {
    window.addEventListener(event, finish, { signal: listeners.signal, capture: true, passive: true })
  }
  draw(0)
  const start = performance.now()
  const frame = (now: number) => {
    const t = range(now - start, 0, 1290)
    if (t === 1 || reduced.matches) return finish()
    draw(t)
    animation = requestAnimationFrame(frame)
  }
  animation = requestAnimationFrame(frame)
}

function failed(index: number) {
  failure.querySelector('span')!.textContent = 'Could not load ' + cars[index].name + '.'
  failure.querySelector('button')!.onclick = () => {
    if (current === index) location.reload()
    else select(index)
  }
  failure.hidden = false
}

function track(time: number, next: Scene, incoming: Vehicle, sign: number, index: number) {
  const travel = smooth(range(time, 0.075, 0.60))
  if (cars[current].light !== cars[index].light) {
    const color = (fromLeft: boolean) => {
      if (travel === 1) return ''
      const covered = travel > (fromLeft ? .1 : .9)
      return cars[covered ? index : current].light ? 'var(--ink)' : 'var(--paper)'
    }
    leftControls.forEach(item => { item.style.color = color(sign > 0) })
    rightControls.forEach(item => { item.style.color = color(sign < 0) })
  }
  const lean = -sign * Math.sin(travel * Math.PI * 2) * Math.min(1.05, innerWidth / innerHeight * .3)
  const shear = `skewX(${Math.atan(lean)}rad)`
  active.floor.style.transform = next.floor.style.transform = shear
  next.wall.style.setProperty('--beam', String(Math.min(1, travel * 20, (1 - travel) * 20)))
  gate.move(current, index, time)
  active.wall.style.transform = `translate3d(${sign * travel * 100}%,0,0)`
  next.wall.style.transform = `translate3d(${sign * (travel - 1) * 100}%,0,0)`
  if (time < .34 && vehicle) {
    const exit = range(time, 0, .34)
    studio!.move(vehicle, sign * exit ** 2, -.025 * sign * smooth(range(exit, 0, .46)), -exit * .12, exit)
  } else {
    const approach = 1 - range(time, .34, .82)
    const dip = Math.sin(Math.PI * range(time, .54, .81)) - .25 * Math.sin(Math.PI * range(time, .81, .97))
    const pulse = Math.sin(Math.PI * range(time, .39, .87))
    studio!.move(incoming, -sign * approach ** 2.45, sign * .019 * dip, -.14 * approach, pulse)
  }
  active.lift(1 - range(time, 0, 0.36) ** 0.77, -sign)
  active.emblem(1 - smooth(range(time, 0, 0.16)))
  next.lift(range(time, 0.51, 0.97), sign)
  next.emblem(brake(range(time, 0.79, 1)))
  dashboard(1 - smooth(range(time, 0, 0.15)) + brake(range(time, 0.66, 0.96)))
}

async function shift(index: number, sign: number) {
  if (!studio) return
  shifting = true
  main.setAttribute('aria-busy', 'true')
  const next = createScene(cars[index])
  next.scene.setAttribute('aria-hidden', 'true')
  const incoming = await next.ready
  if (!incoming) {
    shifting = false
    gate.restore()
    if (target !== index && target !== current) return void shift(target, direction)
    if (target === index) failed(index)
    target = current
    main.setAttribute('aria-busy', 'false')
    return
  }
  await studio.prepare(incoming)
  orbit?.pause()
  active.scene.classList.add('leaving')
  next.scene.classList.add('entering')
  next.scene.classList.toggle('reverse', sign < 0)
  active.scene.before(next.scene)
  let time = 0
  let last = performance.now()
  let updated = false

  const paint = (now: number) => {
    const duration = target === index ? 1720 : 490
    time = reduced.matches ? 1 : clamp(time + (now - last) / duration)
    last = now
    if (!updated && time >= 0.34) {
      updated = true
      orbit?.reset(true)
      active.scene.setAttribute('aria-hidden', 'true')
      next.scene.removeAttribute('aria-hidden')
      readout(index)
    }
    track(time, next, incoming, sign, index)
    if (time < 1) {
      requestAnimationFrame(paint)
      return
    }
    active.scene.remove()
    next.scene.classList.remove('entering', 'reverse')
    active = next
    vehicle = incoming
    current = index
    shifting = false
    if (target !== current) shift(target, direction)
    else {
      main.setAttribute('aria-busy', 'false')
      tour.sync()
    }
  }
  paint(last)
}

function select(index: number, sign = 1) {
  tour.reset()
  failure.hidden = true
  target = wrap(index)
  direction = sign
  if (!shifting && target !== current) shift(target, direction)
}

function step(sign: number) {
  select(target + sign, sign)
}

function prepareGarage() {
  if (!studio || connection?.saveData || garage.dialog.open) return
  for (const car of cars) loadVehicle(car).catch(() => null)
}

function prepareShift(index: number) {
  if (!studio || index === target || shifting || garage.dialog.open) return
  const car = cars[index]
  loadVehicle(car).then(studio.prepare, () => null)
  const { room, emblem } = artwork(car)
  for (const src of [room, emblem]) {
    const image = new Image()
    image.fetchPriority = 'low'
    image.src = src
  }
}

function anticipate(button: HTMLButtonElement, prepare: () => void, delay = 100) {
  if (!studio || connection?.saveData) return
  let timer = 0
  function cancel() {
    clearTimeout(timer)
  }
  function hint() {
    cancel()
    timer = window.setTimeout(prepare, delay)
  }
  button.addEventListener('pointerenter', hint)
  button.addEventListener('focus', hint)
  button.addEventListener('pointerleave', cancel)
  button.addEventListener('blur', cancel)
  button.addEventListener('click', cancel)
}

anticipate(garage.openButton, prepareGarage, 220)
gate.buttons.forEach((button, index) => anticipate(button, () => prepareShift(index)))
document.querySelectorAll<HTMLButtonElement>('.arrows button').forEach((button, i) => {
  const sign = i ? 1 : -1
  anticipate(button, () => prepareShift(wrap(target + sign)))
  button.addEventListener('click', () => step(sign))
})

window.addEventListener('keydown', event => {
  if (!studio || event.altKey || event.metaKey || event.ctrlKey || garage.dialog.open) return
  if (event.key === 'Escape' && !tour.active() && !shifting && orbit?.turned()) return orbit.reset()
  if (tour.keyboard(event)) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    step(event.key === 'ArrowRight' ? 1 : -1)
  }
  if (/^[1-9]$/.test(event.key) && Number(event.key) <= cars.length) select(Number(event.key) - 1)
})

async function start() {
  if (!studio) {
    main.classList.add('unsupported')
    failure.querySelector('span')!.textContent = 'Enable WebGL 2 to view the 3D showroom.'
    failure.querySelector('button')!.onclick = () => location.reload()
    failure.hidden = false
    main.setAttribute('aria-busy', 'false')
    return
  }
  readout(current)
  stage.append(active.scene)
  active.lift(0, 1)
  active.emblem(0)
  vehicle = await active.ready
  if (vehicle) {
    await studio.prepare(vehicle)
    arrive(active, vehicle)
  } else {
    failed(current)
  }
  shifting = false
  if (target !== current) return shift(target, direction)
  main.setAttribute('aria-busy', 'false')
  tour.sync()
}

start()
