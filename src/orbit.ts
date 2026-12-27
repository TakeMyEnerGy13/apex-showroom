import type { Studio } from './studio'
import { brake, range, reduced, smooth } from './motion'

type Controls = {
  locked: () => boolean
  change: (sign: number) => void
}

export function enableOrbit(stage: HTMLElement, studio: Studio, controls: Controls) {
  const button = document.querySelector<HTMLButtonElement>('.orbit')!
  const { camera } = studio
  let frame = 0
  let drag: { id: number, x: number, y: number, yaw: number, tilt: number, time: number, orbit: boolean } | null = null

  function label(turned: boolean) {
    button.classList.toggle('turned', turned)
    button.title = turned ? 'Reset view' : 'Drag the car to orbit or click to rotate'
    button.setAttribute('aria-label', turned ? 'Reset view' : 'Rotate car')
  }

  function cancel() {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    drag = null
  }

  function animate(duration: number, update: (t: number) => void) {
    cancel()
    const start = performance.now()
    const tick = (now: number) => {
      const t = reduced.matches ? 1 : range(now - start, 0, duration)
      update(t)
      studio.redraw()
      frame = t < 1 ? requestAnimationFrame(tick) : 0
    }
    tick(start)
  }

  function reset(instant = false) {
    cancel()
    if (button.classList.contains('turned')) label(false)
    if (!camera.yaw && !camera.elevation) return
    const yaw = camera.yaw
    const tilt = camera.elevation
    if (instant) camera.orbit(0, 0)
    else animate(360 + Math.abs(yaw) * 1.6, t => camera.orbit(yaw * (1 - brake(t)), tilt * (1 - brake(t))))
  }

  button.addEventListener('click', () => {
    if (controls.locked()) return
    if (button.classList.contains('turned')) return reset()
    label(true)
    if (reduced.matches) {
      camera.orbit(127, 0)
      studio.redraw()
      return
    }
    animate(5700, t => {
      camera.orbit(t === 1 ? 0 : smooth(t) * 360, 6 * Math.sin(t * Math.PI) ** 2)
      if (t === 1) label(false)
    })
  })

  stage.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || controls.locked()) return
    cancel()
    stage.setPointerCapture(event.pointerId)
    const { pointerId: id, clientX: x, clientY: y } = event
    drag = { id, x, y, yaw: camera.yaw, tilt: camera.elevation, time: event.timeStamp, orbit: camera.hit(x, y) }
  })
  stage.addEventListener('touchmove', event => {
    if (!drag || !event.cancelable || event.touches.length !== 1) return
    const touch = event.touches[0]
    if (Math.abs(touch.clientX - drag.x) > Math.abs(touch.clientY - drag.y)) event.preventDefault()
  }, { passive: false })
  stage.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !drag.orbit || controls.locked()) return
    const x = event.clientX - drag.x
    const y = event.clientY - drag.y
    if (Math.hypot(x, y) < 3) return
    const turn = drag.yaw + x * 280 / innerWidth
    const tilt = drag.tilt + y * 62 / innerHeight
    camera.orbit(turn, tilt)
    if (!button.classList.contains('turned')) label(true)
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0
      studio.redraw()
    })
  })
  function release(event: PointerEvent) {
    if (drag?.id !== event.pointerId) return
    const { x, y, time, orbit } = drag
    drag = null
    if (orbit || controls.locked() || event.type !== 'pointerup') return
    const delta = event.clientX - x
    const threshold = event.timeStamp - time < 240 ? 30 : Math.min(innerWidth * .16, 110)
    if (Math.abs(delta) > threshold && Math.abs(delta) > Math.abs(event.clientY - y)) {
      controls.change(-Math.sign(delta))
    }
  }
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', release)
  stage.addEventListener('lostpointercapture', release)
  return { reset, pause: cancel, turned: () => button.classList.contains('turned') }
}
