import { eldersCss, eldersDefs, eldersMarkup } from './battlefield-elders.js'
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

export type Ship = { side: Side; detail: Detail; x: number; y: number; length: number }

// Pixels long: flagships about 110-130, then 75 down to 30. Left and right are laid out differently on purpose.
export const SHIPS: readonly Ship[] = [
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

/** A ship's id for /battle ("sl3": the left host's ship at index 3 of SHIPS). Far ships are scenery and take no part. */
export const shipId = (ship: Ship, index: number): string => `s${ship.side[0]}${index}`

export const SHIP_FIGHTERS: readonly { id: string; side: Side; x: number; y: number }[] = SHIPS.flatMap((ship, index) => (ship.detail === 'far' ? [] : [{ id: shipId(ship, index), side: ship.side, x: ship.x, y: ship.y }]))

const shipMarkup = (ship: Ship, index: number, unitId?: string): string => {
  const scale = ship.length / SHIP_UNITS
  const glow = ''
  const ring =
    ship.detail === 'fore'
      ? `<g transform="${place(ship, scale)}"><ellipse class="ring" cx="0" cy="108" rx="200" ry="24" fill="none" stroke="${PALETTES[ship.side].b}" stroke-width="5" stroke-dasharray="14 12" opacity="0.8"/><ellipse cx="0" cy="108" rx="130" ry="15" fill="none" stroke="${PALETTES[ship.side].c}" stroke-width="4" opacity="0.8"/></g>`
      : ''
  const opacity = ship.detail === 'far' ? 0.8 : 1

  const drawn = `${ring}<g class="bob-${index % 3}" opacity="${opacity}"><use href="#ship-${ship.detail}-${ship.side}" transform="${place(ship, scale)}"${glow}/></g>`

  return unitId === undefined ? drawn : `<g class="u-${unitId}">${drawn}</g>`
}

// Sword riders: one def per side (a sword in the host's first colour, a thread of its second, a slim dark figure).
const riderDef = (side: Side): string => {
  const p = PALETTES[side]

  return `<g id="rider-${side}">
    <path d="M-34 0H-12" stroke="${p.b}" stroke-width="1.6" stroke-opacity="0.7" stroke-linecap="round"/>
    <path d="M-14 0H10" stroke="${p.a}" stroke-width="4" stroke-opacity="0.22" stroke-linecap="round"/>
    <path d="M-12 0H8" stroke="${p.a}" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M-2 -1V-9" stroke="${p.b}" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round"/>
    <path d="M-2 -1V-9" stroke="#0c0810" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="-2" cy="-11" r="1.9" fill="#0c0810" stroke="${p.b}" stroke-opacity="0.5" stroke-width="0.8"/>
  </g>`
}

// Riders come in three sizes: each is a small def with the flip and scale baked in, so a rider is just a position.
const RIDER_SIZES = [0.78, 0.9, 1.02] as const
const sizeBucket = (size: number): number => (size < 0.83 ? 0 : size < 0.97 ? 1 : 2)

const riderSizeDefs = (side: Side): string => {
  const toward = side === 'left' ? 1 : -1

  return RIDER_SIZES.map((size, index) => `<g id="r${side[0]}${index}" transform="scale(${toward * size} ${size})"><use href="#rider-${side}"/></g>`).join('')
}

const V_SPREAD_X = 21
const V_SPREAD_Y = 15
const RIDER_SIZE_LEAST = 0.7
const RIDER_SIZE_SPAN = 0.4

export type RiderSpot = { x: number; y: number; size: number }

/** Where each rider of a V sits: leader at the point, pairs trailing back on both wings. */
const riderSpots = (side: Side, tip: Point, count: number, seed: number): RiderSpot[] => {
  const random = seeded(seed)
  const toward = side === 'left' ? 1 : -1

  return Array.from({ length: count }, (_, index) => {
    const row = Math.ceil(index / 2)
    const wing = index % 2 === 0 ? 1 : -1
    const x = tip.x - toward * row * V_SPREAD_X + (random() - 0.5) * 6
    const y = tip.y + (index === 0 ? 0 : wing * row * V_SPREAD_Y) + (random() - 0.5) * 6
    const size = RIDER_SIZE_LEAST + random() * RIDER_SIZE_SPAN

    return { x: Number(x.toFixed(0)), y: Number(y.toFixed(0)), size: Number(size.toFixed(2)) }
  })
}

// [tip x, tip y, riders, seed]: five V-formations a side, 76 riders each.
const LEFT_VS: readonly (readonly [number, number, number, number])[] = [[610, 300, 18, 5], [570, 200, 16, 8], [545, 400, 16, 21], [500, 120, 14, 34], [480, 500, 14, 47]]
const RIGHT_VS: readonly (readonly [number, number, number, number])[] = [[990, 340, 18, 12], [1035, 230, 16, 31], [1055, 430, 16, 44], [1100, 130, 14, 52], [1120, 500, 14, 63]]

const VS: Record<Side, readonly (readonly [number, number, number, number])[]> = { left: LEFT_VS, right: RIGHT_VS }

/** Every rider of a host in order, each with the id ("rl0", "rr5") /battle uses to name who was hit. */
export type Rider = RiderSpot & { id: string }
const RIDER_V_SPOTS: Record<Side, RiderSpot[][]> = {
  left: LEFT_VS.map(([x, y, count, seed]) => riderSpots('left', { x, y }, count, seed)),
  right: RIGHT_VS.map(([x, y, count, seed]) => riderSpots('right', { x, y }, count, seed)),
}

export const RIDERS: Record<Side, Rider[]> = {
  left: RIDER_V_SPOTS.left.flat().map((spot, index) => ({ ...spot, id: `rl${index}` })),
  right: RIDER_V_SPOTS.right.flat().map((spot, index) => ({ ...spot, id: `rr${index}` })),
}

/** One V of riders as markup; `first` is the index of its first rider in RIDERS[side]. Only the riders in `hitIds` get a class the battle can animate. */
const swarm = (side: Side, first: number, count: number, seed: number, hitIds: ReadonlySet<string>): string => {
  const riders = RIDERS[side].slice(first, first + count).map(rider => `<use${hitIds.has(rider.id) ? ` class="u-${rider.id}"` : ''} href="#r${side[0]}${sizeBucket(rider.size)}" x="${rider.x}" y="${rider.y}"/>`).join('')

  return `<g class="bob-${seed % 3}">${riders}</g>`
}

// Pillars of spirit light from the fleets: [x, base y, height, side].
const PILLARS: readonly (readonly [number, number, number, Side])[] = [
  [225, 260, 210, 'left'], [340, 440, 240, 'left'], [140, 390, 200, 'left'], [400, 200, 160, 'left'],
  [1370, 290, 220, 'right'], [1230, 450, 250, 'right'], [1450, 400, 210, 'right'], [1160, 230, 170, 'right'],
]

const pillars = (host: Side): string =>
  PILLARS.map(([x, y, height, side], index) =>
    side === host
      ? `<rect class="pillar" style="animation-delay:-${(index * 1.3).toFixed(1)}s" x="${x - 4}" y="${y - height}" width="8" height="${height}" fill="url(#pillar-${side})"/>`
      : '',
  ).join('')

// Five strikes across the sky on unrelated cycles (5 to 11 seconds), so no spot flashes more than once every few seconds.
type Strike = { from: Point; to: Point; seed: number; seconds: number; delay: number; core: string; halo: string }

const STRIKES: readonly Strike[] = [
  { from: { x: 720, y: 100 }, to: { x: 880, y: 300 }, seed: 4, seconds: 6.3, delay: -1, core: '#ffffff', halo: '#a855f7' },
  { from: { x: 900, y: 120 }, to: { x: 740, y: 320 }, seed: 13, seconds: 8.1, delay: -4, core: '#fffbe0', halo: '#facc15' },
  { from: { x: 560, y: 50 }, to: { x: 650, y: 270 }, seed: 21, seconds: 7.2, delay: -2, core: '#e0fbff', halo: '#22d3ee' },
  { from: { x: 1040, y: 60 }, to: { x: 950, y: 280 }, seed: 29, seconds: 9.4, delay: -6, core: '#ffe4ea', halo: '#fb3b5c' },
  { from: { x: 805, y: 30 }, to: { x: 790, y: 340 }, seed: 37, seconds: 11, delay: -8, core: '#ffffff', halo: '#e879f9' },
]
const STRIKE_PEAK = 0.9
const BOLT_HALO_WIDTH = 5
const BOLT_MID_WIDTH = 2.4
const BOLT_CORE_WIDTH = 1.5

const strike = (one: Strike, index: number): string => {
  const bolt = branchedBolt(one.from, one.to, one.seed)
  const glowX = (one.from.x + one.to.x) / 2
  const glowY = (one.from.y + one.to.y) / 2

  return `<ellipse class="spark-glow-${index}" cx="${glowX}" cy="${glowY}" rx="320" ry="190" fill="url(#strike-glow-${index})" opacity="0"/>
  <g class="spark-bolt-${index}" opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 3px ${one.halo})">
    <path d="${bolt.main}${bolt.branches}" stroke="${one.halo}" stroke-width="${BOLT_HALO_WIDTH}" opacity="0.4"/>
    <path d="${bolt.main}${bolt.branches}" stroke="${one.core}" stroke-width="${BOLT_MID_WIDTH}" opacity="0.55"/>
    <path d="${bolt.main}" stroke="${one.core}" stroke-width="${BOLT_CORE_WIDTH}"/>
    <path d="${bolt.branches}" stroke="${one.core}" stroke-width="0.9"/>
  </g>`
}

// Each strike also lights the ground: a wide pool of its colour over the ridge and the planted swords, one smooth beat
// (up fast, down slowly) on the strike's own cycle. One swing per strike, so a big lit area never reads as flicker.
const GROUND_Y = 790
const GROUND_PEAK = 0.55

/** Drawn after the ridge so the light falls on it and on the graveyard of swords. */
export const groundFlashMarkup = (): string =>
  STRIKES.map(
    (one, index) =>
      `<ellipse class="spark-ground-${index}" cx="${one.to.x}" cy="${GROUND_Y}" rx="620" ry="200" fill="url(#strike-ground-${index})" opacity="0"/>`,
  ).join('')

// Each host is one group, so the battle can sink the loser's whole fleet; its riders sit in an inner group the battle can send charging.
const hostMarkup = (side: Side, hitIds: ReadonlySet<string>): string => {
  const ofDetail = (detail: Detail): string => SHIPS.map((ship, id) => ({ ship, id: shipId(ship, id) }))
    .filter(({ ship }) => ship.side === side && ship.detail === detail)
    .map(({ ship, id }, index) => shipMarkup(ship, index, hitIds.has(id) ? id : undefined)).join('')
  let first = 0
  const swarms = VS[side].map(([, , count, seed]) => {
    const markup = swarm(side, first, count, seed, hitIds)

    first += count
    return markup
  }).join('')

  return `<g class="host-${side}">${eldersMarkup(side)}${ofDetail('far')}${ofDetail('mid')}${ofDetail('fore')}${pillars(side)}<g class="charge-${side}">${swarms}</g></g>`
}

/** `hitIds` names the riders a battle will animate; the plain scene passes none. */
export const fleetMarkup = (hitIds: ReadonlySet<string> = new Set()): string => `${hostMarkup('left', hitIds)}${hostMarkup('right', hitIds)}
  ${STRIKES.map(strike).join('')}`

export const fleetDefs = `${shipGradients}${shipDefs}${eldersDefs}${riderDef('left')}${riderDef('right')}${riderSizeDefs('left')}${riderSizeDefs('right')}
  <linearGradient id="pillar-left" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#38bdf8" stop-opacity="0.6"/><stop offset="1" stop-color="#06b6d4" stop-opacity="0"/></linearGradient>
  <linearGradient id="pillar-right" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ef4444" stop-opacity="0.6"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></linearGradient>
  ${STRIKES.map(one => `<radialGradient id="strike-glow-${STRIKES.indexOf(one)}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${one.halo}" stop-opacity="0.95"/><stop offset="1" stop-color="${one.halo}" stop-opacity="0"/></radialGradient>`).join('\n  ')}`

export const groundFlashDefs = STRIKES.map(
  (one, index) =>
    `<radialGradient id="strike-ground-${index}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${one.core}" stop-opacity="0.9"/><stop offset="0.35" stop-color="${one.halo}" stop-opacity="0.6"/><stop offset="1" stop-color="${one.halo}" stop-opacity="0"/></radialGradient>`,
).join('\n  ')

export const fleetCss = `${eldersCss}
  .ring { animation: ring-march 7s linear infinite; }
  @keyframes ring-march { to { stroke-dashoffset: -52; } }
  .pillar { animation: pillar 5.5s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes pillar { from { opacity: 0.35; } to { opacity: 0.85; } }
  ${STRIKES.map((one, index) => `.spark-glow-${index} { animation: glow-flash-strong ${one.seconds}s ease-out infinite; animation-delay: ${one.delay}s; }
  .spark-bolt-${index} { animation: bolt-flash-strong ${one.seconds}s ease-out infinite; animation-delay: ${one.delay}s; }`).join('\n  ')}
  ${STRIKES.map((one, index) => `.spark-ground-${index} { animation: ground-lit ${one.seconds}s ease-out infinite; animation-delay: ${one.delay}s; }`).join('\n  ')}
  @keyframes ground-lit { 0% { opacity: 0; } 1.5% { opacity: ${GROUND_PEAK}; } 6% { opacity: ${(GROUND_PEAK * 0.6).toFixed(2)}; } 16% { opacity: 0; } 100% { opacity: 0; } }
  ${stormFlashCss(STRIKE_PEAK, '-strong')}`
