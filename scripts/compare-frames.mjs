import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { inflateSync } from 'node:zlib'
import { strict as assert } from 'node:assert'

const [before, after, out, resolution = '1440x900', scale = '1'] = process.argv.slice(2)
const [width, height] = resolution.split('x').map(Number)
const browser = await chromium.launch({ channel: process.env.APEX_CHROME || 'chrome' })
const errors = []
const frames = []
const captures = new Set(process.env.SCREENSHOTS?.split(','))

async function open(url) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce', deviceScaleFactor: Number(scale) })
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => {
    const raw = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(type, options) {
      return raw.call(this, type, type === 'webgl2' ? { ...options, preserveDrawingBuffer: true } : options)
    }
  })
  await page.goto(url)
  await ready(page)
  return page
}

const ready = page => page.locator('main[aria-busy=false]').waitFor()
const settled = page => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
const key = value => async page => {
  await page.keyboard.press(value)
  await ready(page)
}

async function openGarage(page) {
  await page.locator('.garage-toggle').click()
  await page.locator('.bay[aria-busy=false]').nth(await page.locator('.gate button').count() - 1).waitFor()
}

async function hash(page) {
  return page.evaluate(async () => {
    const gl = document.querySelector('.viewport').getContext('webgl2')
    const width = gl.drawingBufferWidth
    const height = gl.drawingBufferHeight
    const data = new Uint8Array(width * height * 4)
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, data)
    if (gl.getError() !== gl.NO_ERROR || !data.some(x => x)) throw new Error('Empty frame or WebGL error')
    window.pixels = data
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
    return { width, height, hash: Array.from(digest, x => x.toString(16).padStart(2, '0')).join('') }
  })
}

async function read(page) {
  const data = await page.evaluate(async () => {
    const blob = new Blob([window.pixels])
    const packed = await new Response(blob.stream().pipeThrough(new CompressionStream('deflate'))).blob()
    return new Promise(resolve => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.readAsDataURL(packed)
    })
  })
  return inflateSync(Buffer.from(data, 'base64'))
}

function diff(a, b) {
  let pixels = 0, max = 0, total = 0, significant = 0
  for (let i = 0; i < a.length; i += 4) {
    let high = 0
    for (let j = i; j < i + 4; j++) {
      const delta = Math.abs(a[j] - b[j])
      high = Math.max(high, delta)
      total += delta
    }
    if (high > 0) pixels++
    if (high > 2) significant++
    max = Math.max(high, max)
  }
  return { pixels, significant, max, mae: total / a.length }
}

try {
  if (!before || !after) throw new Error('Supply the original and candidate URLs')
  const pages = [await open(before), await open(after)]
  console.log('Frame, changed pixels, pixels with error > 2, maximum channel error, mean channel error')
  if (out) await mkdir(out, { recursive: true })
  async function check(name, action, moving = false) {
    const shots = []
    for (const [i, page] of pages.entries()) {
      await page.bringToFront()
      if (action) await action(page)
      if (!moving) await settled(page)
      shots.push(await hash(page))
      const gallery = captures.has('gallery') && /^(car|orbit|front|wheel|rear|parked)-/.test(name)
      if (out && (gallery || captures.has(name))) {
        await page.screenshot({ path: out + '/' + name + '-' + i + '.png', scale: 'css' })
      }
    }
    const [a, b] = shots
    assert.deepEqual([a.width, a.height], [b.width, b.height])
    const result = { name, width: a.width, height: a.height, before: a.hash, after: b.hash }
    if (a.hash !== b.hash) Object.assign(result, diff(...await Promise.all(pages.map(read))))
    console.log(name, a.hash === b.hash ? 'identical' : [result.pixels, result.significant, result.max, result.mae.toFixed(5)].join(' '))
    frames.push(result)
  }
  for (const id of [1, 2, 3, 5, 6, 4]) {
    await check('car-' + id, key(String(id)))
    await check('orbit-' + id, page => page.locator('.orbit').click())
    await check('front-' + id, key('ArrowDown'))
    await check('wheel-' + id, key('ArrowDown'))
    await check('rear-' + id, key('ArrowDown'))
    for (const page of pages) await key('Escape')(page)
    await check('parked-' + id, openGarage)
    if (id !== 4) {
      for (const page of pages) {
        await key('Escape')(page)
        await page.locator('#stage .viewport').waitFor()
        await page.locator('.garage-toggle').blur()
      }
    }
  }
  for (const n of [2, 5, 3]) await check('slot-' + n, page => page.locator('.bay').nth(n).hover())
  await check('resized', page => page.setViewportSize({ width: 389, height: 719 }))
  await check('resized-focus', page => page.locator('.bay').nth(1).hover())
  await check('landscape', page => page.setViewportSize({ width: 844, height: 390 }))
  await check('short', page => page.setViewportSize({ width: 716, height: 275 }))
  await check('scrolled', page => page.locator('.garage').evaluate(dialog => { dialog.scrollTop = dialog.scrollHeight }))
  await check('closed', key('Escape'))
  for (const page of pages) {
    await page.setViewportSize({ width, height })
    await settled(page)
    await page.clock.install()
    await page.clock.pauseAt(new Date(Date.now() + 2000))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.keyboard.press('1')
    await page.locator('.scene.entering').waitFor({ state: 'attached' })
  }
  async function sampleMotion(label, times) {
    let elapsed = 0
    for (const time of times) {
      await check(label + '-' + time, page => page.clock.fastForward(time - elapsed), true)
      elapsed = time
    }
  }
  await sampleMotion('transition', [127, 286, 451, 523, 730, 845, 989, 1134, 1250, 1491, 1675, 1730])
  for (const page of pages) {
    await ready(page)
    await page.evaluate(() => document.querySelector('.orbit').click())
  }
  await sampleMotion('rotation', [445, 821, 1355, 1825, 2531, 3208, 3993, 4444, 5528, 5750])
  console.log(frames.filter(f => f.before === f.after).length + '/' + frames.length + ' identical WebGL frames')
  if (out) await writeFile(out + '/frames.json', JSON.stringify({ before, after, version: browser.version(), frames, errors }, null, 2))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
