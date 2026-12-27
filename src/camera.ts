import type { Car } from './cars'
import { brake, clamp, mix, range, smooth } from './motion'
import { profiles } from './profiles'
import type { Scene } from './stage'

function composition({ vehicle }: Scene, car: Car) {
  const width = innerWidth
  const height = innerHeight
  const portrait = width <= height
  const carWidth = vehicle.offsetWidth
  const x = vehicle.offsetLeft + carWidth / 2
  const y = vehicle.offsetTop + vehicle.offsetHeight * .9
  const [hubX, hubY] = car.wheels[1]
  const profileWidth = portrait ? Math.min(width * .98, height * .88) : Math.min(width * .55, height * 1.05)
  const detailWidth = portrait ? Math.min(width * 3.3, height * 1.71) : Math.min(width * 2.45, height * 3.65)
  const profileX = portrait ? width * .5 : width * .706
  const profileY = height * (portrait ? .785 : .737)
  const detailX = width * (portrait ? .5 : .31) + detailWidth * (.5 - hubX / 1983)
  const detailY = height * (portrait ? .343 : .515) + detailWidth * (.9 * 793 - hubY) / 1983
  return { carWidth, x, y, profileWidth, profileX, profileY, detailWidth, detailX, detailY, portrait }
}

export function createCamera() {
  const tunnel = document.querySelector<HTMLElement>('.tunnel')!
  const runway = tunnel.querySelector<HTMLElement>('.runway')!
  const portals = tunnel.querySelector<HTMLElement>('.portals')!
  const rear = document.querySelector<HTMLElement>('.rear')!
  const tail = rear.querySelector<HTMLImageElement>('.tail')!
  const echo = rear.querySelector<HTMLImageElement>('.tail-echo')!
  const exposure = document.querySelector<HTMLElement>('.exposure')!
  const lights = Array.from({ length: 6 }, () => {
    const light = document.createElement('div')
    light.className = 'portal'
    portals.append(light)
    return light
  })
  let frame: ReturnType<typeof composition> | undefined

  function prepare(scene: Scene, car: Car) {
    frame = composition(scene, car)
    const profile = profiles[car.id]
    rear.style.setProperty('--tail-height', profile.tailHeight + '%')
    rear.style.setProperty('--offset', profile.tailOffset + '%')
    tail.alt = car.maker + ' ' + car.name + ' from behind'
    const path = import.meta.env.BASE_URL + 'rear/' + car.id + '-rear.webp'
    if (tail.getAttribute('src') !== path) tail.src = echo.src = path
  }

  function run(distance: number) {
    const speed = distance * distance
    const scale = 1 / (1 + 8.5 * speed)
    const horizon = frame?.portrait ? 13 : 12
    rear.style.transform = `translateY(${(scale - 1) * horizon}dvh) scale(${scale})`
    rear.style.opacity = String(1 - smooth(range(distance, .66, 1)))
    runway.style.transform = `scale(${1 + .6 * speed})`
    portals.style.opacity = String(Math.min(1, distance * 5, (1 - distance) * 9))
    lights.forEach((light, i) => {
      const z = (i + 1 - speed * 7 + lights.length) % lights.length
      light.style.transform = `scale(${1.5 / (z + .34)})`
      light.style.opacity = String(clamp(1.15 - z * .2))
    })
    tunnel.style.filter = distance ? `brightness(${1 - smooth(range(distance, .7, 1))})` : ''
  }

  function render(scene: Scene, car: Car, position: number) {
    const { vehicle } = scene
    if (!position) {
      tunnel.hidden = rear.hidden = exposure.hidden = true
      vehicle.style.opacity = ''
      vehicle.style.visibility = ''
      scene.lamps.style.opacity = ''
      scene.drive(0)
      scene.lift(1, 1)
      scene.emblem(1)
      frame = undefined
      return
    }
    if (!frame) prepare(scene, car)
    const { carWidth, x, y, profileWidth, profileX, profileY, detailWidth, detailX, detailY, portrait } = frame!
    const enter = smooth(range(position, 0, 1))
    const zoom = smooth(range(position, 1, 2))
    const pan = smooth(range(position, 2, 2.57))
    const turn = smooth(range(position, 2.43, 3))
    const forward = range(position, 2.36, 2.6)
    const size = mix(mix(carWidth, profileWidth, enter), detailWidth, zoom) / carWidth
    const dx = mix(mix(x, profileX, enter), detailX, zoom) - x - pan * innerWidth * .72
    const dy = mix(mix(y, profileY, enter), detailY, zoom) - y

    scene.lift(1 - range(position, 0, .51), -1)
    scene.emblem(1 - smooth(range(position, 0, .33)))
    tunnel.hidden = false
    tunnel.style.opacity = String(smooth(range(position, .12, .61)))
    const cameraX = portrait ? 0 : (1 - turn) * (16 - zoom * 17)
    const dolly = (1 - turn) * ((portrait ? .6 : .4) + (1 - enter) * .8 + zoom * .6)
    runway.style.transform = `translateX(${cameraX}%) scale(${1 + dolly})`
    runway.style.opacity = String(1 - .93 * zoom * (1 - turn))
    vehicle.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${size})`
    vehicle.style.visibility = position >= 2.6 ? 'hidden' : ''
    vehicle.style.opacity = String(1 - forward)
    scene.flash(Math.sin(Math.PI * enter) * 1.8 + .38 * enter - .38 * zoom)
    scene.lamps.style.opacity = zoom ? String((1 - zoom) * .8) : ''
    const cut = Math.max(0, 1 - Math.abs(position - 2.48) * 4.7)
    exposure.hidden = !cut
    exposure.style.opacity = String(smooth(cut))
    exposure.style.backgroundPosition = (1 - range(position, 2.25, 2.71)) * 100 + '% center'
    rear.hidden = !forward
    rear.style.opacity = String(forward)
    rear.style.transform = `translate3d(${(1 - turn) * 16}vw, ${(1 - turn) * 27}dvh, 0) scale(${1 + (1 - brake(turn)) * 1.75})`
  }
  return { render, prepare, run }
}
