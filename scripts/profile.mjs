import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'

const [url, filename, size = '1440x900', count = '1'] = process.argv.slice(2)
if (!url) throw new Error('Supply the production URL to measure')
const [width, height, deviceScaleFactor = 1] = size.split('x').map(Number)
const channel = process.env.APEX_CHROME || 'chrome'
const browser = await chromium.launch(channel === 'bundled' ? {} : { channel })
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor })
const errors = []
page.on('pageerror', e => errors.push(e.message))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })

function instrument() {
  const raw = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (...args) {
    const gl = raw.apply(this, args)
    if (!gl || args[0] !== 'webgl2' || !this.matches('.viewport') || window.profile) return gl
    const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    const stats = window.profile = {
      renderer: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      timer: !!ext, phase: 'load', frames: [], invalid: 0, uploaded: 0,
      samples: gl.getParameter(gl.SAMPLES), events: {}
    }
    const mark = event => { stats.events[event] ??= performance.now() }
    const observer = new MutationObserver(() => {
      if (document.querySelector('main[aria-busy=false]')) mark('ready')
      if (document.querySelector('.scene.entering')) mark('switchStart')
      if (document.querySelector('.garage[open]')) mark('garageOpen')
      if (document.querySelector('.bay') && !document.querySelector('.bay:not([aria-busy=false])')) mark('garageReady')
    })
    observer.observe(document, { subtree: true, attributeFilter: ['aria-busy', 'open'], childList: true })
    window.addEventListener('keydown', () => mark('key'), { once: true })
    const waiting = []
    let frame
    const read = () => {
      if (gl.getParameter(ext.GPU_DISJOINT_EXT)) {
        stats.invalid += waiting.length
        for (const { query } of waiting.splice(0)) gl.deleteQuery(query)
      }
      while (waiting.length && gl.getQueryParameter(waiting[0].query, gl.QUERY_RESULT_AVAILABLE)) {
        const { query, data } = waiting.shift()
        data.gpu = gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
        gl.deleteQuery(query)
      }
      if (waiting.length) requestAnimationFrame(read)
    }
    function start() {
      if (frame) return
      const begin = performance.now()
      const query = ext && gl.createQuery()
      if (query) gl.beginQuery(ext.TIME_ELAPSED_EXT, query)
      const data = frame = { phase: stats.phase, t: begin, calls: 0, triangles: 0 }
      queueMicrotask(() => {
        if (query) {
          gl.endQuery(ext.TIME_ELAPSED_EXT)
          if (!waiting.length) requestAnimationFrame(read)
          waiting.push({ query, data })
        }
        data.cpu = performance.now() - begin
        stats.frames.push(data)
        frame = null
      })
    }
    for (const name of ['clear', 'drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
      const original = gl[name]
      gl[name] = function (...args) {
        start()
        if (name !== 'clear') {
          frame.calls++
          const n = name.includes('Elements') ? args[1] : args[2]
          const instances = name.endsWith('Instanced') ? args.at(-1) : 1
          if (args[0] === gl.TRIANGLES) frame.triangles += n * instances / 3
        }
        return original.apply(gl, args)
      }
    }
    const upload = gl.bufferData
    gl.bufferData = function (...args) {
      stats.uploaded += args[1]?.byteLength ?? args[1] ?? 0
      return upload.apply(gl, args)
    }
    return gl
  }
}

function report(frames) {
  function quantile(key, q = .5) {
    const values = frames.map(v => v[key]).filter(Number.isFinite).sort((a, b) => a - b)
    return values.length ? +values[Math.floor(q * values.length)].toFixed(3) : null
  }
  return {
    frames: frames.length, calls: quantile('calls'), triangles: quantile('triangles'),
    cpu: quantile('cpu'), gpu: quantile('gpu'), p95: quantile('gpu', .95),
    gpuSamples: frames.filter(f => Number.isFinite(f.gpu)).length,
    drawTotal: frames.reduce((sum, f) => sum + f.calls, 0)
  }
}

try {
  await page.addInitScript(instrument)
  const session = await page.context().newCDPSession(page)
  const cpuRate = Number(process.env.APEX_CPU_RATE || 1)
  const mbps = Number(process.env.APEX_MBPS || 0)
  if (cpuRate > 1) await session.send('Emulation.setCPUThrottlingRate', { rate: cpuRate })
  if (mbps) {
    await session.send('Network.emulateNetworkConditionsByRule', {
      offline: false,
      matchedNetworkConditions: [{ urlPattern: '', latency: 60, downloadThroughput: mbps * 125000, uploadThroughput: mbps * 62500 }]
    })
  }
  async function memory() {
    if (!process.env.APEX_MEMORY) return
    await session.send('HeapProfiler.collectGarbage')
    return session.send('Runtime.getHeapUsage')
  }
  const ready = () => page.locator('main[aria-busy=false]').waitFor()
  const phase = label => page.evaluate(s => { window.profile.phase = s }, label)
  const pause = ms => page.waitForTimeout(ms)
  await page.goto(url)
  await ready()
  const first = await page.evaluate(() => window.profile.events.ready)
  await pause(4700)
  await phase('idle')
  await pause(650)
  const initial = await page.evaluate(() => {
    const canvas = document.querySelector('.viewport')
    const files = performance.getEntriesByType('resource').filter(r => r.name.endsWith('.glb'))
    const { renderer, timer, samples, uploaded } = window.profile
    return {
      renderer, timer, samples, uploaded, buffer: [canvas.width, canvas.height],
      models: files.length, modelBytes: files.reduce((total, file) => total + file.decodedBodySize, 0)
    }
  })
  const home = await memory()
  console.log(browser.version(), initial, 'ready', Math.round(first))
  for (let i = 0; i < Number(count); i++) {
    for (const action of ['4', 'orbit', 'tunnel', 'wheel', 'exit', '6', '1', 'open', 'garage', 'close']) {
      await phase(action)
      if (action === 'orbit') {
        await page.locator('.orbit').click()
        await pause(5900)
      } else if (action === 'open') {
        await page.locator('.garage-toggle').click()
        await page.waitForFunction(() => document.querySelector('.bay') && !document.querySelector('.bay:not([aria-busy=false])'))
        await pause(1300)
      } else if (action === 'garage') {
        for (const pos of [3, 5, 1]) {
          await page.locator('.bay').nth(pos).hover()
          await pause(1050)
        }
      } else {
        const key = { tunnel: 'ArrowDown', wheel: 'ArrowDown', exit: 'Escape', close: 'Escape' }[action] ?? action
        await page.keyboard.press(key)
        await ready()
        await pause(key.length > 1 ? 1050 : 160)
      }
    }
  }
  await pause(400)
  const full = await memory()
  const data = await page.evaluate(() => window.profile)
  const results = {}
  for (const name of new Set(data.frames.map(f => f.phase).concat('idle'))) {
    results[name] = report(data.frames.filter(f => f.phase === name))
  }
  const { garageReady, garageOpen, key, switchStart } = data.events
  console.log('first key to transition', Math.round(switchStart - key), 'garage ready', Math.round(garageReady - garageOpen))
  if (home) console.table({ home, full })
  console.table(results)
  console.log('Disjoint samples', data.invalid, 'errors', errors)
  const run = { url, version: browser.version(), cpuRate, mbps, initial, first, results, home, full, errors, ...data }
  if (filename) await writeFile(filename, JSON.stringify(run))
  if (errors.length) process.exitCode = 1
} finally {
  await browser.close()
}
