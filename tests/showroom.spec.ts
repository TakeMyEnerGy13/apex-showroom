import { test, expect, type Page } from '@playwright/test'

const selected = async (page: Page, name: string) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
  await expect(page.getByRole('button', { pressed: true, name: new RegExp(name) })).toBeVisible()
  await expect(page.getByRole('img', { name: new RegExp(name) })).toBeVisible()
}

test('a browser without WebGL 2 offers a retry without dead car controls', async ({ page }) => {
  const models: string[] = []
  page.on('request', request => {
    if (request.url().endsWith('.glb')) models.push(request.url())
  })
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(type: string, options: object) {
        return type === 'webgl2' ? null : Reflect.apply(getContext, this, [type, options])
      }
    })
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('WebGL 2')
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible()
  await expect(page.getByRole('button')).toHaveCount(1)
  await expect(page.getByRole('img')).toHaveCount(0)
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  expect(models).toEqual([])
})

test('the first scene opens with the GigaChat Lada in seventh gear', async ({ page }) => {
  await page.goto('/')
  await selected(page, '2105 VFTS')
  const car = page.getByRole('img', { name: /Lada 2105 VFTS/ })
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  expect(await car.evaluate((el: HTMLCanvasElement) => el.getContext('webgl2')?.isContextLost())).toBe(false)
  await expect(car).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('.gate .engaged')).toHaveText('7')
  await expect(page.locator('.engine')).toContainText('GigaChat Racing')
  await expect(page.getByText('160', { exact: true })).toBeVisible()
  await expect(page.getByText('192', { exact: true })).toBeVisible()
})

test('arrows change the car, specs and gear together, including wraparound', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Next car' }).click()
  await selected(page, 'Chiron Pur Sport')
  await expect(page.getByText('1,500', { exact: true })).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await selected(page, '2105 VFTS')
  await page.getByRole('button', { name: 'Previous car' }).click()
  await selected(page, '765LT')
})

test('the last selection wins during consecutive shifts', async ({ page }) => {
  await page.goto('/?car=chiron')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowRight']) {
    await page.keyboard.press(key)
  }
  await selected(page, 'GT R')
  await expect(page.getByText('585', { exact: true })).toBeVisible()
})

test('the seven-speed gate supports direct jumps without movement in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?car=chiron')
  await selected(page, 'Chiron Pur Sport')
  await page.getByRole('button', { name: /Lada 2105/ }).click()
  await selected(page, '2105 VFTS')
  await expect(page.getByText('160', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
})

test('the seventh gear skips the empty slot and wraps between McLaren and Bugatti', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?car=765lt')
  await selected(page, '765LT')
  await page.keyboard.press('ArrowRight')
  await selected(page, '2105 VFTS')
  const slot = (await page.getByRole('button', { name: /7\. Lada/ }).boundingBox())!
  const x = slot.x + slot.width / 2
  await page.mouse.move(x, slot.y + slot.height / 2)
  await page.mouse.down()
  await page.mouse.move(x, slot.y + slot.height * 1.5, { steps: 4 })
  await page.mouse.up()
  await expect(page.locator('.gate .engaged')).toHaveText('7')
  await page.keyboard.press('ArrowRight')
  await selected(page, 'Chiron Pur Sport')
  await page.keyboard.press('7')
  await selected(page, '2105 VFTS')
})

test('a short drag cancels and swiping the wall selects the next car', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/?car=chiron')
  await selected(page, 'Chiron Pur Sport')
  for (const x of [266, 80]) {
    await page.mouse.move(280, 269)
    await page.mouse.down()
    await page.mouse.move(x, 274, { steps: 6 })
    await page.mouse.up()
    await selected(page, x === 266 ? 'Chiron Pur Sport' : 'SF90 Stradale')
  }
})

test('dragging the shifter between slots selects the released gear', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const drag = async (from: string, to: string) => {
    const start = (await page.getByRole('button', { name: new RegExp(from) }).boundingBox())!
    const end = (await page.getByRole('button', { name: new RegExp(to) }).boundingBox())!
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2)
    await page.mouse.down()
    await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 8 })
    await page.mouse.up()
  }
  await drag('2105 VFTS', 'GT R')
  await selected(page, 'GT R')
  await drag('GT R', '765LT')
  await selected(page, '765LT')
  await drag('765LT', 'Next car')
  await selected(page, '765LT')
})

test('a failed download keeps the last car on screen and lets you retry', async ({ page }) => {
  await page.route('**/models/sf90.glb', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?car=chiron')
  await page.getByRole('button', { name: 'Next car' }).click()
  const retry = page.getByRole('button', { name: 'Retry' })
  await expect(retry).toBeVisible()
  await selected(page, 'Chiron Pur Sport')
  await page.unroute('**/models/sf90.glb')
  await retry.click()
  await selected(page, 'SF90 Stradale')
  await expect(retry).toBeHidden()
})
