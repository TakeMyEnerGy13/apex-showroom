import { expect, type Page } from '@playwright/test'

export async function keepFrames(page: Page) {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value(type: string, options: object) {
        const attributes = type === 'webgl2' ? { ...options, preserveDrawingBuffer: true } : options
        return Reflect.apply(getContext, this, [type, attributes])
      }
    })
  })
}

export async function ready(page: Page) {
  await expect(page.locator('main')).toHaveAttribute('aria-busy', 'false')
}

export async function silhouette(page: Page) {
  return page.locator('#stage .viewport').evaluate((canvas: HTMLCanvasElement) => {
    const gl = canvas.getContext('webgl2')!
    const w = gl.drawingBufferWidth
    const h = gl.drawingBufferHeight
    const pixels = new Uint8Array(w * h * 4)
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    let left = w, right = 0, top = h, bottom = 0, area = 0
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const offset = (y * w + x) * 4
        if (pixels[offset + 3] < 254) continue
        area++
        left = Math.min(x, left)
        right = Math.max(x + 1, right)
        top = Math.min(h - y - 1, top)
        bottom = Math.max(h - y, bottom)
      }
    }
    const sx = canvas.clientWidth / w
    const sy = canvas.clientHeight / h
    return { left: left * sx, right: right * sx, top: top * sy, bottom: bottom * sy, fraction: area / (w * h) }
  })
}
