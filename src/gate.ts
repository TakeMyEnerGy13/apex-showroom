import { cars } from './cars'
import { mix, range, smooth } from './motion'

const column = (index: number) => (Math.floor(index / 2) * 2 + 1) / 6
const row = (index: number) => index % 2 ? .75 : .25

export function createGate(select: (index: number) => void) {
  const gate = document.querySelector<HTMLElement>('.gate')!
  const knob = gate.querySelector<HTMLElement>('.knob')!
  const buttons = cars.map((car, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = String(index + 1)
    button.title = car.maker + ' ' + car.name
    button.setAttribute('aria-label', (index + 1) + '. ' + button.title)
    button.addEventListener('click', event => {
      if (event.pointerType !== 'touch') select(index)
    })
    gate.append(button)
    return button
  })
  let drag: { id: number, x: number, y: number, moved: boolean } | null = null
  let selected = 0
  let slotIndex = 0

  function place(x: number, y: number) {
    knob.style.left = x * 100 + '%'
    knob.style.top = y * 100 + '%'
    buttons.forEach((button, index) => {
      button.classList.toggle('engaged', Math.hypot(column(index) - x, row(index) - y) < .1)
    })
  }

  function point(index: number) {
    slotIndex = index
    place(column(index), row(index))
  }

  function slot(event: PointerEvent) {
    const box = gate.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    if (x < 0 || x >= 1 || y < 0 || y >= 1) return -1
    return Math.floor(x * 3) * 2 + Math.floor(y * 2)
  }

  gate.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
  })
  window.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return
    if (!drag.moved) gate.setPointerCapture(event.pointerId)
    drag.moved = true
    const index = slot(event)
    point(index === -1 ? selected : index)
  })
  const release = (event: PointerEvent) => {
    if (drag?.id !== event.pointerId) return
    const moved = drag.moved
    drag = null
    if (!moved && event.pointerType !== 'touch') return
    const index = slot(event)
    if (event.type === 'pointerup' && index !== -1) select(index)
    else point(selected)
  }
  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
  gate.addEventListener('lostpointercapture', event => {
    if (event.target === gate) release(event)
  })
  point(0)
  return {
    buttons,
    mark(index: number) {
      selected = index
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    },
    restore() {
      point(selected)
    },
    move(from: number, to: number, time: number) {
      if (drag?.moved || slotIndex === to) return
      if (time >= .53) {
        point(to)
        return
      }
      slotIndex = -1
      const x = mix(column(from), column(to), smooth(range(time, .16, .37)))
      const y = time < .25 ? mix(row(from), .5, smooth(range(time, 0, .16))) : mix(.5, row(to), smooth(range(time, .37, .53)))
      place(x, y)
    }
  }
}
