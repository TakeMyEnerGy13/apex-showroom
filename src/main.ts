import { cars } from './cars'
import { createGate } from './gate'
import { brake, clamp, range, reduced, smooth } from './motion'
import { artwork, createScene, type Scene } from './stage'

const main = document.querySelector('main')!
const stage = document.querySelector<HTMLElement>('#stage')!
const gate = createGate(select)
const identity = document.querySelector<HTMLElement>('.identity')!
const specs = document.querySelector<HTMLElement>('.specs')!
const wrap = (index: number) => (index + cars.length) % cars.length

let current = 0
let target = 0
let direction = 1
let shifting = false
let active = createScene(cars[0])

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

function track(time: number, next: Scene, sign: number, offset: number, index: number) {
  const travel = smooth(range(time, 0.075, 0.60))
  const lean = -sign * Math.sin(travel * Math.PI * 2) * Math.min(1.05, innerWidth / innerHeight * .3)
  const shear = `skewX(${Math.atan(lean)}rad)`
  active.floor.style.transform = next.floor.style.transform = shear
  next.wall.style.setProperty('--beam', String(Math.min(1, travel * 20, (1 - travel) * 20)))
  gate.move(current, index, time)
  active.wall.style.transform = `translate3d(${sign * travel * 100}%,0,0)`
  next.wall.style.transform = `translate3d(${sign * (travel - 1) * 100}%,0,0)`
  active.drive(offset + sign * range(time, 0, 0.38) ** 2 * 1.03)
  active.lift(1 - range(time, 0, 0.36) ** 0.77, -sign)
  active.emblem(1 - smooth(range(time, 0, 0.16)))
  next.drive(-sign * (1 - range(time, 0.21, 0.83)) ** 2.45 * 1.02)
  next.lift(range(time, 0.51, 0.97), sign)
  next.emblem(brake(range(time, 0.79, 1)))
  dashboard(1 - smooth(range(time, 0, 0.15)) + brake(range(time, 0.66, 0.96)))
}

async function shift(index: number, sign: number, offset: number) {
  shifting = true
  main.setAttribute('aria-busy', 'true')
  const next = createScene(cars[index])
  next.scene.setAttribute('aria-hidden', 'true')
  await next.ready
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
    if (!updated && time >= 0.42) {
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
    else main.setAttribute('aria-busy', 'false')
  }
  paint(last)
}

function select(index: number, sign = index >= target ? 1 : -1, offset = 0) {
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
  if (event.altKey || event.metaKey || event.ctrlKey) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    step(event.key === 'ArrowRight' ? 1 : -1)
  }
  if (/^[1-6]$/.test(event.key)) select(Number(event.key) - 1)
})

let drag: { id: number, x: number, y: number, start: number, offset: number } | null = null

stage.addEventListener('pointerdown', event => {
  if (event.button !== 0 || !event.isPrimary || shifting) return
  stage.setPointerCapture(event.pointerId)
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp, offset: 0 }
})

stage.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId || shifting || reduced.matches) return
  const delta = event.clientX - drag.x
  if (Math.abs(delta) < Math.abs(event.clientY - drag.y)) return
  drag.offset = Math.tanh(delta / innerWidth * 1.8) * 0.15
  active.drive(drag.offset)
})

function release(event: PointerEvent) {
  if (drag?.id !== event.pointerId) return
  const { x, y, start, offset } = drag
  drag = null
  if (shifting) return
  const delta = event.clientX - x
  const threshold = event.timeStamp - start < 240 ? 30 : Math.min(innerWidth * 0.16, 110)
  if (event.type === 'pointerup' && Math.abs(delta) > threshold && Math.abs(delta) > Math.abs(event.clientY - y)) {
    const sign = Math.sign(delta)
    select(target - sign, sign, offset)
  } else {
    active.drive(0)
  }
}

stage.addEventListener('pointerup', release)
stage.addEventListener('pointercancel', release)
stage.addEventListener('lostpointercapture', release)
stage.append(active.scene)
readout(0)
main.setAttribute('aria-busy', 'false')

active.ready.then(() => {
  for (const index of [1, cars.length - 1]) {
    for (const src of Object.values(artwork(cars[index]))) {
      const preload = new Image()
      preload.fetchPriority = 'low'
      preload.src = src
    }
  }
})
