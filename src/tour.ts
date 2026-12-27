import { createCamera } from './camera'
import { cars } from './cars'
import { clamp, range, reduced, smooth } from './motion'
import { profiles } from './profiles'
import type { Scene } from './stage'

interface Controls {
  scene: () => Scene
  index: () => number
  shifting: () => boolean
  showGarage: () => void
}

export function createTour(controls: Controls) {
  const get = (selector: string) => document.querySelector<HTMLElement>(selector)!
  const main = get('main')
  const tour = get('.tour')
  const dashboard = get('.dashboard')
  const arrows = get('.arrows')
  const explore = get('.explore')
  const back = get('.leave')
  const advance = get('.advance')
  const meter = document.querySelector<SVGCircleElement>('.progress')!
  const copy = get('.copy')
  const camera = createCamera()
  const stops = get('.stops')
  tour.inert = true
  const maxScroll = () => stops.offsetHeight - innerHeight
  let distance = maxScroll()
  const readScroll = () => clamp(scrollY / distance) * 3
  let position = 0
  let goal = 0
  let chapter = 0
  let last = 0
  let animation = 0
  let driving = false

  function updateChapter(number: number) {
    const index = controls.index()
    const car = cars[index]
    const profile = profiles[car.id]
    chapter = number
    main.classList.toggle('touring', number !== 0)
    tour.classList.toggle('detail', number === 2)
    tour.classList.toggle('destination', number === 3)
    tour.style.setProperty('--signal', car.light ? car.metal[0] : car.accent)
    get('.caption').textContent = car.maker + '  /  ' + car.name
    get('.copy h2').textContent = number === 2 ? profile.detail : profile.title
    get('.copy p').textContent = number === 2 ? profile.engineering : profile.overview
    get('.metric strong').textContent = profile.metric
    get('.metric span').textContent = profile.caption
    const action = number === 3 ? 'Drive to garage' : 'Next view'
    advance.setAttribute('aria-label', action)
    get('.advance span').textContent = action
    if (number && dashboard.contains(document.activeElement)) advance.focus({ preventScroll: true })
    dashboard.inert = arrows.inert = number !== 0
    if (!number && tour.contains(document.activeElement)) explore.focus({ preventScroll: true })
    tour.inert = number === 0
  }

  function paint(value: number) {
    position = value
    const current = Math.round(value)
    tour.hidden = !value
    if (chapter !== current) updateChapter(current)
    const home = 1 - smooth(range(value, 0, .35))
    arrows.style.opacity = dashboard.style.opacity = String(home)
    arrows.style.visibility = dashboard.style.visibility = home ? '' : 'hidden'
    const fade = smooth(range(value, .36, .7))
    const opacity = smooth(range(1 - Math.abs(value - current), .55, .91))
    tour.style.opacity = String(fade)
    tour.style.setProperty('--shade', String(opacity * (current === 3 ? 0 : 1)))
    copy.style.opacity = String(opacity)
    copy.style.transform = `translateY(${(current - value) * 70}px)`
    meter.style.strokeDashoffset = String(3 - value)
    camera.render(controls.scene(), cars[controls.index()], value)
  }

  function tick(now: number) {
    animation = 0
    if (controls.shifting() || driving) return
    const dt = Math.min(64, Math.max(0, now - last)) / 1000
    last = now
    const remaining = goal - position
    if (Math.abs(remaining) < .001 || reduced.matches) {
      paint(goal)
      return
    }
    const step = Math.min(Math.abs(remaining), dt * Math.min(1.75, Math.abs(remaining) * 9 + .09))
    paint(position + step * Math.sign(remaining))
    animation = requestAnimationFrame(tick)
  }

  function sync() {
    if (controls.shifting() || driving || maxScroll() !== distance) return
    goal = readScroll()
    if (goal === position) return
    if (reduced.matches) paint(goal)
    else if (!animation) {
      last = performance.now()
      animation = requestAnimationFrame(tick)
    }
  }

  function go(number: number) {
    if (driving) return
    const stop = Math.max(0, Math.min(3, number))
    window.scrollTo({ top: stop * distance / 3, behavior: 'instant' })
    sync()
  }

  function reset() {
    if (!position && !scrollY && !goal && !driving) return
    if (animation) cancelAnimationFrame(animation)
    animation = 0
    if (driving) camera.run(0)
    driving = false
    goal = 0
    window.scrollTo({ top: 0, behavior: 'instant' })
    paint(0)
  }

  function driveAway() {
    if (driving) return
    driving = true
    if (animation) cancelAnimationFrame(animation)
    paint(3)
    const start = performance.now()
    const drive = (time: number) => {
      const t = reduced.matches ? 1 : clamp((time - start) / 1270)
      camera.run(t)
      tour.style.opacity = String(1 - smooth(range(t, 0, .29)))
      if (t < 1) animation = requestAnimationFrame(drive)
      else {
        controls.showGarage()
        reset()
      }
    }
    drive(start)
  }

  function next() {
    if (chapter === 3) driveAway()
    else go(Math.round(goal) + 1)
  }

  function keyboard(event: KeyboardEvent) {
    const key = event.key
    if (key === 'Escape' && driving) reset()
    else if (key === 'Home' || key === 'Escape') go(0)
    else if (key === 'End') go(3)
    else if (key === 'PageDown' || key === 'ArrowDown') next()
    else if (key === 'PageUp' || key === 'ArrowUp') go(Math.round(goal) - 1)
    else return false
    event.preventDefault()
    return true
  }

  explore.addEventListener('click', () => go(1))
  back.addEventListener('click', () => go(0))
  advance.addEventListener('click', next)
  let wheelTime = 0
  let wheelDistance = 0
  let stepped = false
  main.addEventListener('wheel', event => {
    if (event.ctrlKey || event.shiftKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    event.preventDefault()
    if (event.timeStamp - wheelTime > 170 || wheelDistance * event.deltaY < 0) {
      stepped = false
      wheelDistance = 0
    }
    wheelTime = event.timeStamp
    wheelDistance += event.deltaY * (event.deltaMode === 0 ? 1 : 40)
    if (stepped || Math.abs(wheelDistance) < 38) return
    stepped = true
    if (wheelDistance > 0) next()
    else go(Math.round(goal) - 1)
  }, { passive: false })
  window.addEventListener('scroll', sync, { passive: true })
  window.addEventListener('resize', () => {
    distance = maxScroll()
    window.scrollTo({ top: Math.round(goal) * distance / 3, behavior: 'instant' })
    if (position && !driving) {
      camera.prepare(controls.scene(), cars[controls.index()])
      paint(position)
    }
    sync()
  })
  sync()
  return { sync, reset, keyboard, active: () => position > 0 || driving }
}
