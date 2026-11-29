import { easeInOut, keyframes } from './motion.js'
import type { KeyframeStop, Point } from './motion.js'
import { ARRAY } from './array-ring.js'
import type { ArrayCenter } from './array-ring.js'
import { FIRE, frame, hovering } from './scene-parts.js'
import type { FormationParts } from './scene-parts.js'

// Chu Tước Liên Hoa Trận (Vermilion Bird Lotus Array): eight fire swords open over the array like lotus petals (a long outer
// ring and a short inner one) and the whole flower breathes. One petal at a time then takes a
// run: it leans into the turn, sweeps out along an arc across the sky, and blooms back in place.
const PETAL_COUNT = 8
const OUTER = { radius: 62, scale: 0.26 }
const INNER = { radius: 46, scale: 0.2 }
const CYCLE_SECONDS = 26
const BREATH_SECONDS = 4.4
// Short runs, so no petal reaches the moon above.
const ARC_LENGTH = 130
const ARC_BULGE = 70
const ARC_SAMPLES = 12
const HOLD_END = 48
const SWEEP_START = 50
const SWEEP_END = 82
const FADE_OUT_AT = 78
const REGROW_AT = 83

const arcPoint = (progress: number): Point => ({
  x: ARC_LENGTH * progress,
  y: -ARC_BULGE * Math.sin(Math.PI * progress),
})

/** The petal's run in its own frame (+x points away from the moon): wait, lean in, arc out, fade, regrow. */
const sweepStops = (): KeyframeStop[] => {
  const rest = { x: 0, y: 0, heading: 0, scale: 1, opacity: 1 }
  const arc = Array.from({ length: ARC_SAMPLES + 1 }, (_, step) => {
    const progress = step / ARC_SAMPLES
    const point = arcPoint(easeInOut(progress))
    const ahead = arcPoint(easeInOut(Math.min(1, progress + 0.04)))
    const heading = (Math.atan2(ahead.y - point.y, ahead.x - point.x) * 180) / Math.PI

    const at = SWEEP_START + (SWEEP_END - SWEEP_START) * progress

    return { at, pose: { x: point.x, y: point.y, heading, scale: 1, opacity: at >= FADE_OUT_AT ? 0 : 1 } }
  })

  return [
    { at: 0, pose: rest },
    { at: HOLD_END, pose: rest },
    ...arc,
    { at: REGROW_AT, pose: { ...rest, scale: 0.6, opacity: 0 } },
    { at: 100, pose: rest },
  ]
}

const petal = (index: number): string => {
  const layer = index % 2 === 0 ? OUTER : INNER
  const degrees = (360 / PETAL_COUNT) * index
  // Odd petals mirror, so their arcs curve the other way.
  const flip = index % 2 === 0 ? 1 : -1

  return `<g transform="rotate(${degrees}) translate(${layer.radius} 0) scale(1 ${flip})"><g class="hl-${index}">${hovering(FIRE, index, layer.scale)}</g></g>`
}

export const vermilionLotusParts = (center: ArrayCenter = ARRAY): FormationParts => {
  const petals = Array.from({ length: PETAL_COUNT }, (_, index) => petal(index)).join('')
  const body = `<g transform="translate(${center.x} ${center.y})"><g class="hl-breathe">${petals}</g></g>`
  const delays = Array.from(
    { length: PETAL_COUNT },
    (_, index) => `.hl-${index} { animation: hl-sweep ${CYCLE_SECONDS}s linear infinite; animation-delay: -${((index * CYCLE_SECONDS) / PETAL_COUNT).toFixed(2)}s; }`,
  ).join('\n  ')
  const css = `
  ${delays}
  .hl-breathe { animation: hl-breathe ${BREATH_SECONDS}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes hl-breathe { from { transform: scale(0.92); } to { transform: scale(1.1); } }
  ${keyframes('hl-sweep', sweepStops())}`

  return { body, css }
}

/** The whole night-sea scene around this formation. */
export const vermilionLotus = (): string => frame(vermilionLotusParts())
