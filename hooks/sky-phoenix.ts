import { keyframes, posesAlong, spread } from './motion.js'
import type { Point } from './motion.js'
import type { SkyLayer } from './sky-layer.js'

// Hỏa Phượng Hoàng (Fire Phoenix), far away: a small fire phoenix (about 90px with its tail) crossing the upper
// sky on a rising diagonal, wings beating, three thin tail feathers streaming back like ribbons of
// fire. Drawn pointing right in local units, so strokes are bold before the scale-down.
const PHOENIX_SCALE = 0.18
const CROSS_SECONDS = 40
const CROSS_DELAY = -22
const PATH_SAMPLES = 24
const PATH_START: Point = { x: 560, y: 520 }
const PATH_END: Point = { x: 1760, y: 70 }
const PATH_WOBBLE = 36
const PATH_WOBBLE_CYCLES = 1.5
const FADE_STEPS = 2
const FLAP_SECONDS = 0.8

// [x, y, radius] of embers drifting along the tail.
const EMBERS: readonly (readonly [number, number, number])[] = [
  [-80, -16, 4], [-130, 22, 3.2], [-190, -24, 4], [-250, 14, 3], [-310, 26, 3.6], [-370, -14, 3], [-420, 16, 2.8],
]

const embers = (): string =>
  EMBERS.map(
    ([x, y, radius], index) =>
      `<circle class="ember" style="animation-delay:-${(index * 0.37).toFixed(2)}s" cx="${x}" cy="${y}" r="${radius}" fill="${index % 2 === 0 ? '#fde047' : '#fb923c'}"/>`,
  ).join('')

// Three long, thin tail feathers that swing out in different waves.
const TAIL = `
  <path d="M-30 2 C-90 -26 -150 32 -230 6 S-340 -22 -440 20" fill="none" stroke="url(#fire-trail)" stroke-width="12" stroke-linecap="round"/>
  <path d="M-30 4 C-80 34 -150 -12 -230 34 S-350 40 -460 -2" fill="none" stroke="url(#fire-trail)" stroke-width="8" stroke-linecap="round"/>
  <path d="M-30 0 C-100 -10 -180 -44 -270 -14 S-370 -30 -420 -6" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`

const WING = `
  <path d="M0 0 C-8 -44 -60 -100 -150 -114 C-128 -84 -118 -62 -96 -44 C-94 -60 -80 -70 -64 -74 C-66 -56 -54 -40 -38 -24 Z" fill="url(#phoenix-wing)" stroke="#fde047" stroke-width="4" stroke-linejoin="round"/>
  <path d="M0 0 L-136 -106 M0 0 L-112 -74" stroke="#fef3c7" stroke-width="3" opacity="0.7"/>`

const BODY = `
  <path d="M-40 6 Q-30 -14 0 -14 Q26 -14 40 -4 Q26 12 0 14 Q-28 14 -40 6 Z" fill="url(#phoenix-body)"/>
  <path d="M32 -6 Q46 -18 56 -14 Q62 -12 60 -6 Q52 -2 40 4 Z" fill="#fde047"/>
  <path d="M60 -12 L78 -8 L60 -5 Z" fill="#fef3c7"/>
  <circle cx="54" cy="-11" r="2.4" fill="#7c2d12"/>
  <path d="M48 -17 Q44 -34 32 -38 Q40 -26 40 -16 Z" fill="#fb923c"/>
  <path d="M52 -17 Q56 -38 46 -48 Q46 -30 48 -16 Z" fill="#fde047"/>`

export const firePhoenix = (): SkyLayer => {
  const points = Array.from({ length: PATH_SAMPLES + 1 }, (_, step) => {
    const progress = step / PATH_SAMPLES

    return {
      x: PATH_START.x + (PATH_END.x - PATH_START.x) * progress,
      y: PATH_START.y + (PATH_END.y - PATH_START.y) * progress + PATH_WOBBLE * Math.sin(2 * Math.PI * PATH_WOBBLE_CYCLES * progress),
    }
  })
  const poses = posesAlong(points, step => ({
    opacity: step < FADE_STEPS ? step / FADE_STEPS : step > PATH_SAMPLES - FADE_STEPS ? (PATH_SAMPLES - step) / FADE_STEPS : 1,
  }))

  return {
    defs: `
  <linearGradient id="fire-trail" gradientUnits="userSpaceOnUse" x1="-30" y1="0" x2="-460" y2="0">
    <stop offset="0" stop-color="#fde047" stop-opacity="0.95"/>
    <stop offset="0.5" stop-color="#fb923c" stop-opacity="0.6"/>
    <stop offset="1" stop-color="#ef4444" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="phoenix-body" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ef4444"/>
    <stop offset="0.6" stop-color="#fb923c"/>
    <stop offset="1" stop-color="#fde047"/>
  </linearGradient>
  <linearGradient id="phoenix-wing" x1="0" y1="1" x2="0.2" y2="0">
    <stop offset="0" stop-color="#ef4444" stop-opacity="0.9"/>
    <stop offset="0.6" stop-color="#fb923c" stop-opacity="0.8"/>
    <stop offset="1" stop-color="#fde047" stop-opacity="0.55"/>
  </linearGradient>`,
    markup: `<g class="phoenix"><g transform="scale(${PHOENIX_SCALE})">
    <circle cx="-60" cy="-10" r="190" fill="url(#lantern)" opacity="0.45"/>
    ${TAIL}${embers()}
    <g transform="translate(-4 8) scale(1 -0.8)"><g class="flap">${WING}</g></g>
    ${BODY}
    <g transform="translate(-4 -8)"><g class="flap">${WING}</g></g>
  </g></g>`,
    css: `
  .phoenix { animation: phoenix-cross ${CROSS_SECONDS}s linear infinite; animation-delay: ${CROSS_DELAY}s; }
  ${keyframes('phoenix-cross', spread(poses))}
  .flap { animation: flap ${FLAP_SECONDS}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes flap { from { transform: scaleY(1); } to { transform: scaleY(0.45); } }
  .ember { animation: ember 1.8s ease-in-out infinite alternate; }
  @keyframes ember { from { opacity: 0.15; } to { opacity: 1; } }`,
  }
}
