import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { chromium, devices, expect } from '@playwright/test'
import { preview } from 'vite'

const models = ['chiron', 'sf90', 'gt3', 'amg', 'svj', '765lt']
const ready = page => expect(page.locator('main')).toHaveAttribute('aria-busy', 'false', { timeout: 20000 })

async function verifyModels() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  const credits = await readFile('dist/credits.html', 'utf8')
  let total = 0
  for (const id of models) {
    const file = await readFile('dist/models/' + id + '.glb')
    total += file.length
    const { scene, asset } = await loader.parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
    assert(credits.includes(asset.extras.source), id + ' is missing its credit')
    const bounds = new Box3().setFromObject(scene, true)
    const { x, y, z } = bounds.getSize(new Vector3())
    assert(x > 1.8 && x < 2.45 && y > 1 && y < 1.5 && z > 4.4 && z < 5.1, id + ' dimensions')
    assert(Math.abs(bounds.min.y) < .003, id + ' floor')
    const finishes = new Set()
    let triangles = 0
    scene.traverse(mesh => {
      if (!mesh.isMesh) return
      finishes.add(mesh.material.name)
      triangles += mesh.geometry.index.count / 3
    })
    for (const material of ['Paint', 'Glass', 'Lamp', 'Brake', 'Tyre', 'Forged', 'Caliper']) {
      assert(finishes.has(material), id + ' missing ' + material)
    }
    assert(triangles > 80000, id + ' missing geometry')
    for (const key of ['FL', 'FR', 'RL', 'RR']) {
      const axle = scene.getObjectByName('Hub' + key)
      const wheel = axle.getObjectByName('Wheel' + key)
      const caliper = axle.getObjectByName('Caliper' + key)
      const rest = new Box3().setFromObject(wheel, true)
      const brake = new Box3().setFromObject(caliper, true)
      assert(Math.abs(rest.min.y) < .002, id + key + ' tyre contact')
      assert(rest.getCenter(new Vector3()).distanceTo(axle.position) < .017, id + key + ' centring')
      wheel.rotation.x = Math.PI / 3
      scene.updateMatrixWorld(true)
      assert(Math.abs(new Box3().setFromObject(wheel, true).min.y) < .002, id + key + ' rolling contact')
      assert(brake.equals(new Box3().setFromObject(caliper, true)), id + key + ' brake moved')
    }
    console.log(id, triangles + ' triangles', finishes.size + ' finishes')
  }
  console.log(total + ' bytes of locally hosted car geometry')
}

async function checkTouch(browser, url) {
  const phone = await browser.newPage({ ...devices['Pixel 7'], reducedMotion: 'reduce' })
  const session = await phone.context().newCDPSession(phone)
  await phone.goto(url)
  await ready(phone)
  const { width, height } = phone.viewportSize()
  const touch = (type, x) => session.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: height * .515, id: 1 }]
  })
  await touch('touchStart', width * .73)
  for (let i = 1; i <= 8; i++) await touch('touchMove', width * (.73 - .061 * i))
  await touch('touchEnd', 0)
  await phone.getByRole('button', { name: 'Reset view' }).tap()
  await expect(phone.getByRole('button', { name: 'Rotate car' })).toBeVisible()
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
  await expect(phone.getByRole('heading', { level: 1 })).toHaveText('765LT')
  await phone.getByRole('button', { name: /2\. Ferrari/ }).tap()
  await expect(phone.getByRole('heading', { level: 1 })).toHaveText('SF90 Stradale')
  await phone.close()
}

await verifyModels()

const server = await preview({
  base: '/apex-showroom/',
  preview: { host: '127.0.0.1', port: 5191 }
})
let browser
try {
  const url = server.resolvedUrls.local[0]
  browser = await chromium.launch({ channel: process.env.APEX_CHROME })
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  const images = new Set()
  const geometry = new Set()
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', error => errors.push(error.message))
  page.on('requestfailed', request => errors.push(request.url()))
  page.on('response', response => {
    if (!response.ok() || !response.url().startsWith(url)) errors.push(response.url())
    if (response.url().endsWith('.glb')) geometry.add(response.url())
    if (response.request().resourceType() === 'image') {
      if (!response.headers()['content-type']?.startsWith('image/')) errors.push(response.url())
      else images.add(response.url())
    }
  })
  await page.goto(url)
  await ready(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Chiron Pur Sport')
  for (let gear = 1; gear <= 6; gear++) {
    await page.keyboard.press(String(gear))
    await ready(page)
    await expect(page.getByRole('button', { name: new RegExp('^' + gear + '\\.'), pressed: true })).toBeVisible()
    await page.getByRole('button', { name: 'Explore car' }).click()
    await page.keyboard.press('End')
    await expect(page.getByRole('img', { name: /from behind/ })).toBeVisible()
    assert.equal(await page.locator('#stage .viewport').evaluate(canvas => canvas.getContext('webgl2').isContextLost()), false)
    await page.keyboard.press('Escape')
  }
  const garageImage = page.waitForResponse(response => response.url().endsWith('/studios/pit.webp'))
  await page.getByRole('button', { name: 'Garage', exact: true }).click()
  await garageImage
  await expect(page.locator('.bay[aria-busy=false]')).toHaveCount(6, { timeout: 20000 })
  await expect(page.locator('dialog canvas.viewport')).toHaveCount(1)
  assert.equal(await page.locator('.credits').evaluate(link => link.href), url + 'credits.html')
  await page.evaluate(() => document.fonts.ready)
  const count = folder => Array.from(images).filter(link => link.includes('/' + folder + '/')).length
  assert.deepEqual(errors, [])
  assert.deepEqual(geometry, new Set(models.map(id => url + 'models/' + id + '.glb')))
  assert.equal(count('cars') + count('rear'), 0)
  assert.equal(count('studios'), 7)
  assert.equal(count('badges'), 6)
  await checkTouch(browser, url)
  console.log('Touch orbit, gear drag and tap passed on an emulated Pixel 7.')
  console.log('Production check passed at', url, 'with six moving models, six badges and seven studio backgrounds.')
} finally {
  await browser?.close()
  await server.close()
}
