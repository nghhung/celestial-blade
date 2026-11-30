import { keyframes, posesAlong, spread } from './motion.js'
import type { Point } from './motion.js'
import type { SkyLayer } from './sky-layer.js'

// Kim Long (Golden Dragon): a golden Eastern dragon drawn as ONE continuous tapering shape along a sine-wave
// spine, painted with a gold gradient and a glow. Head held high with deer antlers and fluttering
// whiskers, a flame mane down the neck, four clawed legs half hidden in puffs of cloud. It flies
// once across the sky in an arc that rises over the moon.
const LENGTH = 520
const BODY_SAMPLES = 60
const WAVE_AMPLITUDE = 34
const WAVE_CYCLES = 1.7
const WAVE_PHASE = 0.4
const HEAD_LIFT = 44
const NECK_HALF_WIDTH = 15
const TAIL_HALF_WIDTH = 1.4
const DRAGON_SCALE = 0.4
const CROSS_SECONDS = 36
const CROSS_DELAY = -9
const PATH_SAMPLES = 36
const PATH_START_X = 600
const PATH_SPAN_X = 1200
const PATH_BASE_Y = 330
const PATH_ARC_RISE = 230
const PATH_WOBBLE = 36
const FADE_STEPS = 2
const MANE_END = 0.5
const LEG_POSITIONS = [0.22, 0.3, 0.62, 0.7]

type Spine = { centre: Point; normal: Point; tangent: Point; half: number }

const centreAt = (t: number): Point => ({
  x: -t * LENGTH,
  y: WAVE_AMPLITUDE * Math.sin(2 * Math.PI * WAVE_CYCLES * t + WAVE_PHASE) * Math.min(1, t * 4) - HEAD_LIFT * (1 - t) ** 3,
})

/** The spine at t (0 at the head, 1 at the tail tip): position, unit tangent toward the tail, dorsal normal and half-width. */
const spineAt = (t: number): Spine => {
  const before = centreAt(Math.max(0, t - 0.005))
  const after = centreAt(Math.min(1, t + 0.005))
  const length = Math.hypot(after.x - before.x, after.y - before.y)
  const tangent = { x: (after.x - before.x) / length, y: (after.y - before.y) / length }

  return {
    centre: centreAt(t),
    tangent,
    normal: { x: -tangent.y, y: tangent.x },
    half: TAIL_HALF_WIDTH + (NECK_HALF_WIDTH - TAIL_HALF_WIDTH) * (1 - t) ** 0.7,
  }
}

const fmt = (point: Point): string => `${point.x.toFixed(1)} ${point.y.toFixed(1)}`
const offset = (spine: Spine, side: number): Point => ({
  x: spine.centre.x + spine.normal.x * spine.half * side,
  y: spine.centre.y + spine.normal.y * spine.half * side,
})

const bodyShape = (): { fill: string; spine: string } => {
  const samples = Array.from({ length: BODY_SAMPLES + 1 }, (_, step) => spineAt(step / BODY_SAMPLES))
  const back = samples.map(sample => offset(sample, 1))
  const belly = samples.map(sample => offset(sample, -1)).reverse()
  const outline = [...back, ...belly].map((point, index) => `${index === 0 ? 'M' : 'L'}${fmt(point)}`).join('')

  return { fill: `${outline}Z`, spine: samples.map((sample, index) => `${index === 0 ? 'M' : 'L'}${fmt(sample.centre)}`).join('') }
}

/** A small flame on the dragon's back at t, leaning toward the tail. */
const flame = (t: number): string => {
  const spine = spineAt(t)
  const size = 22 * (1 - t / (MANE_END + 0.1))
  const base = offset(spine, 1)
  const front = { x: base.x - spine.tangent.x * 7, y: base.y - spine.tangent.y * 7 }
  const rear = { x: base.x + spine.tangent.x * 7, y: base.y + spine.tangent.y * 7 }
  const tip = { x: base.x + spine.normal.x * size + spine.tangent.x * size * 0.5, y: base.y + spine.normal.y * size + spine.tangent.y * size * 0.5 }
  const lean = { x: front.x + spine.normal.x * size * 0.6, y: front.y + spine.normal.y * size * 0.6 }

  return `<path d="M${fmt(front)} Q${fmt(lean)} ${fmt(tip)} Q${fmt({ x: rear.x + spine.normal.x * size * 0.3, y: rear.y + spine.normal.y * size * 0.3 })} ${fmt(rear)} Z" fill="#fb923c" opacity="0.85"/>`
}

const mane = (): string =>
  Array.from({ length: 8 }, (_, index) => flame(0.05 + index * ((MANE_END - 0.05) / 7))).join('')

/** A clawed leg hanging from the belly at t, with a puff of cloud over its foot. */
const leg = (t: number, index: number): string => {
  const spine = spineAt(t)
  const root = offset(spine, -1)
  const lean = index % 2 === 0 ? 1 : -1

  return `<g transform="translate(${root.x.toFixed(1)} ${root.y.toFixed(1)})">
    <path d="M0 0 Q${10 * lean} 14 ${6 * lean} 28" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M${6 * lean} 28 l${9 * lean} 7 M${6 * lean} 28 l${1 * lean} 11 M${6 * lean} 28 l${-8 * lean} 8" fill="none" stroke="#fde047" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse class="puff" cx="${6 * lean}" cy="32" rx="36" ry="11" fill="url(#cloud)" opacity="0.55"/>
  </g>`
}

const ANTLER = `
  <path d="M2 -9 Q-8 -34 -26 -46 M-8 -28 Q-6 -44 -14 -54 M-18 -40 Q-14 -54 -26 -62 M-22 -44 Q-34 -50 -42 -46" fill="none" stroke="#fde047" stroke-width="3.2" stroke-linecap="round"/>`

const HEAD = `
  <g transform="translate(0 ${-HEAD_LIFT}) rotate(-12)">
    <path d="M-6 -6 Q-22 -16 -32 -10 Q-26 -4 -30 2 Q-16 0 -8 4 Z" fill="#fb923c" opacity="0.9"/>
    <path d="M-4 -8 Q-16 -28 -30 -26 Q-22 -18 -22 -10 Z" fill="#fde047" opacity="0.85"/>
    ${ANTLER}
    <g transform="translate(9 -1) scale(0.85)" opacity="0.8">${ANTLER}</g>
    <path d="M-6 -8 Q10 -14 28 -8 Q40 -4 42 2 Q36 6 26 6 L12 10 Q2 10 -6 4 Z" fill="url(#dragon-gold)" stroke="#fffbeb" stroke-width="1"/>
    <path d="M28 -8 Q36 -13 41 -8" fill="none" stroke="#fffbeb" stroke-width="1.2"/>
    <path d="M14 2 Q28 5 40 1" fill="none" stroke="#854d0e" stroke-width="1.2"/>
    <path d="M30 4 l2 5 l2 -5" fill="#fffbeb"/>
    <circle cx="12" cy="-3" r="2.6" fill="#7c2d12"/><circle cx="12.8" cy="-3.8" r="0.8" fill="#fffbeb"/>
    <g transform="translate(40 0)"><g class="whisk" style="animation-delay:-0.4s"><path d="M0 0 C18 10 26 -8 48 4 S68 16 88 4" fill="none" stroke="#fde68a" stroke-width="2" stroke-linecap="round" opacity="0.9"/></g></g>
    <g transform="translate(38 3)"><g class="whisk" style="animation-delay:-1.3s"><path d="M0 0 C16 22 32 10 52 24 S74 30 92 20" fill="none" stroke="#fde68a" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/></g></g>
  </g>`

export const goldenDragon = (): SkyLayer => {
  const body = bodyShape()
  const points = Array.from({ length: PATH_SAMPLES + 1 }, (_, step) => {
    const progress = step / PATH_SAMPLES

    return {
      x: PATH_START_X + PATH_SPAN_X * progress,
      y: PATH_BASE_Y - PATH_ARC_RISE * Math.sin(Math.PI * progress) + PATH_WOBBLE * Math.sin(4 * Math.PI * progress),
    }
  })
  const poses = posesAlong(points, step => ({
    opacity: step < FADE_STEPS ? step / FADE_STEPS : step > PATH_SAMPLES - FADE_STEPS ? (PATH_SAMPLES - step) / FADE_STEPS : 1,
  }))
  const legs = LEG_POSITIONS.map(leg).join('')

  return {
    defs: `
  <linearGradient id="dragon-gold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${-LENGTH}" y2="0">
    <stop offset="0" stop-color="#fde047"/>
    <stop offset="1" stop-color="#eab308"/>
  </linearGradient>`,
    markup: `<g class="dragon"><g transform="scale(${DRAGON_SCALE})">
    <path d="${body.fill}" fill="none" stroke="#f59e0b" stroke-width="34" stroke-linejoin="round" opacity="0.14"/>
    <path d="${body.fill}" fill="none" stroke="#fde047" stroke-width="14" stroke-linejoin="round" opacity="0.45"/>
    ${legs}
    ${mane()}
    <path d="${body.fill}" fill="url(#dragon-gold)" stroke="#fffbeb" stroke-width="1" stroke-linejoin="round"/>
    <path class="shimmer" d="${body.spine}" fill="none" stroke="#fff7c2" stroke-width="2" stroke-dasharray="3 10" stroke-linecap="round" opacity="0.7"/>
    ${HEAD}
  </g></g>`,
    css: `
  .dragon { animation: dragon-cross ${CROSS_SECONDS}s linear infinite; animation-delay: ${CROSS_DELAY}s; }
  ${keyframes('dragon-cross', spread(poses))}
  .shimmer { animation: shimmer 2.6s linear infinite; }
  @keyframes shimmer { to { stroke-dashoffset: -26; } }
  .whisk { animation: whisk 2.1s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes whisk { from { transform: rotate(-6deg); } to { transform: rotate(7deg); } }
  .puff { animation: puff 4.6s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes puff { from { opacity: 0.3; } to { opacity: 0.65; } }`,
  }
}
