import { expect, test } from '@playwright/test'
import type { Mesh } from 'three'
import type { Vehicle } from '../src/vehicle'
import { cars } from '../src/cars'
import { keepFrames, ready } from './render'

test('only the first model loads at rest and an intended selection is fetched once', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => {
    const url = new URL(request.url())
    if (url.pathname.endsWith('.glb')) requests.push(url.pathname)
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  await page.goto('/')
  await ready(page)
  await page.clock.fastForward(5500)
  await page.clock.runFor(250)
  expect(requests).toEqual(['/models/chiron.glb'])

  const amg = page.getByRole('button', { name: /4\. Mercedes-AMG/ })
  await amg.focus()
  await page.clock.fastForward(250)
  await expect.poll(() => requests).toEqual(['/models/chiron.glb', '/models/amg.glb'])
  await page.keyboard.press('Enter')
  await ready(page)
  await expect(page.locator('h1')).toHaveText('GT R')
  expect(requests).toHaveLength(2)
})

test('data saver defers both car and garage hints until a selection', async ({ page }) => {
  const requests: string[] = []
  page.on('request', request => {
    if (request.url().endsWith('.glb')) requests.push(new URL(request.url()).pathname)
  })
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'connection', { value: { saveData: true } })
  })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.clock.install()
  await page.goto('/')
  await ready(page)
  await page.locator('.garage-toggle').hover()
  await page.clock.fastForward(500)
  await page.getByRole('button', { name: 'Next car' }).focus()
  await page.clock.fastForward(500)
  expect(requests).toEqual(['/models/chiron.glb'])
  await page.keyboard.press('ArrowRight')
  await ready(page)
  await expect(page.locator('h1')).toHaveText('SF90 Stradale')
  expect(requests).toEqual(['/models/chiron.glb', '/models/sf90.glb'])
})

test('all cars keep every triangle within the original decoded buffer size', async ({ page, request }) => {
  const script = page.waitForRequest(r => new URL(r.url()).pathname === '/src/vehicle.ts')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await ready(page)
  const url = (await script).url()
  for (const { id } of cars) {
    const buffer = await (await request.get('/models/' + id + '.glb')).body()
    const file = JSON.parse(buffer.toString('utf8', 20, 20 + buffer.readUInt32LE(12)))
    const source: Record<string, number> = {}
    for (const node of file.nodes) {
      if (!node.name || node.name.startsWith('Hub')) continue
      const mesh = file.meshes[file.nodes[node.children[0]].mesh]
      source[node.name] = 0
      for (const part of mesh.primitives) source[node.name] += file.accessors[part.indices].count / 3
    }
    const actual = await page.evaluate(async ({ url, id, parts }) => {
      const { loadVehicle } = await import(url)
      const car: Vehicle = await loadVehicle({ id })
      const buffers = new Set<ArrayBufferLike>()
      const counts = Object.fromEntries(parts.map(name => {
        let triangles = 0
        car.root.getObjectByName(name)!.traverse(object => {
          const mesh = object as Mesh
          if (!mesh.isMesh) return
          const { index, attributes } = mesh.geometry
          triangles += index!.array.length / 3
          for (const attr of [index!, ...Object.values(attributes)]) {
            if (!attr.array.byteLength) throw new Error('Empty geometry buffer on ' + name)
            buffers.add(attr.array.buffer)
          }
        })
        return [name, triangles]
      }))
      return { counts, bytes: Array.from(buffers).reduce((sum, buffer) => sum + buffer.byteLength, 0) }
    }, { url, id, parts: Object.keys(source) })
    let decoded = 0
    for (const view of file.bufferViews) decoded += view.byteLength
    expect(actual.counts, id).toEqual(source)
    expect(actual.bytes, id).toBeLessThanOrEqual(decoded)
  }
})

test('changing garage focus draws only the moving car and preserves all silhouettes', async ({ page }) => {
  await keepFrames(page)
  await page.setViewportSize({ width: 1080, height: 680 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await ready(page)
  await page.locator('.garage-toggle').click()
  await expect(page.locator('.bay[aria-busy=false]')).toHaveCount(cars.length)
  const result = await page.evaluate(async () => {
    const canvas = document.querySelector<HTMLCanvasElement>('.garage .viewport')!
    const gl = canvas.getContext('webgl2')!
    const slots = Array.from(document.querySelectorAll<HTMLButtonElement>('.bay'))
    const step = async (index: number) => {
      slots[index].focus()
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
    }
    const coverage = () => slots.map(slot => {
      const rect = slot.querySelector('.parked')!.getBoundingClientRect()
      const ratio = canvas.width / canvas.clientWidth
      const w = Math.round(rect.width * ratio), h = Math.round(rect.height * ratio)
      const x = Math.round(rect.x * ratio), y = Math.round(canvas.height - rect.bottom * ratio)
      const rgba = new Uint8Array(w * h * 4)
      gl.readPixels(x, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rgba)
      let count = 0
      for (let i = 3; i < rgba.length; i += 4) if (rgba[i] > 127) count++
      return count / (w * h)
    })
    await step(2)
    const before = coverage()
    let triangles = 0
    const draw = gl.drawElements
    gl.drawElements = (mode, count, type, offset) => {
      if (mode === gl.TRIANGLES) triangles += count / 3
      draw.call(gl, mode, count, type, offset)
    }
    await step(4)
    const after = coverage()
    return { before, after, triangles, error: gl.getError() }
  })
  expect(result.error).toBe(0)
  expect(result.triangles).toBeGreaterThan(300000)
  expect(result.triangles).toBeLessThan(500000)
  for (const ratio of result.after) expect(ratio).toBeGreaterThan(.1)
  for (const index of [0, 1, 3, 5, 6]) expect(result.after[index]).toBe(result.before[index])
  expect(result.after[4]).not.toBe(result.before[4])
})

test('scrolling a short garage matches a fresh render at the same position', async ({ page }) => {
  await keepFrames(page)
  await page.setViewportSize({ width: 716, height: 275 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await ready(page)
  await page.locator('.garage-toggle').click()
  await expect(page.locator('.bay[aria-busy=false]')).toHaveCount(cars.length)
  const result = await page.evaluate(async () => {
    const garage = document.querySelector<HTMLDialogElement>('.garage')!
    const canvas = garage.querySelector<HTMLCanvasElement>('.viewport')!
    const gl = canvas.getContext('webgl2')!
    const snapshot = async () => {
      await new Promise(requestAnimationFrame)
      await new Promise(requestAnimationFrame)
      const pixels = new Uint8Array(canvas.width * canvas.height * 4)
      gl.readPixels(0, 0, canvas.width, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
      return pixels
    }
    const start = await snapshot()
    garage.scrollTop = garage.scrollHeight
    const scrolled = await snapshot()
    window.dispatchEvent(new Event('resize'))
    const fresh = await snapshot()
    let max = 0
    for (let i = 0; i < fresh.length; i++) max = Math.max(max, Math.abs(scrolled[i] - fresh[i]))
    return { max, moved: start.some((value, i) => value !== scrolled[i]), error: gl.getError() }
  })
  expect(result.error).toBe(0)
  expect(result.moved).toBe(true)
  expect(result.max).toBeLessThanOrEqual(2)
})
