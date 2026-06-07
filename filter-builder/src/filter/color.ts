import type { RGBA } from '../types'

const clamp = (n: number, min: number, max: number) =>
  Math.max(min, Math.min(max, Math.round(n)))

export const rgba = (r: number, g: number, b: number, a = 255): RGBA => ({
  r: clamp(r, 0, 255),
  g: clamp(g, 0, 255),
  b: clamp(b, 0, 255),
  a: clamp(a, 0, 255),
})

const hex2 = (n: number) => clamp(n, 0, 255).toString(16).padStart(2, '0')

// For <input type="color"> which only understands #rrggbb (no alpha).
export const rgbaToHex = ({ r, g, b }: RGBA): string =>
  `#${hex2(r)}${hex2(g)}${hex2(b)}`

export const hexToRgba = (hex: string, a: number): RGBA => {
  const h = hex.replace('#', '')
  return rgba(
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
    a,
  )
}

// For CSS in the live preview, including alpha.
export const rgbaToCss = ({ r, g, b, a }: RGBA): string =>
  `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(3)})`
