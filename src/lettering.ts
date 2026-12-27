import type { Car } from './cars'

const glyphs: Record<string, [number, string]> = {
  Ж: [111, 'M1 0H25L40 40H45V0H66V40H71L86 0H110L88 49L111 100H86L71 59H66V100H45V59H40L25 100H0L23 49Z'],
  И: [72, 'M0 0H21V59L48 0H72V100H51V41L24 100H0Z'],
  Г: [58, 'M0 0H58V20H23V100H0Z'],
  У: [73, 'M0 0H24L38 48L49 0H73L47 82Q42 100 24 100H7V81H19Q25 81 27 74Z'],
  Л: [76, 'M0 81H3Q10 81 11 68L14 0H76V100H54V20H34L32 71Q31 100 10 100H0Z'],
  C: [64, 'M64 39H42V30Q42 18 32 18T22 30V70Q22 82 32 82T42 70V60H64V70Q64 101 32 101T0 70V30Q0 -1 32 -1T64 30Z'],
  H: [66, 'M0 0H22V40H44V0H66V100H44V59H22V100H0Z'],
  I: [22, 'M0 0H22V100H0Z'],
  R: [66, 'M0 0H33Q64 0 64 28V33Q64 52 50 58L66 100H42L29 63H22V100H0ZM22 18V46H31Q42 46 42 34V30Q42 18 31 18Z'],
  O: [67, 'M0 31Q0 -1 33.5 -1T67 31V69Q67 101 33.5 101T0 69ZM22 31V69Q22 82 33.5 82T45 69V31Q45 18 33.5 18T22 31Z'],
  N: [68, 'M0 0H22L48 56V0H68V100H47L20 42V100H0Z'],
  A: [78, 'M0 100 25 0H53L78 100H55L51 82H27L23 100ZM31 63H47L39 26Z'],
  V: [73, 'M0 0H23L37 70 51 0H73L49 100H24Z'],
  L: [60, 'M0 0H22V80H60V100H0Z'],
  F: [65, 'M0 0H65V19H23V42H59V61H23V100H0Z'],
  E: [58, 'M0 0H58V19H22V40H54V59H22V81H58V100H0Z'],
  T: [69, 'M0 0H69V20H46V100H23V20H0Z'],
  D: [66, 'M0 0H32Q66 0 66 31V69Q66 100 32 100H0ZM22 19V81H32Q44 81 44 68V32Q44 19 32 19Z'],
  '9': [82, 'M6 95 11 76Q21 82 35 82Q56 82 59 57Q48 66 33 66C10 66 0 52 0 34Q0 -1 40 -1Q82 -1 82 45Q82 101 35 101Q16 101 6 95ZM23 33Q23 49 40 49T57 33Q57 17 40 17T23 33Z'],
  '6': [82, 'M76 5 71 24Q61 18 47 18Q26 18 23 43Q34 34 49 34C72 34 82 48 82 66Q82 101 42 101Q0 101 0 55Q0 -1 47 -1Q66 -1 76 5ZM59 67Q59 51 42 51T25 67Q25 83 42 83T59 67Z'],
  G: [88, 'M85 9 75 28Q64 19 50 19Q24 19 24 50Q24 81 50 81Q59 81 66 78V62H47V44H88V91Q70 101 49 101Q0 101 0 50Q0 -1 50 -1Q70 -1 85 9Z'],
  '3': [74, 'M3 6Q16 -1 35 -1Q71 -1 71 25Q71 42 56 48Q74 53 74 71Q74 101 34 101Q13 101 0 94L5 75Q18 81 32 81Q50 81 50 69Q50 58 34 58H20V40H33Q48 40 48 29Q48 19 33 19Q20 19 7 25Z'],
  '7': [82, 'M0 0H82V19L36 100H9L55 21H0Z'],
  '5': [75, 'M6 0H73V20H25L24 36H38Q75 36 75 67Q75 101 34 101H0V80H35Q51 80 51 68Q51 56 36 56H2Z'],
  '0': [87, 'M0 50Q0 -1 43.5 -1T87 50Q87 101 43.5 101T0 50ZM25 50Q25 81 43.5 81T62 50Q62 19 43.5 19T25 50Z'],
  S: [81, 'M81 0V21H36Q25 21 25 30Q25 39 36 39H48Q81 39 81 69Q81 100 46 100H0V79H44Q56 79 56 69Q56 60 44 60H33Q0 60 0 31Q0 0 35 0Z'],
  '911': [272, 'M0 100V75H113V62H20Q0 62 0 42V20Q0 0 20 0H124Q143 0 143 17L166 0H195V17L218 0H247V100H216V32L195 47V100H164V32L144 47V80Q144 100 124 100ZM31 24V39H113V24Z'],
  bars: [90, 'M0 0H28V100H0ZM35 0H55V100H35ZM62 0H75V100H62ZM82 0H90V100H82Z'],
  ma: [133, 'M0 100 53 0H87L133 100H102L69 25 49 63H79L90 84H38L30 100Z'],
  mm: [138, 'M0 100V0H45L69 65 93 0H138V100H109V28L83 100H54L28 28V100Z'],
  mg: [123, 'M37 0H123V25H40Q30 25 30 35V65Q30 75 40 75H94V62H57V40H123V100H37Q0 100 0 68V32Q0 0 37 0Z']
}

const grain = document.createElement('canvas')
grain.width = 512
grain.height = 1
const stripe = grain.getContext('2d')!
for (let x = 0; x < grain.width; x++) {
  stripe.fillStyle = x % 2 ? '#0707070a' : '#ffffff0a'
  stripe.fillRect(x, 0, .4 + .4 * Math.sin(x * 5), 1)
}

function bevel(context: CanvasRenderingContext2D, width: number, path: Path2D, metal: string[], position: number) {
  function gradient(colors: string[], x: number, y: number, height: number) {
    const paint = context.createLinearGradient(0, y, x, height)
    colors.forEach((value, i) => paint.addColorStop(i / (colors.length - 1), value))
    return paint
  }

  const [shine, gold, mid, deep, black, rim] = metal
  const side = gradient([gold, '#433f3c', '#14171b', black, '#272629', '#101114', '#07090a'], 3, -5, 106)
  context.lineJoin = 'round'
  context.fillStyle = side
  context.lineWidth = 0.8
  context.strokeStyle = side
  for (let layer = 4; layer > 0; layer--) {
    context.save()
    context.translate(-position * layer * 1.56, layer * 0.64)
    context.fill(path, 'evenodd')
    context.restore()
  }

  context.lineWidth = .75
  context.strokeStyle = gradient(['#f8f8ff', rim, shine, '#49454b', deep, rim], -16, 0, 98)
  context.stroke(path)
  context.fillStyle = gradient([shine, gold, mid, deep, black], -8 * position, -11 - 22 * position ** 2, 109 - 17 * position ** 2)
  context.fill(path, 'evenodd')
  context.save()
  context.clip(path, 'evenodd')
  context.lineWidth = .85
  context.strokeStyle = gradient(['#ffffffcf', '#ffedca66', '#fff0', '#0006', '#fff6'], 25, 0, 98)
  context.stroke(path)
  const hotspot = width * (.55 - position * .42)
  const light = context.createRadialGradient(hotspot, -8, 0, hotspot, -8, 57)
  light.addColorStop(0, '#fff7de50')
  light.addColorStop(1, '#fff1db00')
  context.fillStyle = light
  context.fillRect(-2, -2, width + 4, 110)
  context.fillStyle = gradient(['#0003', '#0000', '#ffffff13', '#0001', '#fff0', '#0003'], width, 0, 4)
  context.fillRect(-2, -2, width + 4, 110)
  context.drawImage(grain, 0, 0, width, 102)
  context.restore()
}

export function lettering(car: Car) {
  const tokens = car.id === 'amg' ? ['bars', 'ma', 'mm', 'mg'] : car.sign.match(/911|./g)!
  const gap = car.id === 'chiron' ? 10 : 8
  const width = tokens.reduce((sum, char) => sum + (glyphs[char]?.[0] ?? 19) + gap, -gap)
  const slant = car.id === 'amg' ? 40 : ['svj', '765lt', 'lada'].includes(car.id) ? 18 : 0
  const resolution = Math.min(7, Math.max(3, Math.ceil(window.innerWidth * window.devicePixelRatio / width)))
  const sign = document.createElement('div')
  sign.className = 'sign'
  const reflection = document.createElement('div')
  reflection.className = 'mirror-sign'
  let left = 0
  for (const token of tokens) {
    if (token === ' ') {
      left += 19 + gap
      continue
    }
    const [advance, shape] = glyphs[token]
    const canvas = document.createElement('canvas')
    canvas.width = (advance + 26 + slant) * resolution
    canvas.height = 130 * resolution
    canvas.style.left = (left - 13) / (width + slant) * 100 + '%'
    canvas.style.width = (advance + 26 + slant) / (width + slant) * 100 + '%'
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!
    ctx.scale(resolution, resolution)
    ctx.transform(1, 0, -slant / 100, 1, 13 + slant, 12)
    const path = new Path2D(shape)
    bevel(ctx, advance, path, car.metal, (left + advance / 2) / width * 2 - 1)
    sign.append(canvas)
    const mirror = canvas.cloneNode() as HTMLCanvasElement
    mirror.width = Math.round(canvas.width / 3)
    mirror.height = Math.round(canvas.height / 3)
    const echo = mirror.getContext('2d', { willReadFrequently: true })!
    echo.filter = 'blur(1px)'
    echo.drawImage(canvas, 0, 0, mirror.width, mirror.height)
    echo.filter = 'none'
    echo.globalCompositeOperation = 'destination-in'
    const fade = echo.createLinearGradient(0, 0, 0, mirror.height)
    fade.addColorStop(.31, '#0000')
    fade.addColorStop(1, '#000')
    echo.fillStyle = fade
    echo.fillRect(0, 0, mirror.width, mirror.height)
    ctx.globalCompositeOperation = 'destination-over'
    ctx.fillStyle = '#0c0d0e'
    ctx.shadowColor = car.light ? '#24170855' : '#000c'
    ctx.shadowOffsetY = 3.6 * resolution
    ctx.shadowBlur = 5 * resolution
    ctx.fill(path, 'evenodd')
    reflection.append(mirror)
    left += advance + gap
  }
  return { sign, reflection }
}
