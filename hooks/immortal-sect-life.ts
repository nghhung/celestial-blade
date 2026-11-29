import { cultivatorArt } from './sky-cultivator.js'
import { PEAKS, summitOf } from './immortal-sect-peaks.js'
import type { Peak } from './immortal-sect-peaks.js'

// Life on the sect's peaks: thin rope and cloud bridges between them, a spirit spring falling from
// the main cliff into the cloud sea, pillars of qi rising from the main summit, and a few
// cultivators on swords crossing between the peaks.
const ROPE = '#c9a35a'
const SHOULDER_HALF_WIDTH = 180

const peak = (index: number): Peak => PEAKS[index] ?? PEAKS[0]!

// [peak a, peak b, sag] - a bridge from a's right shoulder to b's left shoulder (peaks listed far to near).
const BRIDGES: readonly (readonly [number, number, number, number])[] = [
  [1, 2, 14, 0],
  [2, 4, 20, 1],
  [4, 3, 12, 0],
  [0, 2, 10, 1],
]

const bridge = ([from, to, sag, side]: readonly [number, number, number, number]): string => {
  const a = peak(from)
  const b = peak(to)
  // Side 0: right shoulder of the left-hand peak to the left shoulder of the right-hand one; side 1 reverses which is left.
  const [left, right] = a.x < b.x ? [a, b] : [b, a]
  const x1 = left.x + SHOULDER_HALF_WIDTH * left.scale
  const x2 = right.x - SHOULDER_HALF_WIDTH * right.scale
  const y1 = left.y
  const y2 = right.y
  const mid = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + sag + side }

  return `<ellipse cx="${mid.x.toFixed(0)}" cy="${(mid.y + 4).toFixed(0)}" rx="${((x2 - x1) / 2).toFixed(0)}" ry="7" fill="url(#cloud)" opacity="0.35"/>
  <path d="M${x1.toFixed(0)} ${y1} Q${mid.x.toFixed(0)} ${mid.y.toFixed(0)} ${x2.toFixed(0)} ${y2}" fill="none" stroke="${ROPE}" stroke-width="1.3" opacity="0.65"/>
  <path d="M${x1.toFixed(0)} ${y1 - 7} V${y1} M${x2.toFixed(0)} ${y2 - 7} V${y2}" stroke="${ROPE}" stroke-width="1.6" opacity="0.7"/>`
}

const waterfall = (): string => {
  const main = peak(4)
  const x = main.x + SHOULDER_HALF_WIDTH * main.scale
  const path = `M${x} ${main.y} C${x + 10} ${main.y + 35} ${x - 6} ${main.y + 85} ${x + 4} ${main.y + 160}`

  return `<path d="${path}" fill="none" stroke="#7ee7f2" stroke-width="8" stroke-linecap="round" opacity="0.16"/>
  <path class="flow" d="${path}" fill="none" stroke="#d3fbff" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 12" opacity="0.75"/>
  <ellipse cx="${x + 4}" cy="${main.y + 150}" rx="46" ry="12" fill="url(#cloud)" opacity="0.6"/>`
}

const QI_PILLARS: readonly (readonly [number, number, number])[] = [
  [-12, 5, 220],
  [0, 3, 250],
  [12, 4, 180],
]

const qiPillars = (): string => {
  const summit = summitOf(peak(4))

  return QI_PILLARS.map(
    ([offset, width, height], index) =>
      `<rect class="qi-${index}" x="${(summit.x + offset - width / 2).toFixed(1)}" y="${(summit.y - height - 20).toFixed(0)}" width="${width}" height="${height}" fill="url(#qi-column)"/>`,
  ).join('')
}

// One cultivator's crossing: start, offset to the far end, a bend in the middle, mirrored when flying left.
type Crossing = { x: number; y: number; dx: number; dy: number; bend: number; seconds: number; delay: number; isMirrored: boolean }

const CROSSINGS: readonly Crossing[] = [
  { x: 480, y: 470, dx: 700, dy: -60, bend: -30, seconds: 22, delay: -4, isMirrored: false },
  { x: 1330, y: 520, dx: 560, dy: 20, bend: -24, seconds: 26, delay: -13, isMirrored: true },
  { x: 560, y: 380, dx: 380, dy: -40, bend: -36, seconds: 30, delay: -21, isMirrored: false },
]
const CULTIVATOR_SCALE = 0.42

const cultivators = (): string =>
  CROSSINGS.map(
    (one, index) =>
      `<g transform="translate(${one.x} ${one.y})${one.isMirrored ? ' scale(-1 1)' : ''}"><g class="cx-${index}"><g transform="scale(${CULTIVATOR_SCALE})">${cultivatorArt()}</g></g></g>`,
  ).join('')

const crossingCss = (one: Crossing, index: number): string =>
  `.cx-${index} { animation: cx-${index} ${one.seconds}s linear infinite; animation-delay: ${one.delay}s; }
  @keyframes cx-${index} { 0% { transform: translate(0px, 0px); opacity: 0; } 8% { opacity: 1; } 50% { transform: translate(${one.dx / 2}px, ${one.dy / 2 + one.bend}px); } 92% { opacity: 1; } 100% { transform: translate(${one.dx}px, ${one.dy}px); opacity: 0; } }`

export const lifeMarkup = (): string =>
  `${BRIDGES.map(bridge).join('\n  ')}\n  ${waterfall()}${qiPillars()}${cultivators()}`

export const lifeDefs = `
  <linearGradient id="qi-column" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#7ee7f2" stop-opacity="0.65"/>
    <stop offset="1" stop-color="#7ee7f2" stop-opacity="0"/>
  </linearGradient>`

export const lifeCss = `
  .flow { animation: flow 1.6s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -44; } }
  ${QI_PILLARS.map((_, index) => `.qi-${index} { animation: qi 5s ease-in-out infinite alternate; animation-delay: -${index * 1.7}s; }`).join('\n  ')}
  @keyframes qi { from { opacity: 0.25; } to { opacity: 0.7; } }
  ${CROSSINGS.map(crossingCss).join('\n  ')}`
