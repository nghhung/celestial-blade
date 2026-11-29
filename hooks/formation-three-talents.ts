import { ARRAY } from './array-ring.js'
import type { ArrayCenter } from './array-ring.js'
import { keyframes, posesAlong, spread } from './motion.js'
import type { Point } from './motion.js'
import { frame, hovering, JADE } from './scene-parts.js'
import type { FormationParts } from './scene-parts.js'

// Tam Tài Kiếm Trận (Three Talents Sword Array): three jade swords chase each other round one tilted ellipse, a third of a lap
// apart. They grow and brighten on the near side and shrink and dim on the far side, which reads as
// depth, and each tip follows the flight line.
const SWORD_COUNT = 3
const SAMPLES = 48
const RADIUS_X = 125
const RADIUS_Y = 52
// A blade is about 160 local units, so this makes each about 35px long before the depth scaling.
const SWORD_SCALE = 0.22
const TILT_DEGREES = -18
const LAP_SECONDS = 24
const NEAR_SCALE_GAIN = 0.45
const FAR_SCALE = 0.8
const FAR_OPACITY = 0.55

const orbitPoint = (turn: number): Point => {
  const angle = 2 * Math.PI * turn
  const tilt = (TILT_DEGREES * Math.PI) / 180
  const x = RADIUS_X * Math.cos(angle)
  const y = RADIUS_Y * Math.sin(angle)

  return { x: x * Math.cos(tilt) - y * Math.sin(tilt), y: x * Math.sin(tilt) + y * Math.cos(tilt) }
}

export const threeTalentsParts = (center: ArrayCenter = ARRAY): FormationParts => {
  const points = Array.from({ length: SAMPLES + 1 }, (_, step) => orbitPoint(step / SAMPLES))
  // Lower on screen (sin positive) is nearer.
  const nearness = (step: number): number => (Math.sin((2 * Math.PI * step) / SAMPLES) + 1) / 2
  const poses = posesAlong(points, step => ({
    scale: FAR_SCALE + NEAR_SCALE_GAIN * nearness(step),
    opacity: FAR_OPACITY + (1 - FAR_OPACITY) * nearness(step),
  }))
  const body = `<g transform="translate(${center.x} ${center.y})">${Array.from(
    { length: SWORD_COUNT },
    (_, index) => `<g class="tp-${index}">${hovering(JADE, index, SWORD_SCALE)}</g>`,
  ).join('')}</g>`
  const css = `${Array.from(
    { length: SWORD_COUNT },
    (_, index) => `.tp-${index} { animation: tp-orbit ${LAP_SECONDS}s linear infinite; animation-delay: -${(index * LAP_SECONDS) / SWORD_COUNT}s; }`,
  ).join('\n  ')}\n  ${keyframes('tp-orbit', spread(poses))}`

  return { body, css: `\n  ${css}` }
}

/** The whole night-sea scene around this formation. */
export const threeTalents = (): string => frame(threeTalentsParts())
