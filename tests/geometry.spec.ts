import { test, expect } from '@playwright/test'
import { keepFrames, ready, silhouette } from './render'

test('all six GLBs contain a separate body and four independently positioned rolling assemblies', async ({ request }) => {
  for (const id of ['chiron', 'sf90', 'gt3', 'amg', 'svj', '765lt']) {
    const result = await request.get('/models/' + id + '.glb')
    expect(result.ok(), id).toBe(true)
    const buffer = await result.body()
    expect(buffer.toString('ascii', 0, 4), id).toBe('glTF')
    const length = buffer.readUInt32LE(12)
    const gltf = JSON.parse(buffer.toString('utf8', 20, 20 + length))
    const nodes = new Map<string, { translation: number[], children: number[] }>(gltf.nodes.map((node: { name: string }) => [node.name, node]))
    expect(nodes.has('Chassis'), id).toBeTruthy()
    for (const corner of ['FL', 'FR', 'RL', 'RR']) {
      const axle = nodes.get('Hub' + corner)!
      const rolling = nodes.get('Wheel' + corner)!
      expect(axle.children.map(child => gltf.nodes[child])).toContain(rolling)
      const [x, y, z] = axle.translation
      expect(x * (corner.endsWith('L') ? 1 : -1)).toBeGreaterThan(.65)
      expect(y).toBeGreaterThan(.29)
      expect(y).toBeLessThan(.41)
      expect(z * (corner.startsWith('F') ? 1 : -1)).toBeGreaterThan(1)
    }
    expect(gltf.asset.extras.author, id).toBeTruthy()
    expect(gltf.asset.extras.license, id).toMatch(/CC-BY-4.0/)
  }
})

test('a low side angle keeps all six cars inside a portrait screen', async ({ page }) => {
  await keepFrames(page)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  for (const gear of ['1', '2', '3', '4', '5', '6']) {
    await page.keyboard.press(gear)
    await ready(page)
    await page.mouse.move(195, 427)
    await page.mouse.down()
    await page.mouse.move(247, 367)
    await page.mouse.up()
    await expect(page.locator('.orbit')).toHaveAccessibleName('Reset view')
    await page.evaluate(() => new Promise(requestAnimationFrame))
    const side = await silhouette(page)
    expect.soft(side.left, gear).toBeGreaterThan(7)
    expect.soft(side.right, gear).toBeLessThan(383)
    expect.soft(side.right - side.left, gear).toBeGreaterThan(310)
  }
})

test('dragging on the WebGL car gives a new view of the same model', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const canvas = page.locator('#stage canvas[role="img"]')
  await expect(canvas).toBeVisible()
  expect(await canvas.evaluate((el: HTMLCanvasElement) => !!el.getContext('webgl2'))).toBe(true)
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  const crop = { x: 420, y: 380, width: 600, height: 245 }
  const front = await page.screenshot({ clip: crop })
  await page.mouse.move(930, 555)
  await page.mouse.down()
  await page.mouse.move(330, 555, { steps: 8 })
  await page.mouse.up()
  await expect(page.getByRole('button', { name: 'Reset view' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chiron Pur Sport')
  const rear = await page.screenshot({ clip: crop })
  expect(front.equals(rear)).toBe(false)
  await page.getByRole('button', { name: 'Reset view' }).click()
  await expect(page.getByRole('button', { name: 'Reset view' })).toBeHidden()
})
