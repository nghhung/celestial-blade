// Branched lightning for the distant tribulation storms. The jitter is fixed arithmetic, so a bolt
// is the same shape on every load.

export type Point = { x: number; y: number }
export type Bolt = { main: string; branches: string }

const MAIN_SEGMENTS = 10
const MAIN_JITTER = 24
const BRANCH_AT = [2, 4, 6, 8]
const BRANCH_SEGMENTS = 3
const BRANCH_SPREAD = 70

const fmt = (point: Point): string => `${point.x.toFixed(0)} ${point.y.toFixed(0)}`

/** A jagged line from `from` to `to`, kinked sideways by a fixed pattern that depends on `seed`. */
const jagged = (from: Point, to: Point, segments: number, jitter: number, seed: number): Point[] => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const normal = { x: -dy / length, y: dx / length }

  return Array.from({ length: segments + 1 }, (_, step) => {
    if (step === 0) return from
    if (step === segments) return to
    const kink = (((seed * 11 + step * 7) % 9) - 4) / 4

    return {
      x: from.x + (dx * step) / segments + normal.x * kink * jitter,
      y: from.y + (dy * step) / segments + normal.y * kink * jitter,
    }
  })
}

const asPath = (points: readonly Point[]): string => points.map((point, index) => `${index === 0 ? 'M' : 'L'}${fmt(point)}`).join('')

/** One bolt across the sky with side branches that fork off and fade out. */
export const branchedBolt = (from: Point, to: Point, seed: number): Bolt => {
  const spine = jagged(from, to, MAIN_SEGMENTS, MAIN_JITTER, seed)
  const branches = BRANCH_AT.map((at, index) => {
    const start = spine[at] ?? from
    const side = (index + seed) % 2 === 0 ? 1 : -1
    const end = { x: start.x + (to.x - from.x) * 0.12, y: start.y + side * (BRANCH_SPREAD - index * 8) }

    return asPath(jagged(start, end, BRANCH_SEGMENTS, 12, seed + index + 3))
  }).join('')

  return { main: asPath(spine), branches }
}

/** Keyframes for a strike: two quick soft beats of the glow (peaking at `peak`) that fade out slowly, and a bolt that shows on both beats. */
export const stormFlashCss = (peak: number, suffix = ''): string =>
  `@keyframes glow-flash${suffix} { 0% { opacity: 0; } 1% { opacity: ${peak}; } 2.6% { opacity: 0.2; } 4.2% { opacity: ${(peak * 0.93).toFixed(2)}; } 12% { opacity: 0.15; } 20% { opacity: 0; } 100% { opacity: 0; } }
  @keyframes bolt-flash${suffix} { 0% { opacity: 0; } 1% { opacity: 1; } 2.6% { opacity: 0.1; } 4.2% { opacity: 0.85; } 7% { opacity: 0; } 100% { opacity: 0; } }`
