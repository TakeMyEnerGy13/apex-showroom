import type { Car } from './cars'
import { lettering } from './lettering'
import { loadVehicle } from './vehicle'

const url = (file: string) => new URL(import.meta.env.BASE_URL + file, document.baseURI).href

export function artwork(car: Car) {
  return {
    room: url('studios/' + car.room + '.webp'),
    emblem: url('badges/' + car.badge + '.png')
  }
}

export function createScene(car: Car) {
  const assets = artwork(car)
  const studio = new Image()
  studio.fetchPriority = 'high'
  studio.src = assets.room
  const ready = Promise.all([loadVehicle(car), studio.decode()]).then(([vehicle]) => vehicle, () => null)
  const scene = document.createElement('div')
  scene.className = 'scene'
  scene.dataset.car = car.id
  scene.style.setProperty('--studio', `url("${assets.room}")`)
  scene.style.setProperty('--wall-scale', (941 / car.horizon * 100) + '%')
  scene.style.setProperty('--floor-scale', (941 / (941 - car.horizon) * 100) + '%')
  scene.style.setProperty('--tint', car.accent)
  scene.classList.toggle('day', car.light)
  scene.innerHTML = `
    <div class="room" aria-hidden="true">
      <div class="wall"></div>
      <div class="floor"><div class="lanes"></div></div>
    </div>
    <div class="sculpture" aria-hidden="true">
      <div class="badge"><img src="${assets.emblem}" alt=""></div>
      <div class="letters"></div>
      <div class="echo"></div>
    </div>`

  const get = (s: string) => scene.querySelector<HTMLElement>(s)!
  const { sign, reflection } = lettering(car)
  get('.letters').append(sign)
  get('.echo').append(reflection)
  const glyphs = Array.from(sign.querySelectorAll('canvas'))
  const mirrors = Array.from(reflection.querySelectorAll('canvas'))
  const badge = get('.badge')
  const wall = get('.room')
  return {
    scene, wall, floor: get('.floor'), ready,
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
