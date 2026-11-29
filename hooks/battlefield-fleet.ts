import { PALETTES, shipDefs, shipGradients } from './battlefield-ships.js'
import type { Detail, Side } from './battlefield-ships.js'
import { branchedBolt, stormFlashCss } from './lightning.js'
import type { Point } from './lightning.js'
import { seeded } from './seeded-random.js'

// The two war fleets massing in the high sky: eleven ships a side stacked in depth (flagships in
// front, then ever smaller ships fading toward the horizon), a swarm of sword riders in V-formations
// around each, pillars of spirit light rising from the fleets, and purple and gold lightning between
// them. The middle stays open for the sword formation.
const SHIP_UNITS = 600
const RIDER_OPACITY = 0.85

type Ship = { side: Side; detail: Detail; x: number; y: number; length: number }

// Pixels long: flagships about 110-130, then 75 down to 30. Left and right are laid out differently on purpose.
const SHIPS: readonly Ship[] = [
  { side: 'left', detail: 'far', x: 70, y: 120, length: 30 },
  { side: 'left', detail: 'far', x: 200, y: 130, length: 38 },
  { side: 'left', detail: 'far', x: 440, y: 150, length: 34 },
  { side: 'left', detail: 'mid', x: 300, y: 175, length: 60 },
  { side: 'left', detail: 'mid', x: 95, y: 215, length: 56 },
  { side: 'left', detail: 'mid', x: 400, y: 230, length: 68 },
  { side: 'left', detail: 'mid', x: 470, y: 330, length: 75 },
  { side: 'left', detail: 'mid', x: 520, y: 440, length: 50 },
  { side: 'left', detail: 'fore', x: 225, y: 300, length: 110 },
  { side: 'left', detail: 'fore', x: 140, y: 420, length: 130 },
  { side: 'left', detail: 'fore', x: 340, y: 470, length: 115 },
  { side: 'right', detail: 'far', x: 1470, y: 140, length: 36 },
  { side: 'right', detail: 'far', x: 1090, y: 170, length: 32 },
  { side: 'right', detail: 'far', x: 1580, y: 320, length: 30 },
  { side: 'right', detail: 'mid', x: 1290, y: 200, length: 52 },
  { side: 'right', detail: 'mid', x: 1530, y: 230, length: 60 },
  { side: 'right', detail: 'mid', x: 1010, y: 300, length: 54 },
  { side: 'right', detail: 'mid', x: 1160, y: 260, length: 66 },
  { side: 'right', detail: 'mid', x: 1110, y: 380, length: 72 },
  { side: 'right', detail: 'fore', x: 1370, y: 330, length: 112 },
  { side: 'right', detail: 'fore', x: 1450, y: 440, length: 125 },
  { side: 'right', detail: 'fore', x: 1230, y: 485, length: 118 },
]

const place = (ship: Ship, scale: number): string =>
  `translate(${ship.x} ${ship.y}) scale(${(ship.side === 'right' ? -scale : scale).toFixed(3)} ${scale.toFixed(3)})`

const shipMarkup = (ship: Ship, index: number): string => {
  const scale = ship.length / SHIP_UNITS
  const glow = ship.detail === 'fore' ? ` style="filter: drop-shadow(0 0 9px ${PALETTES[ship.side].a})"` : ''
  const ring =
    ship.detail === 'fore'
      ? `<g transform="${place(ship, scale)}"><ellipse class="ring" cx="0" cy="108" rx="200" ry="24" fill="none" stroke="${PALETTES[ship.side].b}" stroke-width="5" stroke-dasharray="14 12" opacity="0.8"/><ellipse cx="0" cy="108" rx="130" ry="15" fill="none" stroke="${PALETTES[ship.side].c}" stroke-width="4" opacity="0.8"/></g>`
      : ''
  const opacity = ship.detail === 'far' ? 0.8 : 1

  return `${ring}<g class="bob-${index % 3}" opacity="${opacity}"><use href="#ship-${ship.detail}-${ship.side}" transform="${place(ship, scale)}"${glow}/></g>`
}

// Sword riders: one def per side (a sword in the host's first colour, a thread of its second, a slim dark figure).
const riderDef = (side: Side): string => {
  const p = PALETTES[side]

  return `<g id="rider-${side}">
    <path d="M-34 0H-12" stroke="${p.b}" stroke-width="1.1" stroke-opacity="0.5" stroke-linecap="round"/>
    <path d="M-12 0H8" stroke="${p.a}" stroke-width="1.8" stroke-opacity="${RIDER_OPACITY}" stroke-linecap="round"/>
    <path d="M-2 -1V-9" stroke="${p.b}" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>
    <path d="M-2 -1V-9" stroke="#0c0810" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="-2" cy="-11" r="1.9" fill="#0c0810" stroke="${p.b}" stroke-opacity="0.5" stroke-width="0.8"/>
  </g>`
}

const V_SPREAD_X = 18
const V_SPREAD_Y = 13

/** A V of riders: leader at the point, pairs trailing back on both wings. */
const swarm = (side: Side, tip: Point, count: number, seed: number): string => {
  const random = seeded(seed)
  const toward = side === 'left' ? 1 : -1

  return Array.from({ length: count }, (_, index) => {
    const row = Math.ceil(index / 2)
    const wing = index % 2 === 0 ? 1 : -1
    const x = tip.x - toward * row * V_SPREAD_X + (random() - 0.5) * 6
    const y = tip.y + (index === 0 ? 0 : wing * row * V_SPREAD_Y) + (random() - 0.5) * 6
    const size = 0.7 + random() * 0.45

    return `<g class="bob-${index % 3}"><use href="#rider-${side}" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${(toward * size).toFixed(2)} ${size.toFixed(2)})"/></g>`
  }).join('')
}

// [tip x, tip y, riders, seed]: three V-formations a side, 40 riders each.
const LEFT_VS: readonly (readonly [number, number, number, number])[] = [[610, 300, 14, 5], [570, 200, 13, 8], [545, 400, 13, 21]]
const RIGHT_VS: readonly (readonly [number, number, number, number])[] = [[990, 340, 14, 12], [1035, 230, 13, 31], [1055, 430, 13, 44]]

// Pillars of spirit light from the fleets: [x, base y, height, side].
const PILLARS: readonly (readonly [number, number, number, Side])[] = [
  [225, 260, 210, 'left'], [340, 440, 240, 'left'], [140, 390, 200, 'left'], [400, 200, 160, 'left'],
  [1370, 290, 220, 'right'], [1230, 450, 250, 'right'], [1450, 400, 210, 'right'], [1160, 230, 170, 'right'],
]

const pillars = (): string =>
  PILLARS.map(
    ([x, y, height, side], index) =>
      `<rect class="pillar" style="animation-delay:-${(index * 1.3).toFixed(1)}s" x="${x - 4}" y="${y - height}" width="8" height="${height}" fill="url(#pillar-${side})"/>`,
  ).join('')

// Two strikes at the middle of the sky on unrelated cycles: purple, then gold.
type Strike = { from: Point; to: Point; seed: number; seconds: number; delay: number; core: string; halo: string }

const STRIKES: readonly Strike[] = [
  { from: { x: 720, y: 110 }, to: { x: 880, y: 300 }, seed: 4, seconds: 6.3, delay: -1, core: '#f3e8ff', halo: '#a855f7' },
  { from: { x: 900, y: 130 }, to: { x: 740, y: 320 }, seed: 13, seconds: 8.1, delay: -4, core: '#fef9c3', halo: '#facc15' },
]
const STRIKE_PEAK = 0.65

const strike = (one: Strike, index: number): string => {
  const bolt = branchedBolt(one.from, one.to, one.seed)

  return `<ellipse class="spark-glow-${index}" cx="800" cy="220" rx="260" ry="130" fill="url(#strike-glow-${index})" opacity="0"/>
  <g class="spark-bolt-${index}" opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 7px ${one.halo})">
    <path d="${bolt.main}${bolt.branches}" stroke="${one.halo}" stroke-width="6" opacity="0.5"/>
    <path d="${bolt.main}" stroke="${one.core}" stroke-width="2.2"/>
    <path d="${bolt.branches}" stroke="${one.core}" stroke-width="1.2"/>
  </g>`
}

export const fleetMarkup = (): string =>
  `${SHIPS.filter(ship => ship.detail === 'far').map(shipMarkup).join('')}${SHIPS.filter(ship => ship.detail === 'mid').map(shipMarkup).join('')}${SHIPS.filter(ship => ship.detail === 'fore').map(shipMarkup).join('')}
  ${pillars()}${LEFT_VS.map(([x, y, count, seed]) => swarm('left', { x, y }, count, seed)).join('')}${RIGHT_VS.map(([x, y, count, seed]) => swarm('right', { x, y }, count, seed)).join('')}
  ${STRIKES.map(strike).join('')}`

export const fleetDefs = `${shipGradients}${shipDefs}${riderDef('left')}${riderDef('right')}
  <linearGradient id="pillar-left" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#38bdf8" stop-opacity="0.6"/><stop offset="1" stop-color="#06b6d4" stop-opacity="0"/></linearGradient>
  <linearGradient id="pillar-right" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ef4444" stop-opacity="0.6"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></linearGradient>
  <radialGradient id="strike-glow-0" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#c084fc" stop-opacity="0.9"/><stop offset="1" stop-color="#c084fc" stop-opacity="0"/></radialGradient>
  <radialGradient id="strike-glow-1" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fde047" stop-opacity="0.9"/><stop offset="1" stop-color="#fde047" stop-opacity="0"/></radialGradient>`

export const fleetCss = `
  .ring { animation: ring-march 7s linear infinite; }
  @keyframes ring-march { to { stroke-dashoffset: -52; } }
  .pillar { animation: pillar 5.5s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes pillar { from { opacity: 0.35; } to { opacity: 0.85; } }
  ${STRIKES.map((one, index) => `.spark-glow-${index} { animation: glow-flash-strong ${one.seconds}s ease-out infinite; animation-delay: ${one.delay}s; }
  .spark-bolt-${index} { animation: bolt-flash-strong ${one.seconds}s ease-out infinite; animation-delay: ${one.delay}s; }`).join('\n  ')}
  ${stormFlashCss(STRIKE_PEAK, '-strong')}`
