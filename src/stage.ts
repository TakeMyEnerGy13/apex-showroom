import type { Car } from './cars'
import { lettering } from './lettering'

const photoWidth = 1983
const photoHeight = 793
const url = (file: string) => new URL(import.meta.env.BASE_URL + file, document.baseURI).href

export function artwork(car: Car) {
  return {
    vehicle: url('cars/' + car.id + '.webp'),
    room: url('studios/' + car.room + '.webp'),
    emblem: url('badges/' + car.badge + '.png')
  }
}

function makeWheel(photo: HTMLImageElement, [x, y, rx, ry]: number[]) {
  const rim = document.createElement('span')
  rim.className = 'rim'
  rim.style.cssText = `left:${(x - rx) / photoWidth * 100}%;top:${(y - ry) / photoHeight * 100}%;width:${2 * rx / photoWidth * 100}%;height:${2 * ry / photoHeight * 100}%`
  const rotor = document.createElement('canvas')
  rotor.width = rotor.height = 304
  rim.append(rotor)
  const draw = () => {
    const ctx = rotor.getContext('2d')!
    ctx.translate(152, 152)
    for (let i = 0; i < 13; i++) {
      ctx.globalAlpha = 1 / (i + 1)
      ctx.rotate(0.048)
      ctx.drawImage(photo, x - rx, y - ry, 2 * rx, 2 * ry, -152, -152, 304, 304)
    }
  }
  if (photo.naturalWidth) draw()
  else photo.addEventListener('load', draw, { once: true })
  return rim
}

function carMirror(car: Car, src: string) {
  const [rear, front] = car.tires
  const [backWheel, frontWheel] = car.wheels
  const seam = frontWheel[0] / photoWidth
  const slope = (front - rear) / (frontWheel[0] - backWheel[0])
  const z = 0.88
  const mirror = document.createElement('div')
  mirror.className = 'mirror'
  for (const [left, right, angle] of [[0, seam, slope], [seam, 1, -0.035]]) {
    const section = document.createElement('div')
    section.style.clipPath = `inset(0 ${100 - right * 100}% 0 ${left * 100}%)`
    const image = new Image()
    image.alt = ''
    image.src = src
    image.style.transform = `translateY(${(front - angle * frontWheel[0]) * (1 + z) / photoHeight * 100}%) matrix(1,${angle * (1 + z)},0,${-z},0,0)`
    section.append(image)
    mirror.append(section)
  }
  return mirror
}

export function createScene(car: Car) {
  const assets = artwork(car)
  const scene = document.createElement('div')
  scene.className = 'scene'
  scene.dataset.car = car.id
  scene.style.setProperty('--studio', `url("${assets.room}")`)
  scene.style.setProperty('--wall-scale', (941 / car.horizon * 100) + '%')
  scene.style.setProperty('--floor-scale', (941 / (941 - car.horizon) * 100) + '%')
  scene.style.setProperty('--tint', car.accent)
  scene.classList.toggle('day', car.light)
  const [rear, front] = car.tires
  const chassis = `M134 ${rear - 20}Q150 ${rear - 79} 1250 ${front - 105}Q2460 ${front - 29} 1450 ${front - 15}L1030 ${front - 3}Q128 ${rear + 8} 134 ${rear - 20}Z`
  scene.innerHTML = `
    <div class="room" aria-hidden="true">
      <div class="wall"></div>
      <div class="floor"><div class="lanes"></div></div>
    </div>
    <div class="sculpture" aria-hidden="true">
      <div class="badge"><img src="${assets.emblem}" alt=""></div>
      <div class="letters"></div>
      <div class="echo"></div>
    </div>
    <div class="vehicle">
      <div class="light-pool"></div>
      <svg class="shade" viewBox="0 0 1983 793" aria-hidden="true">
        <path d="${chassis}"/>
        <ellipse cx="${car.wheels[0][0] + 8}" cy="${rear - 4}" rx="112" ry="12"/>
        <ellipse cx="${car.wheels[1][0] + 12}" cy="${front - 6}" rx="144" ry="15"/>
      </svg>
      <img class="bodywork" src="${assets.vehicle}" alt="${car.maker} ${car.name}" width="1983" height="793" draggable="false">
      <div class="wheels"></div>
      <div class="lamps"></div>
    </div>`

  const get = (s: string) => scene.querySelector<HTMLElement>(s)!
  const photo = scene.querySelector<HTMLImageElement>('.bodywork')!
  const { sign, reflection } = lettering(car)
  get('.letters').append(sign)
  get('.echo').append(reflection)
  const vehicle = get('.vehicle')
  vehicle.prepend(carMirror(car, assets.vehicle))
  const wheels = get('.wheels')
  const lamps = get('.lamps')
  wheels.append(...car.wheels.map(w => makeWheel(photo, w)))
  for (const [x, y] of car.lights) {
    const lamp = document.createElement('i')
    lamp.style.left = x / photoWidth * 100 + '%'
    lamp.style.top = y / photoHeight * 100 + '%'
    lamps.append(lamp)
  }
  const glyphs = Array.from(sign.querySelectorAll('canvas'))
  const mirrors = Array.from(reflection.querySelectorAll('canvas'))
  const rotors = Array.from(wheels.querySelectorAll('canvas'))
  const badge = get('.badge')
  const wall = get('.room')
  const studio = new Image()
  studio.src = assets.room
  const ready = Promise.all([photo.decode(), studio.decode()]).then(() => true, () => false)
  const flash = (intensity: number) => lamps.style.setProperty('--flash', String(intensity))
  return {
    scene, vehicle, wall, floor: get('.floor'), badge, ready, flash, lamps,
    drive(x: number) {
      const scale = 1 + x * 0.24
      vehicle.style.transform = `translate3d(${x * 100}vw, ${x * 6}vh, 0) scale(${scale})`
      wheels.style.opacity = String(Math.min(1, Math.abs(x) * 22))
      for (const rotor of rotors) rotor.style.transform = `rotate(${x * 21}rad)`
      flash(Math.max(0, 1 - Math.abs(Math.abs(x) - 0.1) * 10))
    },
    lift(amount: number, direction: number) {
      glyphs.forEach((g, index) => {
        const order = direction > 0 ? index : glyphs.length - index - 1
        const local = Math.min(1, Math.max(0, amount * 1.33 - 0.33 * order / (glyphs.length - 1)))
        const depth = (1 - local) ** 3
        g.style.transform = mirrors[index].style.transform = `translate3d(0, calc((102% + var(--gap)) * ${depth}), 0)`
      })
    },
    emblem(amount: number) {
      badge.style.transform = `translate3d(0, ${(1 - amount) * 85}%, 0) scale(${0.75 + amount * 0.25})`
      badge.style.opacity = String(amount)
    }
  }
}

export type Scene = ReturnType<typeof createScene>
