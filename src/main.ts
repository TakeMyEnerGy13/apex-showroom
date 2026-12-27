import { cars } from './cars'
import { createGate } from './gate'
import { createGarage } from './garage'
import { brake, clamp, range, reduced, smooth } from './motion'
import { artwork, createScene, type Scene } from './stage'
import { createTour } from './tour'

const main = document.querySelector('main')!
const stage = document.querySelector<HTMLElement>('#stage')!
const gate = createGate(select)
const identity = document.querySelector<HTMLElement>('.identity')!
const specs = document.querySelector<HTMLElement>('.specs')!
const failure = document.querySelector<HTMLElement>('.failure')!
const leftControls = document.querySelectorAll<HTMLElement>('.wordmark, .arrows button:first-child')
const rightControls = document.querySelectorAll<HTMLElement>('nav, .arrows button:last-child')
const wrap = (index: number) => (index + cars.length) % cars.length

let current = 0
let target = 0
let direction = 1
let shifting = false
let active = createScene(cars[0])
const garage = createGarage(() => target, select)
const tour = createTour({
  scene: () => active,
  index: () => current,
  shifting: () => shifting,
  showGarage: () => garage.open(true)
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

function arrive(scene: Scene) {
  if (reduced.matches || scrollY) return
  const listeners = new AbortController()
  let animation = 0
  function draw(t: number) {
    scene.drive(-.155 * (1 - brake(range(t, 0, .74))))
    scene.lift(range(t, .08, .89), 1)
    scene.emblem(brake(range(t, .6, 1)))
    dashboard(brake(range(t, .29, .87)))
  }
  function finish() {
    listeners.abort()
    cancelAnimationFrame(animation)
    draw(1)
  }
  for (const event of ['pointerdown', 'keydown', 'scroll', 'wheel']) {
    window.addEventListener(event, finish, { signal: listeners.signal, capture: true, passive: true })
  }
  draw(0)
  scene.ready.then(loaded => {
    if (listeners.signal.aborted) return
    if (!loaded) return finish()
    const start = performance.now()
    const frame = (now: number) => {
      const t = range(now - start, 0, 1120)
      if (t === 1 || reduced.matches) return finish()
      draw(t)
      animation = requestAnimationFrame(frame)
    }
    animation = requestAnimationFrame(frame)
  })
}

function failed(index: number) {
  failure.querySelector('span')!.textContent = 'Could not load ' + cars[index].name + '.'
  failure.querySelector('button')!.onclick = () => {
    if (current === index) location.reload()
    else select(index)
  }
  failure.hidden = false
}

function track(time: number, next: Scene, sign: number, offset: number, index: number) {
  const travel = smooth(range(time, 0.075, 0.60))
  const edge = innerWidth <= innerHeight ? 1.18 : 1.04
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
  active.drive(offset + (edge * sign - offset) * range(time, 0, 0.38) ** 2)
  active.lift(1 - range(time, 0, 0.36) ** 0.77, -sign)
  active.emblem(1 - smooth(range(time, 0, 0.16)))
  next.drive(-sign * (1 - range(time, 0.21, 0.83)) ** 2.45 * edge)
  next.lift(range(time, 0.51, 0.97), sign)
  next.emblem(brake(range(time, 0.79, 1)))
  dashboard(1 - smooth(range(time, 0, 0.15)) + brake(range(time, 0.66, 0.96)))
}

async function shift(index: number, sign: number, offset: number) {
  shifting = true
  main.setAttribute('aria-busy', 'true')
  const next = createScene(cars[index])
  next.scene.setAttribute('aria-hidden', 'true')
  if (!await next.ready) {
    shifting = false
    gate.restore()
    active.drive(0)
    if (target !== index && target !== current) return void shift(target, direction, 0)
    if (target === index) failed(index)
    target = current
    main.setAttribute('aria-busy', 'false')
    return
  }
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
      active.scene.setAttribute('aria-hidden', 'true')
      next.scene.removeAttribute('aria-hidden')
      readout(index)
    }
    track(time, next, sign, offset, index)
    if (time < 1) {
      requestAnimationFrame(paint)
      return
    }
    active.scene.remove()
    next.scene.classList.remove('entering', 'reverse')
    active = next
    current = index
    shifting = false
    if (target !== current) shift(target, direction, 0)
    else {
      main.setAttribute('aria-busy', 'false')
      tour.sync()
    }
  }
  paint(last)
}

function select(index: number, sign = 1, offset = 0) {
  tour.reset()
  failure.hidden = true
  target = wrap(index)
  direction = sign
  if (!shifting && target !== current) shift(target, direction, offset)
}

function step(sign: number) {
  select(target + sign, sign)
}

document.querySelectorAll('.arrows button').forEach((button, i) => {
  button.addEventListener('click', () => step(i ? 1 : -1))
})

window.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || garage.dialog.open || tour.keyboard(event)) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    step(event.key === 'ArrowRight' ? 1 : -1)
  }
  if (/^[1-6]$/.test(event.key)) select(Number(event.key) - 1)
})

let drag: { id: number, x: number, y: number, start: number, offset: number } | null = null

stage.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || shifting || tour.active()) return
  stage.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp, offset: 0 }
})

stage.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId || shifting || reduced.matches || tour.active()) return
  const delta = event.clientX - drag.x
  if (Math.abs(delta) < Math.abs(event.clientY - drag.y)) return
  drag.offset = Math.tanh(delta / innerWidth * 1.8) * 0.15
  active.drive(drag.offset)
})

function release(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  const { x, y, start, offset } = drag
  drag = null
  if (shifting || tour.active()) return
  const delta = event.clientX - x
  const threshold = event.timeStamp - start < 240 ? 30 : Math.min(innerWidth * 0.16, 110)
  if (event.type === 'pointerup' && Math.abs(delta) > threshold && Math.abs(delta) > Math.abs(event.clientY - y)) {
    const sign = Math.sign(delta)
    select(target - sign, sign, offset)
  } else {
    if (!offset) return
    const start = performance.now()
    const settle = (now: number) => {
      if (shifting || drag || tour.active()) return
      const t = reduced.matches ? 1 : range(now - start, 0, 230)
      active.drive(offset * (1 - brake(t)))
      if (t < 1) requestAnimationFrame(settle)
    }
    requestAnimationFrame(settle)
  }
}

stage.addEventListener('pointerup', release)
stage.addEventListener('pointercancel', release)
stage.addEventListener('lostpointercapture', release)
stage.append(active.scene)
readout(0)
main.setAttribute('aria-busy', 'false')
arrive(active)

active.ready.then(loaded => {
  if (!loaded && !shifting && current === 0) failed(0)
  for (const index of [1, cars.length - 1]) {
    for (const src of Object.values(artwork(cars[index]))) {
      const preload = new Image()
      preload.fetchPriority = 'low'
      preload.src = src
    }
  }
})
