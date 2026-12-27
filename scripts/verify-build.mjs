import assert from 'node:assert/strict'
import { chromium, devices, expect } from '@playwright/test'
import { preview } from 'vite'

async function checkTouch(browser, url) {
  const phone = await browser.newPage({ ...devices['Pixel 7'], reducedMotion: 'reduce' })
  const session = await phone.context().newCDPSession(phone)
  await phone.goto(url)
  const source = await phone.getByRole('button', { name: /1\. Bugatti/ }).boundingBox()
  const target = await phone.getByRole('button', { name: /6\. McLaren/ }).boundingBox()
  const dispatch = (type, fraction) => session.send('Input.dispatchTouchEvent', {
    type,
    touchPoints: type === 'touchEnd' ? [] : [{
      x: source.x + source.width / 2 + (target.x - source.x) * fraction,
      y: source.y + source.height / 2 + (target.y - source.y) * fraction,
      id: 1
    }]
  })
  await dispatch('touchStart', 0)
  for (let i = 1; i <= 10; i++) await dispatch('touchMove', i / 10)
  await dispatch('touchEnd', 1)
  await expect(phone.getByRole('heading', { level: 1 })).toHaveText('750S')
  await phone.getByRole('button', { name: /2\. Ferrari/ }).tap()
  await expect(phone.getByRole('heading', { level: 1 })).toHaveText('296 GTB')
  await phone.close()
}

const server = await preview({
  base: '/apex-showroom/',
  preview: { host: '127.0.0.1', port: 5191 }
})
let browser
try {
  const url = server.resolvedUrls.local[0]
  browser = await chromium.launch()
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  const images = new Set()
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => errors.push(request.url()))
  page.on('response', response => {
    if (!response.ok() || !response.url().startsWith(url)) errors.push(response.url())
    if (response.request().resourceType() === 'image') {
      if (!response.headers()['content-type']?.startsWith('image/')) errors.push(response.url())
      else images.add(response.url())
    }
  })
  await page.goto(url)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chiron Pur Sport')
  for (let gear = 1; gear <= 6; gear++) {
    await page.keyboard.press(String(gear))
    await expect(page.getByRole('button', { name: new RegExp('^' + gear + '\\.'), pressed: true })).toBeVisible()
    await page.getByRole('button', { name: 'Explore car' }).click()
    await page.keyboard.press('End')
    await page.getByRole('img', { name: /from behind/ }).evaluate(image => image.decode())
    await page.keyboard.press('Escape')
  }
  const garageImage = page.waitForResponse(response => response.url().endsWith('/studios/pit.webp'))
  await page.getByRole('button', { name: 'Garage', exact: true }).click()
  await garageImage
  await page.locator('.bay img').evaluateAll(images => Promise.all(images.map(image => image.decode())))
  await page.evaluate(() => document.fonts.ready)
  const count = folder => Array.from(images).filter(link => link.includes('/' + folder + '/')).length
  assert.deepEqual(errors, [])
  assert.equal(count('cars'), 6)
  assert.equal(count('rear'), 6)
  assert.equal(count('studios'), 8)
  assert.equal(count('badges'), 6)
  await checkTouch(browser, url)
  console.log('Touch drag and tap passed on an emulated Pixel 7.')
  console.log('Production check passed at', url, 'with six cars, six rear views, six badges and eight rooms.')
} finally {
  await browser?.close()
  await server.close()
}
