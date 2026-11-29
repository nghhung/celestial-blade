import { crestPath, wavePath } from './wave-path.js'

// Moon over night sea: the foot of every scene. A blurred bank of night mist melts the horizon into
// the sky, four layers of sine waves roll at different speeds and directions (short and dark in the
// distance, long and lit along the crest near the viewer), and the moonlight lies on the water as
// rippling horizontal streaks that shrink toward the horizon and bob with the swell.
// The deepest blues sit under the chat text, so reading stays easy.

const SCENE_WIDTH = 1600
const SCENE_HEIGHT = 900
const HORIZON_Y = 648

type WaveLayer = {
  baseline: number
  period: number
  amplitude: number
  fill: string
  crestOpacity: number
  seconds: number
  isReversed: boolean
  delay: number
  bobSeconds: number
}

// Far to near. The far layer is short-waved, low and nearly one with the mist; the nearer three get
// longer and taller and darker toward the viewer, each with a hair of jade light along its crest.
const WAVE_LAYERS: readonly WaveLayer[] = [
  { baseline: 656, period: 110, amplitude: 2.5, fill: '#071724', crestOpacity: 0, seconds: 70, isReversed: false, delay: 0, bobSeconds: 8 },
  { baseline: 700, period: 260, amplitude: 6, fill: '#092236', crestOpacity: 0.12, seconds: 48, isReversed: true, delay: -9, bobSeconds: 7 },
  { baseline: 765, period: 380, amplitude: 10, fill: '#082032', crestOpacity: 0.15, seconds: 36, isReversed: false, delay: -4, bobSeconds: 8.5 },
  { baseline: 835, period: 520, amplitude: 14, fill: '#061826', crestOpacity: 0.18, seconds: 28, isReversed: true, delay: -11, bobSeconds: 7.5 },
]

const waveMarkup = (layer: WaveLayer, index: number): string => {
  const crest =
    layer.crestOpacity > 0
      ? `<path d="${crestPath(layer)}" fill="none" stroke="#5eead4" stroke-width="1.2" opacity="${layer.crestOpacity}"/>`
      : ''

  return `<g class="swell-${index}"><g class="wave-${index}"><path d="${wavePath(layer)}" fill="${layer.fill}"/>${crest}</g></g>`
}

const MOON_ROWS = 15
const MOON_ROW_TOP = 658
const MOON_ROW_STEP = 10
const MOON_ROW_BASE_WIDTH = 14
const MOON_ROW_GROWTH = 9.5

/** One row of moonlight: one to three short soft ripples. Rows are narrow at the horizon and wide near the viewer. */
const moonRow = (moonX: number, row: number): string => {
  const y = MOON_ROW_TOP + row * MOON_ROW_STEP
  const width = MOON_ROW_BASE_WIDTH + row * MOON_ROW_GROWTH
  const wobble = (row % 3) * 0.9 + 1.2
  const color = row % 2 === 0 ? '#f3ecd2' : '#cfdbe4'
  const shift = (((row * 5) % 7) - 3) * 3
  const pieces = 1 + (row % 3)
  const slot = width / pieces
  const left = moonX + shift - width / 2
  const ripples = Array.from({ length: pieces }, (_, piece) => {
    const length = slot * (pieces === 1 ? 1 : 0.68)
    const x = left + piece * slot + (((row + piece) * 3) % 5) * 2
    const half = (length / 2).toFixed(1)

    return `<path d="M${x.toFixed(0)} ${y} q${(length / 4).toFixed(1)} ${-wobble} ${half} 0 t${half} 0" fill="none" stroke="${color}" stroke-width="${(1.1 + row * 0.1).toFixed(1)}" stroke-linecap="round"/>`
  }).join('')

  return `<g class="rip rip-${row}"><g class="glint glint-${row}">${ripples}</g></g>`
}

const moonlight = (moonX: number): string => `
  <ellipse cx="${moonX}" cy="${HORIZON_Y + 90}" rx="170" ry="110" fill="url(#moon-glow)" opacity="0.32"/>
  <g class="sway" filter="url(#soft-ripple)">${Array.from({ length: MOON_ROWS }, (_, row) => moonRow(moonX, row)).join('')}</g>`

// Horizon mist: sky colour above the line, the deep sea blue below it, blurred so no edge is left.
const mist = (): string => `
  <rect x="-60" y="${HORIZON_Y - 100}" width="${SCENE_WIDTH + 120}" height="200" fill="url(#mist-band)" filter="url(#soft-mist)"/>
  <g transform="translate(560 ${HORIZON_Y + 2})"><g class="drift-c" opacity="0.22"><ellipse cx="0" cy="0" rx="420" ry="14" fill="url(#cloud)"/></g></g>
  <g transform="translate(1120 ${HORIZON_Y - 8})"><g class="drift-a" opacity="0.18"><ellipse cx="0" cy="0" rx="340" ry="11" fill="url(#cloud)"/></g></g>`

const waveCss = (layer: WaveLayer, index: number): string =>
  `.wave-${index} { animation: wave-${index} ${layer.seconds}s linear infinite${layer.isReversed ? ' reverse' : ''}; animation-delay: ${layer.delay}s; }
  @keyframes wave-${index} { from { transform: translateX(0px); } to { transform: translateX(${-layer.period}px); } }
  .swell-${index} { animation: swell ${layer.bobSeconds}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; animation-delay: ${layer.delay / 2}s; }`

// Each row drifts sideways and fades in and out a little out of step with its neighbours, like light
// riding the swell. Slow ease-in-out only, never a hard flash.
const moonRowCss = (): string =>
  Array.from(
    { length: MOON_ROWS },
    (_, row) =>
      `.rip-${row} { animation: ripple ${4.2 + (row % 4) * 0.6}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; animation-delay: -${(row * 0.5).toFixed(1)}s; }
  .glint-${row} { animation: glint ${3 + (row % 3) * 0.7}s ease-in-out infinite alternate; animation-delay: -${(row * 0.37).toFixed(2)}s; }`,
  ).join('\n  ')

/** The sea's defs, markup and CSS, ready for the frame to place. `moonX` centres the moonlight. */
export const nightSea = (moonX: number): { defs: string; markup: string; css: string } => ({
  defs: `
  <linearGradient id="sea-base" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0a1b28"/>
    <stop offset="1" stop-color="#040d16"/>
  </linearGradient>
  <linearGradient id="mist-band" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#0d1c27" stop-opacity="0"/>
    <stop offset="0.5" stop-color="#0a1b28" stop-opacity="0.95"/>
    <stop offset="1" stop-color="#040d16" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="moon-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#f3ecd2" stop-opacity="0.5"/>
    <stop offset="0.5" stop-color="#cfdbe4" stop-opacity="0.18"/>
    <stop offset="1" stop-color="#cfdbe4" stop-opacity="0"/>
  </radialGradient>
  <filter id="soft-mist" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
  <filter id="soft-ripple" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="0.9"/></filter>`,
  markup: `
  <rect x="0" y="${HORIZON_Y}" width="${SCENE_WIDTH}" height="${SCENE_HEIGHT - HORIZON_Y}" fill="url(#sea-base)"/>
  ${WAVE_LAYERS.slice(0, 2).map(waveMarkup).join('\n  ')}${mist()}
  ${WAVE_LAYERS.slice(2)
    .map((layer, offset) => waveMarkup(layer, offset + 2))
    .join('\n  ')}${moonlight(moonX)}`,
  css: `
  ${WAVE_LAYERS.map(waveCss).join('\n  ')}
  @keyframes swell { from { transform: translateY(-3px); } to { transform: translateY(3px); } }
  ${moonRowCss()}
  @keyframes ripple { from { transform: translateX(-7px); } to { transform: translateX(7px); } }
  @keyframes glint { from { opacity: 0.35; } to { opacity: 0.95; } }
  .sway { animation: sway 6s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes sway { from { transform: translateX(-4px); } to { transform: translateX(4px); } }`,
})
