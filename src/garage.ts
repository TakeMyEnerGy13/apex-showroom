import { cars, type Car } from './cars'
import type { Studio } from './studio'

function enableFullscreen() {
  const button = document.querySelector<HTMLButtonElement>('.view-mode')!
  if (!document.fullscreenEnabled) return
  button.hidden = false
  button.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      button.hidden = true
    }
  })
  document.addEventListener('fullscreenchange', () => {
    const active = Boolean(document.fullscreenElement)
    button.classList.toggle('expanded', active)
    button.title = active ? 'Exit fullscreen' : 'Enter fullscreen'
    button.setAttribute('aria-label', button.title)
  })
}

function bay(car: Car, index: number) {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'bay'
  button.style.setProperty('--color', car.light ? car.metal[1] : car.accent)
  button.style.setProperty('--order', String(index))
  button.setAttribute('aria-label', 'Select ' + car.maker + ' ' + car.name)
  button.innerHTML = `
    <span class="hangar"></span>
    <span class="parked" aria-hidden="true"></span>
    <span class="bay-label">
      <span class="bay-make">${car.maker}</span>
      <strong>${car.name}</strong>
    </span>`
  return button
}

export function createGarage(current: () => number, select: (index: number) => void, studio: Studio | null) {
  enableFullscreen()
  const dialog = document.querySelector<HTMLDialogElement>('.garage')!
  const bays = dialog.querySelector('.bays')!
  const openButton = document.querySelector<HTMLButtonElement>('.garage-toggle')!
  const closeButton = dialog.querySelector<HTMLButtonElement>('.garage-bar button')!
  const slots: HTMLButtonElement[] = []
  function open() {
    if (!slots.length) {
      cars.forEach((car, index) => {
        const button = bay(car, index)
        button.addEventListener('pointerenter', () => studio?.parking.turn(index))
        button.addEventListener('pointerleave', () => studio?.parking.turn(-1))
        button.addEventListener('focus', () => studio?.parking.turn(index))
        button.addEventListener('blur', () => studio?.parking.turn(-1))
        button.addEventListener('click', () => {
          dialog.close()
          select(index)
        })
        slots.push(button)
        bays.append(button)
      })
    }
    const selected = current()
    slots.forEach((button, i) => button.setAttribute('aria-current', String(i === selected)))
    dialog.showModal()
    studio?.park(dialog, slots)
    slots[selected].focus()
  }
  openButton.addEventListener('click', open)
  closeButton.addEventListener('click', () => dialog.close())
  dialog.addEventListener('scroll', () => studio?.parking.invalidate())
  dialog.addEventListener('close', () => {
    studio?.leave()
    openButton.focus({ preventScroll: true })
  })
  dialog.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const columns = Math.round(bays.clientWidth / slots[0].offsetWidth)
    const delta: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }
    if (!delta[event.key]) return
    event.preventDefault()
    const index = slots.indexOf(document.activeElement as HTMLButtonElement)
    const position = index < 0 ? current() : index
    let next = position + delta[event.key]
    if (Math.abs(delta[event.key]) === columns) {
      const cells = Math.ceil(slots.length / columns) * columns
      next = Math.min((next + cells) % cells, slots.length - 1)
    }
    slots[(next + slots.length) % slots.length].focus()
  })
  return { dialog, open, openButton }
}
