import { test, expect } from '@playwright/test'
import { ready } from './render'
import { cars } from '../src/cars'

test('scrolling opens the selected car’s story and returns to the same gear', async ({ page }) => {
  await page.goto('/')
  await ready(page)
  await page.keyboard.press('2')
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
  await page.mouse.wheel(0, 620)
  await expect(page.getByRole('heading', { name: /Three motors/i })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Next car' })).toBeHidden()
  await page.getByRole('button', { name: 'Back to showroom' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('SF90 Stradale')
  await expect(page.getByRole('button', { name: /SF90 Stradale/, pressed: true })).toBeVisible()
  await expect(page.locator('.viewport')).toBeInViewport({ ratio: .99 })
})

test('the three camera stops work in reduced motion and connect to the garage', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?car=chiron')
  await ready(page)
  await page.getByRole('button', { name: /Explore/ }).click()
  await expect(page.getByRole('heading', { name: /Built for corners/i })).toBeVisible()
  await page.getByRole('button', { name: 'Next view' }).click()
  await expect(page.getByRole('heading', { name: /magnesium/i })).toBeVisible()
  await page.keyboard.press('PageDown')
  const rear = page.getByRole('img', { name: /Bugatti Chiron Pur Sport from behind/ })
  await expect(rear).toBeVisible()
  await expect(rear).toBeInViewport({ ratio: .98 })
  await page.getByRole('button', { name: 'Drive to garage' }).click()
  const garage = page.getByRole('dialog', { name: 'Garage' })
  await expect(garage).toBeVisible()
  await expect(garage.locator('.viewport')).toBeVisible()
  await garage.getByRole('button', { name: /Select McLaren/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('765LT')
  await expect(page.getByRole('button', { name: 'Next car' })).toBeVisible()
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('each car has its own rear view, including on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await ready(page)
  const views = new Set<string>()
  const canvas = await page.locator('#stage canvas.viewport').elementHandle()
  for (let gear = 1; gear <= cars.length; gear++) {
    await page.keyboard.press(String(gear))
    await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
    const name = await page.locator('h1').innerText()
    await page.getByRole('button', { name: /Explore/ }).click()
    await page.keyboard.press('End')
    const rear = page.getByRole('img', { name: new RegExp(name + ' from behind') })
    await expect(rear).toBeInViewport({ ratio: .98 })
    expect(await canvas!.evaluate(el => el === document.querySelector('#stage canvas.viewport'))).toBe(true)
    const crop = await page.screenshot({ clip: { x: 49, y: 409, width: 292, height: 126 } })
    views.add(crop.toString('base64'))
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Previous car' })).toBeVisible()
  }
  expect(views.size).toEqual(cars.length)
})

test('one wheel notch opens the tour and the reverse notch returns to the showroom', async ({ page }) => {
  await page.goto('/?car=chiron')
  await ready(page)
  await page.mouse.wheel(0, 100)
  await expect(page.getByRole('heading', { name: /Built for corners/i })).toBeVisible()
  await page.mouse.wheel(0, -100)
  await expect(page.getByRole('button', { name: 'Next car' })).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chiron Pur Sport')
})

test('the first tunnel stop keeps the car nose, roof and all text inside the frame', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?car=chiron')
  await ready(page)
  await page.getByRole('button', { name: /Explore/ }).click()
  for (const [width, height] of [[1440, 900], [1920, 1080], [768, 1024], [390, 844], [320, 568], [568, 320]]) {
    await page.setViewportSize({ width, height })
    await page.locator('.explore').waitFor({ state: 'hidden' })
    await expect(page.getByRole('img', { name: /Chiron Pur Sport/ })).toBeInViewport({ ratio: .995 })
    await expect(page.getByRole('heading', { name: /Built for corners/i })).toBeInViewport({ ratio: .995 })
  }
})
