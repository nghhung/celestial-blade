import { seeded } from './seeded-random.js'

// Colour and motion laid over every scene: breathing nebula washes, three aurora ribbons, coloured twinkling stars,
// meteors and rising spirit-qi motes. Pure vector, all ids and classes prefixed `vx-`. `back` goes right after a
// scene's sky rectangle (behind mountains and ships); `front` goes last (motes and meteors drift over everything).
// Each moving part rests at a visible, finished position in the plain markup, and nothing flashes: meteors are thin
// and cross the sky once every 9 to 15 seconds.

export type VividParts = { defs: string; css: string; back: string; front: string }

const PALETTE = ['#38bdf8', '#2dd4bf', '#a78bfa', '#f472b6', '#facc15', '#fb923c'] as const

const STAR_COUNT = 46
const STAR_BAND_HEIGHT = 520
const MOTE_COUNT = 30
const SCENE_WIDTH = 1600
const SCENE_HEIGHT = 900

type Ribbon = { y: number; color: string; accent: string; opacity: number; seconds: number; delay: number; amplitude: number }

const RIBBONS: readonly Ribbon[] = [
  { y: 150, color: '#2dd4bf', accent: '#38bdf8', opacity: 0.4, seconds: 22, delay: 0, amplitude: 38 },
  { y: 230, color: '#a78bfa', accent: '#f472b6', opacity: 0.34, seconds: 30, delay: -9, amplitude: 52 },
  { y: 310, color: '#facc15', accent: '#fb923c', opacity: 0.22, seconds: 38, delay: -17, amplitude: 30 },
]

const ribbonPath = (ribbon: Ribbon): string => {
  const top = ribbon.y
  const swing = ribbon.amplitude

  return `M-200 ${top + 90} C 150 ${top - swing}, 450 ${top + swing + 70}, 800 ${top + 20} S 1400 ${top - swing + 40}, 1800 ${top + 70} L1800 ${top + 190} C 1400 ${top + 130 + swing}, 1100 ${top + 220}, 800 ${top + 150} S 200 ${top + 230 - swing}, -200 ${top + 170} Z`
}

const ribbonDefs = (ribbon: Ribbon, index: number): string => `
  <linearGradient id="vx-ribbon-${index}" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${ribbon.color}" stop-opacity="0"/>
    <stop offset="0.35" stop-color="${ribbon.color}" stop-opacity="0.9"/>
    <stop offset="0.7" stop-color="${ribbon.accent}" stop-opacity="0.45"/>
    <stop offset="1" stop-color="${ribbon.accent}" stop-opacity="0"/>
  </linearGradient>`

const ribbonMarkup = (ribbon: Ribbon, index: number): string =>
  `<g class="vx-ribbon-${index}" opacity="${ribbon.opacity}"><path d="${ribbonPath(ribbon)}" fill="url(#vx-ribbon-${index})"/></g>`

const ribbonCss = (ribbon: Ribbon, index: number): string =>
  `.vx-ribbon-${index} { animation: vx-ribbon-${index} ${ribbon.seconds}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; animation-delay: ${ribbon.delay}s; }
  @keyframes vx-ribbon-${index} { from { transform: translateX(-60px) translateY(-8px); opacity: ${ribbon.opacity * 0.55}; } to { transform: translateX(60px) translateY(10px); opacity: ${ribbon.opacity}; } }`

// Big soft colour washes: violet at the left, teal at the right, rose low in the middle. They breathe slowly.
const WASHES = [
  { id: 'vx-wash-violet', x: 260, y: 300, rx: 620, ry: 340, color: '#a855f7', opacity: 0.22, seconds: 14, delay: 0 },
  { id: 'vx-wash-teal', x: 1180, y: 420, rx: 640, ry: 320, color: '#14b8a6', opacity: 0.2, seconds: 18, delay: -6 },
  { id: 'vx-wash-rose', x: 760, y: 120, rx: 560, ry: 200, color: '#ec4899', opacity: 0.16, seconds: 22, delay: -11 },
] as const

const washDefs = WASHES.map(
  wash => `
  <radialGradient id="${wash.id}" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${wash.color}" stop-opacity="1"/>
    <stop offset="1" stop-color="${wash.color}" stop-opacity="0"/>
  </radialGradient>`,
).join('')

const washMarkup = WASHES.map(
  (wash, index) =>
    `<ellipse class="vx-wash-${index}" cx="${wash.x}" cy="${wash.y}" rx="${wash.rx}" ry="${wash.ry}" fill="url(#${wash.id})" opacity="${wash.opacity}"/>`,
).join('')

const washCss = WASHES.map(
  (wash, index) =>
    `.vx-wash-${index} { animation: vx-breathe-${index} ${wash.seconds}s ease-in-out infinite alternate; animation-delay: ${wash.delay}s; }
  @keyframes vx-breathe-${index} { from { opacity: ${wash.opacity * 0.45}; } to { opacity: ${wash.opacity}; } }`,
).join('\n  ')

const starsMarkup = (): string => {
  const random = seeded(2718)

  return Array.from({ length: STAR_COUNT }, (_, index) => {
    const x = (random() * SCENE_WIDTH).toFixed(0)
    const y = (random() * STAR_BAND_HEIGHT).toFixed(0)
    const radius = (0.9 + random() * 1.6).toFixed(1)
    const color = PALETTE[index % PALETTE.length]
    const seconds = (2.4 + random() * 3.6).toFixed(1)
    const delay = (-random() * 6).toFixed(1)

    return `<circle class="vx-star" cx="${x}" cy="${y}" r="${radius}" fill="${color}" opacity="0.75" style="animation-duration:${seconds}s;animation-delay:${delay}s"/>`
  }).join('')
}

type Meteor = { x: number; y: number; angle: number; length: number; color: string; seconds: number; delay: number }

const METEORS: readonly Meteor[] = [
  { x: 1100, y: 40, angle: 24, length: 190, color: '#fde68a', seconds: 11, delay: -3 },
  { x: 780, y: 90, angle: 30, length: 150, color: '#f9a8d4', seconds: 14, delay: -9 },
  { x: 1400, y: 150, angle: 20, length: 170, color: '#7dd3fc', seconds: 9.5, delay: -6 },
]

const meteorDefs = METEORS.map(
  (meteor, index) => `
  <linearGradient id="vx-meteor-${index}" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${meteor.color}" stop-opacity="0"/>
    <stop offset="1" stop-color="${meteor.color}" stop-opacity="1"/>
  </linearGradient>`,
).join('')

// Rotated by the outer group; the inner group travels along the streak's own axis, so it needs no trigonometry.
const meteorMarkup = METEORS.map(
  (meteor, index) =>
    `<g transform="translate(${meteor.x} ${meteor.y}) rotate(${meteor.angle})"><g class="vx-meteor-${index}" opacity="0"><rect x="${-meteor.length}" y="-1.3" width="${meteor.length}" height="2.6" rx="1.3" fill="url(#vx-meteor-${index})"/><circle r="3.2" fill="#fffbea"/></g></g>`,
).join('')

const meteorCss = METEORS.map(
  (meteor, index) =>
    `.vx-meteor-${index} { animation: vx-meteor-${index} ${meteor.seconds}s linear infinite; animation-delay: ${meteor.delay}s; }
  @keyframes vx-meteor-${index} { 0% { transform: translateX(0px); opacity: 0; } 2% { opacity: 1; } 11% { transform: translateX(-520px); opacity: 0; } 100% { transform: translateX(-520px); opacity: 0; } }`,
).join('\n  ')

// Rising spirit-qi motes in six colours: each drifts up the full height with a gentle sway and fades at both ends.
const motesMarkup = (): string => {
  const random = seeded(31415)

  return Array.from({ length: MOTE_COUNT }, (_, index) => {
    const x = (40 + random() * (SCENE_WIDTH - 80)).toFixed(0)
    const y = (300 + random() * (SCENE_HEIGHT - 320)).toFixed(0)
    const radius = Number((1.6 + random() * 2.6).toFixed(1))
    const color = PALETTE[(index * 5) % PALETTE.length]
    const seconds = (16 + random() * 18).toFixed(1)
    const delay = (-random() * 30).toFixed(1)

    return `<g transform="translate(${x} ${y})"><g class="vx-mote" style="animation-duration:${seconds}s;animation-delay:${delay}s"><circle r="${radius * 3}" fill="${color}" opacity="0.18"/><circle r="${radius}" fill="${color}" opacity="0.9"/></g></g>`
  }).join('')
}

/** The colour and motion layers, ready for a scene to place (see the header for where each part goes). */
export const vividEffects = (): VividParts => ({
  defs: `${RIBBONS.map(ribbonDefs).join('')}${washDefs}${meteorDefs}`,
  css: `
  ${RIBBONS.map(ribbonCss).join('\n  ')}
  ${washCss}
  ${meteorCss}
  .vx-star { animation: vx-twinkle 3.6s ease-in-out infinite alternate; }
  @keyframes vx-twinkle { from { opacity: 0.25; } to { opacity: 0.95; } }
  .vx-mote { animation: vx-rise 24s linear infinite; }
  @keyframes vx-rise { 0% { transform: translate(0px, 80px); opacity: 0; } 12% { opacity: 0.9; } 50% { transform: translate(14px, -240px); } 88% { opacity: 0.8; } 100% { transform: translate(-10px, -560px); opacity: 0; } }`,
  back: `${washMarkup}${RIBBONS.map(ribbonMarkup).join('')}${starsMarkup()}`,
  front: `${meteorMarkup}${motesMarkup()}`,
})
