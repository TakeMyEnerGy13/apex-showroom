import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Box3, Matrix3, Raycaster, Texture, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { chromium, devices, expect } from '@playwright/test'
import { preview } from 'vite'

const models = ['chiron', 'sf90', 'gt3', 'amg', 'svj', '765lt', 'lada']
const ready = page => expect(page.locator('main')).toHaveAttribute('aria-busy', 'false', { timeout: 20000 })

function measurePanels(mesh) {
  const { index, attributes } = mesh.geometry
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  let area = 0
  let coarse = 0
  for (let i = 0; i < index.count; i += 3) {
    a.fromBufferAttribute(attributes.position, index.getX(i)).applyMatrix4(mesh.matrixWorld)
    b.fromBufferAttribute(attributes.position, index.getX(i + 1)).applyMatrix4(mesh.matrixWorld)
    c.fromBufferAttribute(attributes.position, index.getX(i + 2)).applyMatrix4(mesh.matrixWorld)
    const longest = Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a))
    const face = b.sub(a).cross(c.sub(a)).length() / 2
    area += face
    if (longest > .2) coarse += face
  }
  return { area, coarse }
}

function verifySF90Glass(scene) {
  const coverage = { windscreen: 0, left: 0, right: 0 }
  let distorted = 0
  const a = new Vector3(), b = new Vector3(), c = new Vector3()
  const normal = new Vector3(), face = new Vector3()
  const minAlignment = Math.cos(12 * Math.PI / 180)
  scene.traverse(mesh => {
    if (!mesh.isMesh || mesh.material.name !== 'Glass') return
    const { index, attributes } = mesh.geometry
    const matrix = new Matrix3().getNormalMatrix(mesh.matrixWorld)
    for (let i = 0; i < index.count; i += 3) {
      a.fromBufferAttribute(attributes.position, index.getX(i)).applyMatrix4(mesh.matrixWorld)
      b.fromBufferAttribute(attributes.position, index.getX(i + 1)).applyMatrix4(mesh.matrixWorld)
      c.fromBufferAttribute(attributes.position, index.getX(i + 2)).applyMatrix4(mesh.matrixWorld)
      const x = (a.x + b.x + c.x) / 3
      const z = (a.z + b.z + c.z) / 3
      face.crossVectors(b.sub(a), c.sub(a))
      const area = face.length() / 2
      if (area < .00001) continue
      face.normalize()
      if (Math.abs(x) < .5 && z > .3 && face.y > .65) coverage.windscreen += area
      if (Math.abs(x) > .54 && Math.abs(z) < .35 && Math.sign(x) * face.x > .55) {
        coverage[x > 0 ? 'left' : 'right'] += area
      }
      for (let k = i; k < i + 3; k++) {
        normal.fromBufferAttribute(attributes.normal, index.getX(k)).applyNormalMatrix(matrix)
        if (normal.dot(face) < minAlignment) {
          distorted += area
          break
        }
      }
    }
  })
  assert(coverage.windscreen > .55 && coverage.left > .15 && coverage.right > .15, 'SF90 missing windscreen or side glass')
  const distortedCm2 = distorted * 10000
  assert(distortedCm2 < 5, 'SF90 glazing with bent normals over ' + distortedCm2.toFixed(1) + ' cm²')
  console.log('SF90 glass with normal deviations above 12°:', distortedCm2.toFixed(1), 'cm²')
}

function verifyAMGDoors(panels) {
  const ray = new Raycaster()
  const matrix = new Matrix3()
  let peak = 0
  for (const side of [-1, 1]) {
    ray.ray.direction.set(-side, 0, 0)
    for (const height of [.61, .65, .68]) {
      let previous
      for (let cm = -62; cm <= 28; cm += 2) {
        ray.ray.origin.set(side * 2, height, cm / 100)
        const [hit] = ray.intersectObjects(panels, false)
        assert(hit?.normal && hit.distance < 1.35, 'AMG missing door surface')
        const normal = hit.normal.applyNormalMatrix(matrix.getNormalMatrix(hit.object.matrixWorld))
        if (previous) peak = Math.max(peak, normal.angleTo(previous) * 180 / Math.PI)
        previous = normal
      }
    }
  }
  assert(peak < .45, 'AMG door normal jumps by ' + peak.toFixed(3) + ' degrees in 2 cm')
  console.log('AMG door peak normal change over 2 cm:', peak.toFixed(3), 'degrees')
}

async function verifyModels(ids) {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  loader.register(() => ({ name: 'EXT_texture_webp', loadTexture: async () => new Texture() }))
  const credits = await readFile('dist/credits.html', 'utf8')
  let total = 0
  for (const id of ids) {
    const file = await readFile('dist/models/' + id + '.glb')
    total += file.length
    const { scene, asset } = await loader.parseAsync(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength), '')
    assert(credits.includes(asset.extras.source), id + ' is missing its credit')
    if (asset.extras.interior) assert(credits.includes(asset.extras.interior.source), id + ' is missing its interior credit')
    const bounds = new Box3().setFromObject(scene, true)
    const { x, y, z } = bounds.getSize(new Vector3())
    const lengthOK = id === 'lada' ? z > 4.1 && z < 4.3 : z > 4.4 && z < 5.1
    assert(x > 1.8 && x < 2.45 && y > 1 && y < 1.5 && lengthOK, id + ' dimensions')
    assert(Math.abs(bounds.min.y) < .003, id + ' floor')
    const finishes = new Set()
    const body = []
    let triangles = 0
    let paint = 0
    let area = 0
    let coarse = 0
    scene.traverse(mesh => {
      if (!mesh.isMesh) return
      finishes.add(mesh.material.name)
      triangles += mesh.geometry.index.count / 3
      if (mesh.material.name === 'Paint') {
        body.push(mesh)
        const panels = measurePanels(mesh)
        paint += mesh.geometry.index.count / 3
        area += panels.area
        coarse += panels.coarse
      }
    })
    for (const material of ['Paint', 'Glass', 'Lamp', 'Brake', 'Tyre', 'Forged', 'Caliper']) {
      assert(finishes.has(material), id + ' missing ' + material)
    }
    assert(triangles > 80000, id + ' missing geometry')
    assert(coarse / area < .05, id + ' has ' + (100 * coarse / area).toFixed(1) + '% of paint on faces spanning over 20 cm')
    assert(paint > 50000, id + ' has only ' + paint + ' painted triangles')
    if (id === 'amg') verifyAMGDoors(body)
    if (id === 'sf90') verifySF90Glass(scene)
    assert(body.every(mesh => mesh.material.vertexColors), id + ' is missing local occlusion')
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
    console.log(id, triangles + ' triangles', paint + ' painted', (100 * coarse / area).toFixed(2) + '% coarse paint', finishes.size + ' finishes')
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
  const source = await phone.getByRole('button', { name: /7\. Lada/ }).boundingBox()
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

const model = process.argv[2]
if (model) assert(models.includes(model), 'Unknown model ' + model)
await verifyModels(model ? [model] : models)
if (model) process.exit(0)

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
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('2105 VFTS')
  await expect(page.getByRole('button', { name: /7\. Lada/, pressed: true })).toBeVisible()
  for (let gear = 1; gear <= models.length; gear++) {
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
  await expect(page.locator('.bay[aria-busy=false]')).toHaveCount(models.length, { timeout: 20000 })
  await expect(page.locator('dialog canvas.viewport')).toHaveCount(1)
  assert.equal(await page.locator('.credits').evaluate(link => link.href), url + 'credits.html')
  await page.evaluate(() => document.fonts.ready)
  const count = folder => Array.from(images).filter(link => link.includes('/' + folder + '/')).length
  assert.deepEqual(errors, [])
  assert.deepEqual(geometry, new Set(models.map(id => url + 'models/' + id + '.glb')))
  assert.equal(count('cars') + count('rear'), 0)
  assert.equal(count('studios'), models.length + 1)
  assert.equal(count('badges'), models.length)
  await checkTouch(browser, url)
  console.log('Touch orbit, gear drag and tap passed on an emulated Pixel 7.')
  console.log('Production check passed at', url, 'with', models.length, 'moving models and matching artwork.')
} finally {
  await browser?.close()
  await server.close()
}
