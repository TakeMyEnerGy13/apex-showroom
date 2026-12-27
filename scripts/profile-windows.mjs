import { chromium } from '@playwright/test'
import { execFileSync } from 'node:child_process'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const [out, ...urls] = process.argv.slice(2)
if (!out || !urls.length) throw new Error('Supply an output file and the production URLs')
const records = []

function memory(processes) {
  const script = `
    $ErrorActionPreference = 'Stop'
    $ids = [int[]]([Console]::In.ReadToEnd().Split(','))
    $filter = ($ids | ForEach-Object { "IDProcess = $_" }) -join ' OR '
    $rows = Get-CimInstance -ClassName Win32_PerfFormattedData_PerfProc_Process -Filter $filter
    $rows | Select-Object IDProcess, WorkingSetPrivate, PrivateBytes | ConvertTo-Json -AsArray -Compress
  `
  const input = processes.map(p => p.id).join(',')
  const rows = JSON.parse(execFileSync('pwsh', ['-NonInteractive', '-NoProfile', '-Command', script], {
    input, encoding: 'utf8', windowsHide: true
  }))
  const ids = new Set(rows.map(r => r.IDProcess))
  const renderers = new Set(processes.filter(p => p.type === 'renderer').map(p => p.id))
  const sum = (key, items = rows) => items.reduce((total, row) => total + row[key], 0)
  return {
    active: processes.length,
    matched: processes.filter(p => ids.has(p.id)).length,
    privateResident: sum('WorkingSetPrivate'),
    privateCommit: sum('PrivateBytes'),
    rendererResident: sum('WorkingSetPrivate', rows.filter(row => renderers.has(row.IDProcess)))
  }
}

for (const url of urls) {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const session = await browser.newBrowserCDPSession()
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    const sample = async () => (await session.send('SystemInfo.getProcessInfo')).processInfo
    const pause = ms => page.waitForTimeout(ms)
    async function usage(action) {
      const first = await sample()
      const start = performance.now()
      await action()
      const last = await sample()
      const elapsedMs = Math.round(performance.now() - start)
      const times = new Map(first.map(p => [p.id, p.cpuTime]))
      const cpuMs = Math.round(last.reduce((sum, p) => sum + p.cpuTime - (times.get(p.id) ?? 0), 0) * 1000)
      return { elapsedMs, cpuMs, ended: first.filter(p => !last.some(q => q.id === p.id)).length }
    }
    await pause(500)
    const blank = memory(await sample())
    await page.goto(url)
    await page.locator('main[aria-busy=false]').waitFor()
    await pause(5350)
    const home = memory(await sample())
    const idle = await usage(() => pause(1500))
    const orbit = await usage(async () => {
      await page.locator('.orbit').click()
      await pause(5900)
    })
    await page.locator('.garage-toggle').click()
    await page.locator('.bay[aria-busy=false]').nth(await page.locator('.gate button').count() - 1).waitFor()
    await pause(1300)
    const garage = memory(await sample())
    const hover = await usage(async () => {
      for (const index of [3, 5, 1]) {
        await page.locator('.bay').nth(index).hover()
        await pause(1050)
      }
    })
    await page.keyboard.press('Escape')
    await page.locator('#stage .viewport').waitFor()
    await pause(1250)
    const back = memory(await sample())
    const variant = new URL(url).pathname.split('/').filter(Boolean).at(-1)
    const record = { variant, version: browser.version(), blank, home, garage, back, idle, orbit, hover, errors }
    records.push(record)
    console.log(JSON.stringify(record))
    await writeFile(out, JSON.stringify(records, null, 2))
    assert.deepEqual(errors, [])
    for (const group of [blank, home, garage, back]) {
      assert.equal(group.active, group.matched)
      assert(group.privateResident > 0 && group.rendererResident > 0)
    }
  } finally {
    await browser.close()
  }
}
