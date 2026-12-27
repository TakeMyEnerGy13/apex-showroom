import { PerspectiveCamera, Vector3 } from 'three'
import { mix, range, smooth } from './motion'
import type { Vehicle } from './vehicle'

const radians = Math.PI / 180
const ease = (t: number, a: number, b: number) => smooth(range(t, a, b))

export function createCamera() {
  const view = new PerspectiveCamera(35, 1, .035, 155)
  const focus = new Vector3()
  let aspect = 1
  let width = 0
  let height = 0
  let portrait = false
  let span = 8
  let centre = .61
  let yaw = 0
  let elevation = 0

  function resize(w: number, h: number) {
    width = w
    height = h
    aspect = w / h
    portrait = aspect <= .8 || w <= 720 && w <= h
    const compact = h <= 600 && w > h
    const ratio = portrait ? .945 : compact ? Math.min(.51, .87 / aspect) : aspect <= 1.2 ? Math.min(.74, .89 / aspect) : Math.min(.58, 1.01 / aspect)
    const line = portrait ? Math.min(.61, .52 + .15 * aspect) : compact ? .76 : aspect <= 1.2 ? .72 : .79
    span = 4.52 / ratio
    centre = line - .817 * aspect / span
  }

  function orbit(x: number, y: number) {
    yaw = x - Math.round(x / 360) * 360
    elevation = Math.min(20, Math.max(-4, y))
  }

  function compose(vehicle: Vehicle, chapter: number, drive: number, shift: number) {
    const { front } = vehicle
    const enter = ease(chapter, 0, 1)
    const detail = ease(chapter, 1, 2)
    const rear = ease(chapter, 2, 3)
    const sweep = Math.sin(Math.PI * detail)
    const side = Math.sin(Math.PI * rear)
    const manual = (1 - enter) * (1 - ease(Math.sqrt(Math.abs(shift)), 0, .9))
    const angle = (mix(mix(mix(53, 32, enter), 79, detail), 180, rear) - 48 * sweep + yaw * manual + shift * 3) * radians
    const lift = elevation * manual
    const behind = drive * drive
    const stacked = aspect <= 1
    const wide = stacked ? Math.max(4.52, 6.5 * aspect) : Math.max(7.85, 4.08 * aspect)
    const zoom = stacked ? Math.max(1.47, 2.45 * aspect) : Math.max(height <= 600 ? 2.91 : 2.62, 1.32 * aspect)
    const rearWidth = stacked ? Math.max(3.67, 4.26 * aspect) : Math.max(5.43, 2.85 * aspect)
    const length = vehicle.car.id === 'svj' ? 1.044 : vehicle.car.id === 'lada' && !portrait ? .944 : 1
    const margin = portrait ? .088 * ease(Math.abs(yaw * manual), 0, 20) : 0
    const home = span * length * (1 - .124 * Math.cos(angle) ** 6 + Math.max(0, lift) * .01 + margin)
    const field = mix(mix(mix(home, wide, enter), zoom, detail), rearWidth, rear) - .55 * sweep + 1.05 * side
    const distance = mix(mix(mix(Math.max(10.3, span * 1.1), 5.84, enter), 1.92, detail), 4.87, rear) + 1.05 * side
    const heightOffset = mix(mix(mix(.96, .53, enter), .22, detail), .36, rear) + Math.sin(lift * radians) * distance
    const pivot = detail * (1 - rear)
    const depth = mix(front.z, 1.04, ease(chapter, 2, 2.31))
    focus.set((front.x - .119) * pivot, mix(.605, front.y, pivot), depth * pivot - .44 * rear + behind * 6)
    view.position.set(-Math.sin(angle) * distance, heightOffset, Math.cos(angle) * distance)
    view.position.add(focus)
    view.lookAt(focus)
    const cx = mix(mix(mix(.5 - .14 / span * Math.sin(2 * angle), stacked ? .439 : .65, enter), stacked ? .5 : .255, detail), .5, rear)
    const track = .44 * Math.min(1, -shift * 1.55)
    const framed = centre + aspect / span * (track - .0108 * lift - .173 * Math.cos(angle) ** 6 - .042)
    const cy = mix(mix(mix(framed, stacked ? .642 : .554, enter), stacked ? .36 : .5, detail), stacked ? .555 : .54, rear)
    view.aspect = aspect
    view.fov = Math.atan(field / (2 * aspect * distance)) * 2 / radians
    view.updateProjectionMatrix()
    view.projectionMatrix.elements[8] = 1 - 2 * cx
    view.projectionMatrix.elements[9] = 2 * cy - 1
    view.projectionMatrixInverse.copy(view.projectionMatrix).invert()
    view.updateMatrixWorld()
  }

  function hit(x: number, y: number) {
    const unit = width / span
    return Math.abs(x - width * .5) < unit * 2.38 && Math.abs(y - height * centre) < unit * .86
  }

  return { view, focus, resize, compose, hit, orbit, get yaw() { return yaw }, get elevation() { return elevation }, get span() { return span } }
}
