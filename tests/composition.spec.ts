import { test, expect, type Page } from '@playwright/test'

async function pauseShowroom(page: Page) {
  await page.clock.install()
  await page.goto('/')
  await page.locator('.bodywork').evaluate((image: HTMLImageElement) => image.decode())
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(new Date(now + 1600))
}

test('the studio changes before the new letters rise from the floor', async ({ page }) => {
  await pauseShowroom(page)
  await page.keyboard.press('2')
  const room = page.locator('.scene.entering')
  await room.waitFor({ state: 'attached' })
  const heights = () => room.evaluate(scene => {
    const floor = scene.querySelector('.floor')!.getBoundingClientRect().top
    return Array.from(scene.querySelectorAll('.sign canvas'), canvas => floor - canvas.getBoundingClientRect().top)
  })
  await page.clock.runFor(160)
  expect(Math.max(...await heights())).toBeLessThan(1)
  await page.clock.runFor(540)
  expect(Math.max(...await heights())).toBeLessThan(1)
  await page.clock.runFor(360)
  const rising = await heights()
  expect(rising[0]).toBeGreaterThan(rising[rising.length - 1] + 30)
  await page.clock.runFor(750)
  await expect(page.locator('.scene')).toHaveCount(1)
  await expect(page.locator('.scene .bodywork')).toBeInViewport({ ratio: 0.99 })
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
})

test('instruments stay clear of tires and each other at different aspect ratios', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => document.fonts.ready)
  const screens = [[320, 480], [320, 568], [390, 844], [768, 1024], [980, 1024], [1024, 768], [568, 320], [844, 390], [804, 610], [852, 684], [1366, 768], [2560, 1080]]
  for (const [width, height] of screens) {
    await page.setViewportSize({ width, height })
    for (const gear of ['5', '1']) {
      await page.keyboard.press(gear)
      await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
      const collisions = await page.evaluate(() => {
        const selectors = ['.bodywork', '.make', 'h1', '.gate', '.specs', '.arrows button:first-child', '.arrows button:last-child']
        const boxes = selectors.map(selector => document.querySelector(selector)!.getBoundingClientRect())
        const issues: string[] = []
        boxes.forEach((box, i) => {
          if (box.left < -1 || box.right > innerWidth + 1 || box.bottom > innerHeight + 1) issues.push(selectors[i] + ' offscreen')
          for (let j = 0; j < i; j++) {
            const b = boxes[j]
            const overlapX = Math.min(box.right, b.right) - Math.max(box.left, b.left)
            const overlapY = Math.min(box.bottom, b.bottom) - Math.max(box.top, b.top)
            if (Math.min(overlapX, overlapY) > 1) issues.push(selectors[i] + ' over ' + selectors[j])
          }
        })
        return issues
      })
      expect.soft(collisions, width + '×' + height + ' in gear ' + gear).toEqual([])
    }
  }
})

test('a cross-gate shift passes through neutral while the studios meet', async ({ page }) => {
  await pauseShowroom(page)
  await page.keyboard.press('6')
  await page.locator('.scene.entering').waitFor({ state: 'attached' })
  await page.clock.runFor(450)
  const position = await page.locator('.gate').evaluate(gate => {
    const box = gate.getBoundingClientRect()
    const knob = gate.querySelector('.knob')!.getBoundingClientRect()
    return {
      x: (knob.left + knob.width / 2 - box.left) / box.width,
      y: (knob.top + knob.height / 2 - box.top) / box.height
    }
  })
  expect(position.y).toBeCloseTo(.5, 1)
  expect(position.x).toBeGreaterThan(.2)
  expect(position.x).toBeLessThan(.8)
})

test('the mobile exit clears the full car before the new sign rises', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await pauseShowroom(page)
  await page.keyboard.press('2')
  await page.locator('.scene.entering').waitFor({ state: 'attached' })
  await page.clock.runFor(850)
  const left = await page.locator('.scene.leaving .bodywork').evaluate(body => body.getBoundingClientRect().left)
  expect(left).toBeGreaterThanOrEqual(390)
})

test('dragging a gear into place does not send the knob back to the original slot', async ({ page }) => {
  await page.goto('/')
  const from = (await page.getByRole('button', { name: /1\. Bugatti/ }).boundingBox())!
  const to = (await page.getByRole('button', { name: /6\. McLaren/ }).boundingBox())!
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2)
  await page.mouse.down()
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 10 })
  await page.mouse.up()
  await page.locator('.scene.entering').waitFor({ state: 'attached' })
  const x = await page.locator('.knob').evaluate(knob => knob.getBoundingClientRect().left)
  expect(x).toBeGreaterThan(to.x)
})

test('the opening raises the wordmark behind the arriving car', async ({ page }) => {
  await page.clock.install()
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(new Date(now + 1000))
  await page.goto('/')
  const car = page.locator('.bodywork')
  await car.evaluate((image: HTMLImageElement) => image.decode())
  await page.evaluate(async () => Promise.all(Array.from(document.images, img => img.decode().catch(() => undefined))))
  const top = () => page.locator('.sign canvas').first().evaluate(letter => letter.getBoundingClientRect().top)
  const initial = await top()
  await page.clock.runFor(1500)
  expect(initial - await top()).toBeGreaterThan(180)
  await expect(car).toBeInViewport({ ratio: .99 })
  await expect(page.locator('.badge')).toHaveCSS('opacity', '1')
})
