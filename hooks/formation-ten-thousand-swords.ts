import { ARRAY } from './array-ring.js'
import type { ArrayCenter } from './array-ring.js'
import { easeInOut, keyframes, onCircle, posesAlong, spread } from './motion.js'
import type { Point } from './motion.js'
import { FIRE, frame, GOLD, JADE, VIOLET, hovering } from './scene-parts.js'
import type { FormationParts } from './scene-parts.js'
import type { SwordColor } from './scene-parts.js'

// Vạn Kiếm Quy Tông (Ten Thousand Swords Return to Origin): twenty-four swords of four colours fall into the array on spirals, whirl
// together at its heart, then fly apart. All share one path; each starts at its own angle and
// time, so the vortex is always fed from every side at once.
const SWORD_COUNT = 24
const COLORS: readonly SwordColor[] = [JADE, VIOLET, FIRE, GOLD]
const CYCLE_SECONDS = 28
const GOLDEN_ANGLE_DEGREES = 137.5
const START_RADIUS = 150
const CORE_RADIUS = 24
const SPIRAL_TURNS = 1.4
const WHIRL_TURNS = 0.7
const SPIRAL_SAMPLES = 24
const WHIRL_SAMPLES = 6
const SCATTER_SAMPLES = 8
const SCATTER_RADIUS = 160
const WHIRL_STARTS_AT = 68
const SCATTER_STARTS_AT = 80
const APPEAR_BY = 6

/** The shared flight in the sword's own polar frame: inward spiral, tight whirl, outward scatter. */
const flightPoints = (): { points: Point[]; opacities: number[] } => {
  const points: Point[] = []
  const opacities: number[] = []
  const add = (radius: number, degrees: number, opacity: number) => {
    points.push(onCircle(radius, degrees))
    opacities.push(opacity)
  }
  for (let step = 0; step <= SPIRAL_SAMPLES; step++) {
    const progress = step / SPIRAL_SAMPLES
    const radius = CORE_RADIUS + (START_RADIUS - CORE_RADIUS) * (1 - easeInOut(progress) ** 0.8)
    add(radius, -360 * SPIRAL_TURNS * progress, Math.min(1, progress * (100 / APPEAR_BY) * (WHIRL_STARTS_AT / 100)))
  }
  for (let step = 1; step <= WHIRL_SAMPLES; step++) {
    add(CORE_RADIUS, -360 * (SPIRAL_TURNS + (WHIRL_TURNS * step) / WHIRL_SAMPLES), 1)
  }
  for (let step = 1; step <= SCATTER_SAMPLES; step++) {
    const progress = step / SCATTER_SAMPLES
    add(
      CORE_RADIUS + (SCATTER_RADIUS - CORE_RADIUS) * progress ** 2,
      -360 * (SPIRAL_TURNS + WHIRL_TURNS + 0.25 * progress),
      1 - progress,
    )
  }

  return { points, opacities }
}

const stopsAt = (): number[] => [
  ...Array.from({ length: SPIRAL_SAMPLES + 1 }, (_, step) => (WHIRL_STARTS_AT * step) / SPIRAL_SAMPLES),
  ...Array.from({ length: WHIRL_SAMPLES }, (_, step) => WHIRL_STARTS_AT + ((SCATTER_STARTS_AT - WHIRL_STARTS_AT) * (step + 1)) / WHIRL_SAMPLES),
  ...Array.from({ length: SCATTER_SAMPLES }, (_, step) => SCATTER_STARTS_AT + ((100 - SCATTER_STARTS_AT) * (step + 1)) / SCATTER_SAMPLES),
]

export const tenThousandSwordsParts = (center: ArrayCenter = ARRAY): FormationParts => {
  const { points, opacities } = flightPoints()
  const poses = posesAlong(points, index => ({ opacity: opacities[index] ?? 1 }))
  const times = stopsAt()
  const stops = spread(poses).map((stop, index) => ({ ...stop, at: times[index] ?? stop.at }))
  const swords = Array.from({ length: SWORD_COUNT }, (_, index) => {
    const color = COLORS[index % COLORS.length] ?? JADE
    // 19px to 42px long; the small ones read as farther away.
    const size = 0.12 + ((index * 7) % 10) * 0.016

    return `<g transform="rotate(${((index * GOLDEN_ANGLE_DEGREES) % 360).toFixed(1)})"><g class="vk-${index}">${hovering(color, index, size)}</g></g>`
  }).join('')
  const body = `<g transform="translate(${center.x} ${center.y})">${swords}</g>`
  const delays = Array.from(
    { length: SWORD_COUNT },
    (_, index) => `.vk-${index} { animation: vk-flight ${CYCLE_SECONDS}s linear infinite; animation-delay: -${((index * CYCLE_SECONDS) / SWORD_COUNT).toFixed(2)}s; }`,
  ).join('\n  ')

  return { body, css: `\n  ${delays}\n  ${keyframes('vk-flight', stops)}` }
}

/** The whole night-sea scene around this formation. */
export const tenThousandSwords = (): string => frame(tenThousandSwordsParts())
