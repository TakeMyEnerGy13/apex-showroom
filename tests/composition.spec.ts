import { test, expect, type Page } from '@playwright/test'
import type { Mesh } from 'three'
import type { Vehicle } from '../src/vehicle'
import { keepFrames, ready, silhouette } from './render'

async function waitForFrames(page: Page, selector: string) {
  await expect.poll(async () => {
    await page.clock.fastForward(18)
    return page.locator(selector).count()
  }).toBe(1)
}

async function pauseShowroom(page: Page) {
  await keepFrames(page)
  await page.clock.install()
  await page.goto('/?car=chiron')
  await ready(page)
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(new Date(now + 1600))
}

test('a shift and a tour both start from the camera angle chosen by dragging', async ({ page }) => {
  await pauseShowroom(page)
  for (const key of ['2', 'ArrowDown']) {
    await page.mouse.move(420, 540)
    await page.mouse.down()
    await page.mouse.move(1073, 540)
    await page.mouse.up()
    await page.clock.fastForward(18)
    const rear = await silhouette(page)
    expect(rear.right - rear.left).toBeLessThan(560)
    await page.keyboard.press(key)
    if (key === '2') await waitForFrames(page, '.scene.entering')
    await page.clock.fastForward(18)
    const first = await silhouette(page)
    expect.soft(Math.abs(first.left - rear.left), key).toBeLessThan(45)
    expect.soft(Math.abs(first.right - rear.right), key).toBeLessThan(45)
    await page.clock.fastForward(1800)
  }
})

test('the car rolls and steers under power while the caliper stays fixed to its hub', async ({ page }) => {
  const script = page.waitForRequest(request => new URL(request.url()).pathname === '/src/vehicle.ts')
  await pauseShowroom(page)
  const url = (await script).url()
  const pose = () => page.evaluate(async moduleUrl => {
    const { loadVehicle } = await import(moduleUrl)
    const { root }: Vehicle = await loadVehicle({ id: 'chiron' })
    const hub = root.getObjectByName('HubFR')!
    const rim = hub.getObjectByName('WheelFR')!
    const brake = hub.getObjectByName('CaliperFR')!
    const body = root.getObjectByName('Chassis')!
    return {
      onStage: root.parent?.type === 'Scene',
      distance: root.position.z,
      pitch: body.rotation.x,
      radius: hub.position.y,
      steer: hub.rotation.y,
      roll: rim.rotation.x,
      caliper: brake.rotation.x,
      shadow: body.getObjectByProperty('castShadow', true) !== undefined
    }
  }, url)
  const parked = await pose()
  expect(parked).toMatchObject({ onStage: true, shadow: true })
  for (const value of [parked.distance, parked.steer, parked.roll, parked.caliper]) {
    expect(value).toBeCloseTo(0, 6)
  }
  await page.keyboard.press('2')
  await waitForFrames(page, '.scene.entering')
  await page.clock.fastForward(250)
  const moving = await pose()
  expect(moving.onStage).toBe(true)
  expect(moving.distance).toBeGreaterThan(1)
  expect(moving.pitch).toBeLessThan(0)
  expect(moving.steer).toBeLessThan(0)
  expect(moving.radius).toBe(parked.radius)
  expect(moving.caliper).toBe(parked.caliper)
  expect(moving.roll * moving.radius / moving.distance).toBeCloseTo(1, 1)
})

test('body panels clear the tread at rest and under acceleration in both directions', async ({ page }) => {
  const script = page.waitForRequest(request => new URL(request.url()).pathname === '/src/vehicle.ts')
  await pauseShowroom(page)
  const collisions = await page.evaluate(async url => {
    const { loadVehicle } = await import(url)
    const issues: string[] = []
    for (const id of ['chiron', 'sf90', 'gt3', 'amg', 'svj', '765lt', 'lada']) {
      const car: Vehicle = await loadVehicle({ id })
      const panels: Mesh[] = []
      car.root.getObjectByName('Chassis')!.traverse(object => {
        const mesh = object as Mesh
        if (mesh.isMesh && !Array.isArray(mesh.material) && ['Paint', 'BlackPaint', 'Carbon'].includes(mesh.material.name)) panels.push(mesh)
      })
      const point = car.root.position.clone()
      for (const [tilt, steer] of [[0, 0], [.025, -.12], [-.025, -.12], [0, -.14]]) {
        car.pose(0, steer, tilt, -.043 * steer)
        car.root.updateMatrixWorld(true)
        for (const key of ['FL', 'FR', 'RL', 'RR']) {
          const hub = car.root.getObjectByName('Hub' + key)!
          const tyre = hub.getObjectByName('Wheel' + key)!.getObjectByProperty('material', car.materials.get('Tyre')) as Mesh
          const inverse = hub.matrixWorld.clone().invert()
          tyre.geometry.computeBoundingBox()
          const box = tyre.geometry.boundingBox!.clone().applyMatrix4(inverse.clone().multiply(tyre.matrixWorld))
          const width = (box.max.x - box.min.x) / 2 - .018
          const radius = hub.position.y - .005
          const pierces = panels.some(panel => {
            const transform = inverse.clone().multiply(panel.matrixWorld)
            const positions = panel.geometry.attributes.position
            for (let i = 0; i < positions.count; i++) {
              point.fromBufferAttribute(positions, i).applyMatrix4(transform)
              if (Math.abs(point.x) < width && point.y ** 2 + point.z ** 2 < radius ** 2) return true
            }
            return false
          })
          if (pierces) issues.push(id + ' ' + key + ' at tilt ' + tilt)
        }
      }
    }
    return issues
  }, (await script).url())
  expect(collisions).toEqual([])
})

test('the studio changes before the new letters rise from the floor', async ({ page }) => {
  await pauseShowroom(page)
  await page.keyboard.press('2')
  const room = page.locator('.scene.entering')
  await waitForFrames(page, '.scene.entering')
  const heights = () => room.evaluate(scene => {
    const floor = scene.querySelector('.floor')!.getBoundingClientRect().top
    return Array.from(scene.querySelectorAll('.sign canvas'), canvas => floor - canvas.getBoundingClientRect().top)
  })
  await page.clock.fastForward(160)
  expect(Math.max(...await heights())).toBeLessThan(1)
  await page.clock.fastForward(540)
  expect(Math.max(...await heights())).toBeLessThan(1)
  await page.clock.fastForward(360)
  const rising = await heights()
  expect(rising[0]).toBeGreaterThan(rising[rising.length - 1] + 30)
  await page.clock.fastForward(750)
  await expect(page.locator('.scene')).toHaveCount(1)
  expect((await silhouette(page)).fraction).toBeGreaterThan(.088)
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
})

test('instruments stay clear of tires and each other at different aspect ratios', async ({ page }) => {
  await keepFrames(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await ready(page)
  await page.evaluate(() => document.fonts.ready)
  const screens = [[320, 480], [320, 568], [390, 844], [768, 1024], [980, 1024], [1024, 768], [568, 320], [844, 390], [804, 610], [852, 684], [1366, 768], [2560, 1080]]
  for (const [width, height] of screens) {
    await page.setViewportSize({ width, height })
    for (const gear of ['5', '1']) {
      await page.keyboard.press(gear)
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      const car = await silhouette(page)
      expect(car.fraction).toBeGreaterThan(.053)
      const collisions = await page.evaluate(car => {
        const selectors = ['car', '.make', 'h1', '.gate', '.specs', '.arrows button:first-child', '.arrows button:last-child']
        const boxes = selectors.map(selector => selector === 'car' ? car : document.querySelector(selector)!.getBoundingClientRect())
        if (car.left < 1 || car.right >= innerWidth - 1) return ['Car touches the viewport edge']
        const issues: string[] = []
        boxes.forEach((box, i) => {
          if (box.left < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) issues.push(selectors[i] + ' offscreen')
          for (let j = 0; j < i; j++) {
            const b = boxes[j]
            const overlapX = Math.min(box.right, b.right) - Math.max(box.left, b.left)
            const overlapY = Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top)
            if (Math.min(overlapX, overlapY) > 1) issues.push(selectors[i] + ' over ' + selectors[j])
          }
        })
        return issues
      }, car)
      expect.soft(collisions, width + '×' + height + ' in gear ' + gear).toEqual([])
    }
  }
})

test('a cross-gate shift passes through neutral while the studios meet', async ({ page }) => {
  await pauseShowroom(page)
  await page.keyboard.press('6')
  await waitForFrames(page, '.scene.entering')
  await page.clock.fastForward(450)
  const position = await page.locator('.gate').evaluate(gate => {
    const box = gate.getBoundingClientRect()
    const knob = gate.querySelector('.knob')!.getBoundingClientRect()
    return {
      x: (knob.left + knob.width / 2 - box.left) / box.width,
      y: (knob.top + knob.height / 2 - box.top) / box.height
    }
  })
  expect(position.y).toBeCloseTo(.5, 1)
  expect(position.x).toBeGreaterThan(.2)
  expect(position.x).toBeLessThan(.8)
})

test('the mobile exit clears the full car before the new sign rises', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await pauseShowroom(page)
  await page.keyboard.press('2')
  await waitForFrames(page, '.scene.entering')
  await page.clock.fastForward(350)
  const outgoing = await silhouette(page)
  expect(outgoing.left).toBeGreaterThan(45)
  expect(outgoing.right).toBeGreaterThan(380)
  await page.clock.fastForward(470)
  const incoming = await silhouette(page)
  expect(incoming.left).toBeLessThan(12)
  expect(incoming.right).toBeLessThan(335)
  expect(incoming.fraction).toBeGreaterThan(.01)
  await expect(page.getByRole('img', { name: /Ferrari/ })).toBeVisible()
})

test('dragging a gear into place does not send the knob back to the original slot', async ({ page }) => {
  await page.goto('/')
  const from = (await page.getByRole('button', { name: /7\. Lada/ }).boundingBox())!
  const to = (await page.getByRole('button', { name: /6\. McLaren/ }).boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 })
  await page.mouse.up()
  await page.locator('.scene.entering').waitFor({ state: 'attached' })
  const x = await page.locator('.knob').evaluate(knob => knob.getBoundingClientRect().left)
  expect(x).toBeGreaterThan(to.x)
})

test('the opening raises the wordmark behind the arriving car', async ({ page }) => {
  await page.clock.install()
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(new Date(now + 1000))
  await page.goto('/')
  const car = page.locator('canvas.viewport')
  await waitForFrames(page, 'main[aria-busy=false]')
  await page.evaluate(async () => Promise.all(Array.from(document.images, img => img.decode().catch(() => undefined))))
  const top = () => page.locator('.sign canvas').first().evaluate(letter => letter.getBoundingClientRect().top)
  const initial = await top()
  await page.clock.fastForward(1500)
  expect(initial - await top()).toBeGreaterThan(180)
  await expect(car).toBeInViewport({ ratio: .99 })
  await expect(page.locator('.badge')).toHaveCSS('opacity', '1')
})
