import { test, expect, type Page } from '@playwright/test'

const selected = async (page: Page, name: string) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(name)
  await expect(page.getByRole('button', { pressed: true, name: new RegExp(name) })).toBeVisible()
  await expect(page.getByRole('img', { name: new RegExp(name) })).toBeVisible()
}

test('the first scene shows a complete car and its own performance data', async ({ page }) => {
  await page.goto('/')
  await selected(page, 'Chiron Pur Sport')
  const car = page.getByRole('img', { name: /Chiron Pur Sport/ })
  await expect(car).toHaveJSProperty('complete', true)
  await expect(car).toBeInViewport({ ratio: 0.99 })
  await expect(page.getByText('1,500', { exact: true })).toBeVisible()
  await expect(page.getByText('350', { exact: true })).toBeVisible()
})

test('arrows change the car, specs and gear together, including wraparound', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Next car' }).click()
  await selected(page, '296 GTB')
  await expect(page.getByText('830', { exact: true })).toBeVisible()
  await page.keyboard.press('ArrowLeft')
  await selected(page, 'Chiron Pur Sport')
  await page.getByRole('button', { name: 'Previous car' }).click()
  await selected(page, '750S')
})

test('the last selection wins during consecutive shifts', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'ArrowRight']) {
    await page.keyboard.press(key)
  }
  await selected(page, 'GT R PRO')
  await expect(page.getByText('585', { exact: true })).toBeVisible()
})

test('the six-speed gate supports direct jumps without movement in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: /Aventador SVJ/ }).click()
  await selected(page, 'Aventador SVJ')
  await expect(page.getByText('770', { exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running').length)).toBe(0)
})

test('a short drag cancels, a long drag selects the next car', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await selected(page, 'Chiron Pur Sport')
  for (const x of [266, 80]) {
    await page.mouse.move(280, 400)
    await page.mouse.down()
    await page.mouse.move(x, 405, { steps: 6 })
    await page.mouse.up()
    await selected(page, x === 266 ? 'Chiron Pur Sport' : '296 GTB')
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
  await drag('Chiron', 'GT R PRO')
  await selected(page, 'GT R PRO')
  await drag('GT R PRO', '750S')
  await selected(page, '750S')
  await drag('750S', 'Next car')
  await selected(page, '750S')
})

test('a failed download keeps the last car on screen and lets you retry', async ({ page }) => {
  await page.route('**/cars/gtb.webp', route => route.abort())
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('button', { name: 'Next car' }).click()
  const retry = page.getByRole('button', { name: 'Retry' })
  await expect(retry).toBeVisible()
  await selected(page, 'Chiron Pur Sport')
  await page.unroute('**/cars/gtb.webp')
  await retry.click()
  await selected(page, '296 GTB')
  await expect(retry).toBeHidden()
})
