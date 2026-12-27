export const reduced = matchMedia('(prefers-reduced-motion: reduce)')
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const range = (x: number, from: number, to: number) => clamp((x - from) / (to - from))
export const smooth = (x: number) => x * x * (3 - 2 * x)
export const brake = (x: number) => 1 - (1 - x) ** 3
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
