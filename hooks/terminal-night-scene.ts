// The night scene the terminal draws above the prompt: a gradient sky, a pulsing golden moon and petals drifting past it.
// It is a Raster (a grid of [character, foreground, background] cells) repainted with $.ui.blit, so a frame costs no redraw
// of the rest of the screen. Positions come from the clock, so there is no per-frame state to keep.

const DEFAULT_COLOR = 0x01000000
const MOON_GLYPH = 0x25cf
// ✿ ❀ · ˚
const PETAL_GLYPHS = [0x273f, 0x2740, 0xb7, 0x2da] as const
const PETAL_COLORS = [0x7dd3fc, 0xe9d5ff, 0xfde68a, 0x99f6e4, 0xc4b5fd] as const
const SKY_ROWS = [0x070f18, 0x0a1622, 0x0f1e2b, 0x15284a] as const
const MOON_CORE = 0xfff3c4
const MOON_GLOW_RGB = [0xf6, 0xcf, 0x6a] as const
const MOON_FROM_RIGHT = 6
const MOON_REACH = 4.5
const PETAL_SPACING = 6
const SWAY_COLUMNS = 0.9
const PULSE_SECONDS = 5

type Petal = { column: number; row: number; fall: number; drift: number; phase: number; glyph: number; color: number }

/** A small deterministic sequence, so the petals start in the same places on every build. */
const sequence = (seed: number): (() => number) => {
  let state = seed

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296

    return state / 4294967296
  }
}

const makePetals = (columns: number, rows: number): Petal[] => {
  const random = sequence(2603)

  return Array.from({ length: Math.max(4, Math.floor(columns / PETAL_SPACING)) }, (_, index) => ({
    column: random() * columns,
    row: random() * (rows + 1),
    fall: 0.9 + random() * 1.1,
    drift: 3 + random() * 4,
    phase: random() * Math.PI * 2,
    glyph: PETAL_GLYPHS[index % PETAL_GLYPHS.length] ?? 0xb7,
    color: PETAL_COLORS[index % PETAL_COLORS.length] ?? 0x7dd3fc,
  }))
}

const wrap = (value: number, size: number): number => ((value % size) + size) % size

/** The sky colour of a cell blended toward the moon's gold by `amount` (0 to 1). */
const glowed = (sky: number, amount: number): number => {
  const channel = (shift: number, glow: number): number => {
    const base = (sky >> shift) & 0xff

    return Math.round(base + (glow - base) * amount)
  }

  return (channel(16, MOON_GLOW_RGB[0]) << 16) | (channel(8, MOON_GLOW_RGB[1]) << 8) | channel(0, MOON_GLOW_RGB[2])
}

const encode = (words: Uint32Array): string => {
  const bytes = new Uint8Array(words.buffer)
  let binary = ''

  for (let at = 0; at < bytes.length; at += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(at, at + 0x8000))
  }

  return btoa(binary)
}

/** A frame source for a scene `columns` wide and `rows` tall: each call paints the cells for the current moment. */
export const createNightScene = (columns: number, rows: number): (() => string) => {
  const petals = makePetals(columns, rows)
  const moonColumn = columns - MOON_FROM_RIGHT
  const moonRow = Math.min(1, rows - 1)

  return () => {
    const seconds = Date.now() / 1000
    const pulse = 0.75 + 0.25 * Math.sin((seconds * 2 * Math.PI) / PULSE_SECONDS)
    const words = new Uint32Array(columns * rows * 3)

    for (let row = 0; row < rows; row++) {
      const sky = SKY_ROWS[Math.min(row, SKY_ROWS.length - 1)] ?? SKY_ROWS[0]

      for (let column = 0; column < columns; column++) {
        const reach = Math.hypot((column - moonColumn) / 2, row - moonRow)
        const amount = Math.max(0, 1 - reach / MOON_REACH) * 0.55 * pulse
        const at = (row * columns + column) * 3

        words[at] = 0x20
        words[at + 1] = DEFAULT_COLOR
        words[at + 2] = glowed(sky, amount)
      }
    }
    const moonAt = (moonRow * columns + moonColumn) * 3

    words[moonAt] = MOON_GLYPH
    words[moonAt + 1] = MOON_CORE

    for (const petal of petals) {
      const sway = Math.sin(seconds * 1.4 + petal.phase) * SWAY_COLUMNS
      const column = Math.floor(wrap(petal.column - seconds * petal.drift + sway, columns))
      const row = Math.floor(wrap(petal.row + seconds * petal.fall, rows + 1))

      if (row >= rows || (row === moonRow && column === moonColumn)) {
        continue
      }
      const at = (row * columns + column) * 3

      words[at] = petal.glyph
      words[at + 1] = petal.color
    }

    return encode(words)
  }
}
