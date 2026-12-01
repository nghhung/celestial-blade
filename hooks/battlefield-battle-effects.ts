import type { Point } from './lightning.js'
import type { Spell, UnitRank } from './battlefield-battle-sim.js'
import { isBeam } from './battlefield-battle-sim.js'

// The marks /battle draws: a spell leaving its caster for its target, the bloom where it lands, and the puff where a
// unit falls. Each is one small element that sets its own start second inline; the shared rules are in
// battlefield-battle-timeline.ts. Riders and the lower ranks throw bolts, Spirit Transforming and above fire beams.

type Look = { glow: string; core: string }

const HOST_LOOK: Record<'left' | 'right', Look> = {
  left: { glow: '#38bdf8', core: '#e0f7ff' },
  right: { glow: '#fb3b5c', core: '#ffe0e6' },
}
const RANK_LOOK: Partial<Record<UnitRank, Look>> = {
  'kim-dan': { glow: '#fbbf24', core: '#fff3b8' },
  'nguyen-anh': { glow: '#a855f7', core: '#f3e8ff' },
  'hoa-than': { glow: '#f472b6', core: '#ffe4f1' },
  'dai-thua': { glow: '#fbbf24', core: '#fffbe6' },
}
/** Bolt radius, or beam width, by caster rank. */
const SIZE: Record<UnitRank, number> = { 'ship': 5.5, 'rider': 3, 'kim-dan': 4.5, 'nguyen-anh': 6, 'hoa-than': 3.5, 'dai-thua': 6 }
/** Where in the bolt's flight (0 to 1) the grown bloom starts: matches the 82% mark of the shared "shot" keyframes. */
const ARRIVES_AT = 0.82
const GLOW_FACTOR = 2.4
const AREA_SHELL_SIZE = 8
/** The blast's flash and ring are drawn this share of the blast radius wide, then grow 1.5 times (the shared "pop" keyframes). */
const BLAST_DRAWN_SHARE = 0.66
const BLAST_SECONDS = 1.2
const GLOW_OPACITY = 0.35
const POP_SECONDS = 0.9
/** How big the puff is when a unit of each rank falls, in pixels across. */
const PUFF: Record<UnitRank, number> = { 'ship': 60, 'rider': 12, 'kim-dan': 22, 'nguyen-anh': 34, 'hoa-than': 52, 'dai-thua': 80 }

const lookOf = (spell: Spell): Look => (spell.caster.rank === 'rider' ? HOST_LOOK[spell.caster.side] : RANK_LOOK[spell.caster.rank] ?? HOST_LOOK[spell.caster.side])
const at = (point: Point): string => `${point.x.toFixed(0)}`

const pop = (where: Point, radius: number, second: number): string =>
  `<circle class="pop" cx="${at(where)}" cy="${where.y.toFixed(0)}" r="${radius}" fill="url(#b-flash)" opacity="0" style="animation-delay:${second.toFixed(2)}s;animation-duration:${POP_SECONDS}s"/>`

/** The bolt shapes, one def each: a rider's in its host's colours, the gold and violet bolts of the two Core ranks. */
const BOLT_DEFS: readonly (readonly [string, Look, number])[] = [
  ['bl', HOST_LOOK.left, SIZE.rider],
  ['br', HOST_LOOK.right, SIZE.rider],
  ['bk', RANK_LOOK['kim-dan'] ?? HOST_LOOK.left, SIZE['kim-dan']],
  ['bn', RANK_LOOK['nguyen-anh'] ?? HOST_LOOK.left, SIZE['nguyen-anh']],
  ['bsl', HOST_LOOK.left, SIZE.ship],
  ['bsr', HOST_LOOK.right, SIZE.ship],
  ['ba', { glow: '#fb923c', core: '#fff3b8' }, AREA_SHELL_SIZE],
]

// A bolt is a soft glow, a bright core and a small four-point spark. In flight it reads as a glint; when it lands the shared "s"
// keyframes blow it up into a burst, so every hit shows where it struck.
const SPARK = 'M0 -1L0.18 -0.18L1 0L0.18 0.18L0 1L-0.18 0.18L-1 0L-0.18 -0.18Z'
const SPARK_FACTOR = 2.6

export const boltDefs = BOLT_DEFS.map(([id, { glow, core }, radius]) => `<g id="${id}"><circle r="${(radius * GLOW_FACTOR).toFixed(1)}" fill="${glow}" opacity="${GLOW_OPACITY}"/><path transform="scale(${(radius * SPARK_FACTOR).toFixed(1)})" d="${SPARK}" fill="${core}" opacity="0.8"/><circle r="${radius}" fill="${core}"/></g>`).join('')

const boltId = ({ caster, area }: Spell): string => {
  if (area !== undefined) return 'ba'
  if (caster.rank === 'rider') return caster.side === 'left' ? 'bl' : 'br'
  if (caster.rank === 'ship') return caster.side === 'left' ? 'bsl' : 'bsr'

  return caster.rank === 'kim-dan' ? 'bk' : 'bn'
}

// Coordinates (a, b to c, d) and times (t seconds long, from f) are in the element's own style, as bare numbers; the shared bolt rules (battlefield-battle-timeline.ts) turn them into a flight.
const bolt = (spell: Spell): string => {
  const duration = (spell.hit - spell.fire) / ARRIVES_AT

  return `<use href="#${boltId(spell)}" style="--a:${at(spell.from)};--b:${spell.from.y.toFixed(0)};--c:${at(spell.to)};--d:${spell.to.y.toFixed(0)};--t:${duration.toFixed(2)};--f:${spell.fire.toFixed(2)}"/>`
}

const beamShot = (spell: Spell): string => {
  const { glow, core } = lookOf(spell)
  const width = SIZE[spell.caster.rank]
  const d = `M${at(spell.from)} ${spell.from.y.toFixed(0)}L${at(spell.to)} ${spell.to.y.toFixed(0)}`
  const stroke = (color: string, factor: number, opacity: number): string => `<path d="${d}" stroke="${color}" stroke-width="${(width * factor).toFixed(1)}" opacity="${opacity}"/>`

  return `<g class="zap" opacity="0" fill="none" stroke-linecap="round" style="animation-delay:${spell.fire.toFixed(2)}s">${stroke(glow, GLOW_FACTOR, GLOW_OPACITY)}${stroke(core, 1, 1)}</g>${pop(spell.to, PUFF[spell.caster.rank] / 2, spell.hit)}`
}

/** A wide-area shell: the shell in flight, and a flash and a ring spreading where it lands. */
const areaShot = (spell: Spell): string => {
  const radius = ((spell.area?.radius ?? 0) * BLAST_DRAWN_SHARE).toFixed(0)
  const where = `cx="${at(spell.to)}" cy="${spell.to.y.toFixed(0)}" r="${radius}"`
  const timing = `style="animation-delay:${spell.hit.toFixed(2)}s;animation-duration:${BLAST_SECONDS}s"`

  return `${bolt(spell)}<circle class="pop" ${where} fill="url(#b-flash)" opacity="0" ${timing}/><circle class="pop" ${where} fill="none" stroke="#fde68a" stroke-width="3" opacity="0" ${timing}/>`
}

/** One spell, from its caster to its target. */
export const spellMarkup = (spell: Spell): string => (spell.area !== undefined ? areaShot(spell) : isBeam(spell.caster.rank) ? beamShot(spell) : bolt(spell))
/** The puff where a unit falls; a rider just fades (its bolt's own bloom marks the hit), which keeps the scene small. */
export const puffMarkup = (rank: UnitRank, where: Point, second: number): string => (rank === 'rider' ? '' : pop(where, PUFF[rank] / 2, second))

/** Slow turning rays round `where`, long and short in turn. */
export const raysMarkup = (where: Point, count: number, near: number, far: number, color: string): string => {
  const d = Array.from({ length: count }, (_, index) => {
    const angle = (index * 2 * Math.PI) / count
    const length = index % 2 === 0 ? far : (near + far) / 2

    return `M${(Math.cos(angle) * near).toFixed(0)} ${(Math.sin(angle) * near).toFixed(0)}L${(Math.cos(angle) * length).toFixed(0)} ${(Math.sin(angle) * length).toFixed(0)}`
  }).join('')

  return `<g transform="translate(${at(where)} ${where.y.toFixed(0)})"><g class="b-rays"><path d="${d}" stroke="${color}" stroke-width="2.4" opacity="0.7"/></g></g>`
}
