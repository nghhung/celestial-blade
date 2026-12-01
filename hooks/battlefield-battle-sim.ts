import { ELDERS } from './battlefield-elders.js'
import type { Rank } from './battlefield-elders.js'
import { RIDERS, SHIP_FIGHTERS } from './battlefield-fleet.js'
import { chargeShift } from './battlefield-battle-motion.js'
import type { Side } from './battlefield-battle-motion.js'
import type { Point } from './lightning.js'
import { seeded } from './seeded-random.js'

// The fight itself, worked out before anything is drawn. Every rider and elder is a unit with hit points: a Foundation
// Establishment rider on a flying sword has 2, and each rank above doubles it (Golden Core 4, Nascent Soul 8, Spirit
// Transforming 16, Great Ascension 32). A spell does half its caster's hit points in damage, so a rider chips 1 and a
// Great Ascension elder lands 16. Each spell leaves a living caster, picks a living enemy and hits it; a unit at 0 is gone.
// The sim is seeded: a given seed always plays out the same, and the app picks a fresh seed for every /battle, so every fight
// is different and either host can win. Naming a winner only tilts the pace of that host and retries seeds until it wins.

export type UnitRank = 'rider' | 'ship' | Rank
export type Unit = { id: string; side: Side; rank: UnitRank; maxHp: number; x: number; y: number; isMoving: boolean }
/** `area` marks a war ship's wide-area shell: it lands at `to` and hurts every enemy within `radius` there. */
export type Spell = { caster: Unit; target: Unit; fire: number; hit: number; from: Point; to: Point; damage: number; area?: { radius: number } }
export type Hit = { time: number; left: number; spell: Spell }
export type Plan = {
  spells: Spell[]
  /** Each unit's hits in order, with the hit points it had left; the last of a dead unit's is 0. */
  hits: Map<string, Hit[]>
  maxHp: Map<string, number>
  /** The second the last enemy unit fell. */
  end: number
  survivors: Set<string>
  /** The host left standing, or the one with more hit points left if the time ran out. */
  winner: Side
}

/** `seed` makes a fight repeatable; `forced` names a host that must win (the sim then tries nearby seeds until it does). */
export type BattleRequest = { seed: number; forced?: Side }

const RIDER_HP = 2
const RANK_ORDER: readonly UnitRank[] = ['rider', 'kim-dan', 'nguyen-anh', 'hoa-than', 'dai-thua']
// A war ship has twice the hit points of a Spirit Transforming elder, and fires twice where a cultivator fires once.
const HP: Record<UnitRank, number> = { 'rider': RIDER_HP, 'kim-dan': RIDER_HP * 2, 'nguyen-anh': RIDER_HP * 4, 'hoa-than': RIDER_HP * 8, 'dai-thua': RIDER_HP * 16, 'ship': RIDER_HP * 16 }
const SHIP_DAMAGE = 8
const SHOTS_PER_CAST: Record<UnitRank, number> = { 'rider': 1, 'kim-dan': 1, 'nguyen-anh': 1, 'hoa-than': 1, 'dai-thua': 1, 'ship': 2 }
const SHIP_SHOT_GAP = 0.45

// When each rank joins the fight and how often it casts. The higher ranks join later, so the fight escalates.
const JOINS_AT: Record<UnitRank, number> = { 'ship': 1.5, 'rider': 1.2, 'kim-dan': 2.5, 'nguyen-anh': 3, 'hoa-than': 4.5, 'dai-thua': 6 }
const COOLDOWN: Record<UnitRank, number> = { 'ship': 7, 'rider': 7, 'kim-dan': 1.8, 'nguyen-anh': 2.1, 'hoa-than': 2.4, 'dai-thua': 2.8 }
const WINNER_PACE = 0.8
const LOSER_PACE = 1.35

// Where a spell is aimed on each figure: its torso, in units of its own scale (riders sit a few pixels above their sword).
const AIM_HEIGHT: Record<Rank, number> = { 'kim-dan': 30, 'nguyen-anh': 30, 'hoa-than': 60, 'dai-thua': 110 }
const RIDER_AIM_LIFT = 4

const SIDES: readonly Side[] = ['left', 'right']
const TIME_STEP = 0.05
const FIGHT_LIMIT = 24
const FLIGHT_SPEED = 700
const FLIGHT_LEAST = 0.35
const FLIGHT_MOST = 1.1
/** Spirit Transforming and Great Ascension spells are beams: they land almost as they leave. */
const BEAM_SECONDS = 0.15
const REACH_UP = 0.35
const BIG_CASTER_FROM = 2
const SMALL_TARGET_SHARE = 0.3
const SHIP_DUEL_SHARE = 1.5

// A war ship's second skill: a wide-area shell that hits every enemy near where it lands, whatever their rank.
const AREA_RADIUS = 105
const AREA_DAMAGE = 5
const AREA_COOLDOWN = 14
const AREA_FIRST_AT = 6
const AREA_CANDIDATES = 14
const AREA_FLIGHT_SPEED = 560
const AREA_FLIGHT_LEAST = 0.55
const AREA_FLIGHT_MOST = 1.3
const SEEDS_TO_TRY = 120
/** The most spells a fight may have: each is drawn, and the whole scene must stay under the app's size limit for a backdrop. */
const MOST_SPELLS = 345
/** A fight that runs this long feels slow; seeds that do are skipped. */
const LONGEST_FIGHT = 22

/** A ship counts as a Spirit Transforming elder when choosing who may shoot whom. */
const SHIP_RANK_INDEX = 3
const rankIndex = (rank: UnitRank): number => (rank === 'ship' ? SHIP_RANK_INDEX : RANK_ORDER.indexOf(rank))
const damageOf = (caster: Unit): number => (caster.rank === 'ship' ? SHIP_DAMAGE : caster.maxHp / 2)
export const isBeam = (rank: UnitRank): boolean => rank === 'hoa-than' || rank === 'dai-thua'

const buildUnits = (): Unit[] => [
  ...(['left', 'right'] as const).flatMap(side => RIDERS[side].map((rider): Unit => ({ id: rider.id, side, rank: 'rider', maxHp: HP.rider, x: rider.x, y: rider.y - RIDER_AIM_LIFT, isMoving: true }))),
  ...SHIP_FIGHTERS.map((ship): Unit => ({ id: ship.id, side: ship.side, rank: 'ship', maxHp: HP.ship, x: ship.x, y: ship.y, isMoving: false })),
  ...ELDERS.map((elder): Unit => ({ id: elder.id, side: elder.side, rank: elder.rank, maxHp: HP[elder.rank], x: elder.x, y: elder.y - AIM_HEIGHT[elder.rank] * elder.scale, isMoving: false })),
]

const positionAt = (unit: Unit, time: number): Point => ({ x: unit.x + (unit.isMoving ? chargeShift(unit.side, time) : 0), y: unit.y })

/** How likely a caster is to pick a target: its own rank or below freely, one rank above sometimes, a Great Ascension anyone. */
const aimWeight = (caster: Unit, target: Unit): number => {
  if (caster.rank === 'dai-thua') return (1 + rankIndex(target.rank)) ** 2
  const gap = rankIndex(target.rank) - rankIndex(caster.rank)
  // The big casters would rather not spend a heavy spell on a rider.
  const wasteFactor = target.rank === 'rider' && rankIndex(caster.rank) >= BIG_CASTER_FROM ? SMALL_TARGET_SHARE : 1

  const shipDuelFactor = caster.rank === 'ship' && target.rank === 'ship' ? SHIP_DUEL_SHARE : 1

  return gap <= 0 ? wasteFactor * shipDuelFactor : gap === 1 ? REACH_UP : 0
}

/** A copy of `items` in a random order, so neither host always casts first in a step. */
const shuffled = <T>(items: readonly T[], random: () => number): T[] => {
  const copy = [...items]

  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    const held = copy[index]
    const swap = copy[other]

    if (held !== undefined && swap !== undefined) {
      copy[index] = swap
      copy[other] = held
    }
  }

  return copy
}

const run = (seed: number, favored?: Side): Plan => {
  const random = seeded(seed)
  const units = buildUnits()
  const hp = new Map(units.map(unit => [unit.id, unit.maxHp]))
  const pending = new Map(units.map(unit => [unit.id, 0]))
  const nextCast = new Map(units.map(unit => [unit.id, JOINS_AT[unit.rank] + random() * COOLDOWN[unit.rank]]))
  const nextArea = new Map(units.filter(unit => unit.rank === 'ship').map(ship => [ship.id, AREA_FIRST_AT + random() * AREA_COOLDOWN * 0.5]))
  const spells: Spell[] = []
  const hits = new Map<string, Hit[]>()
  const landings: { time: number; spell: Spell }[] = []
  let end = FIGHT_LIMIT

  const isAlive = (unit: Unit): boolean => (hp.get(unit.id) ?? 0) > 0

  /** One spell from `caster` at second `fire`: a weighted pick among living enemies that are not already doomed. */
  const castAt = (caster: Unit, fire: number): Spell | undefined => {
    const options = units.filter(unit => unit.side !== caster.side && isAlive(unit) && (hp.get(unit.id) ?? 0) - (pending.get(unit.id) ?? 0) > 0 && aimWeight(caster, unit) > 0)
    const total = options.reduce((sum, unit) => sum + aimWeight(caster, unit), 0)
    let pick = random() * total
    const target = options.find(unit => (pick -= aimWeight(caster, unit)) <= 0) ?? options[options.length - 1]

    if (target === undefined) return undefined
    const from = positionAt(caster, fire)
    const aimAtLaunch = positionAt(target, fire)
    const flight = isBeam(caster.rank) ? BEAM_SECONDS : Math.min(FLIGHT_MOST, Math.max(FLIGHT_LEAST, Math.hypot(aimAtLaunch.x - from.x, aimAtLaunch.y - from.y) / FLIGHT_SPEED))

    return { caster, target, fire, hit: fire + flight, from, to: positionAt(target, fire + flight), damage: damageOf(caster) }
  }

  const nearby = (center: Point, radius: number, enemiesOf: Side, time: number): Unit[] =>
    units.filter(unit => unit.side !== enemiesOf && isAlive(unit) && Math.hypot(positionAt(unit, time).x - center.x, positionAt(unit, time).y - center.y) <= radius)

  /** A wide-area shell from a ship, aimed where the most enemies stand (the best of a few random picks). */
  const areaCastAt = (ship: Unit, fire: number): Spell | undefined => {
    const enemies = units.filter(unit => unit.side !== ship.side && isAlive(unit))
    const candidates = shuffled(enemies, random).slice(0, AREA_CANDIDATES)
    const crowd = (unit: Unit): number => nearby(positionAt(unit, fire), AREA_RADIUS, ship.side, fire).length
    const best = candidates.reduce<Unit | undefined>((top, unit) => (top === undefined || crowd(unit) > crowd(top) ? unit : top), undefined)

    if (best === undefined) return undefined
    const from = positionAt(ship, fire)
    const aim = positionAt(best, fire)
    const flight = Math.min(AREA_FLIGHT_MOST, Math.max(AREA_FLIGHT_LEAST, Math.hypot(aim.x - from.x, aim.y - from.y) / AREA_FLIGHT_SPEED))

    return { caster: ship, target: best, fire, hit: fire + flight, from, to: positionAt(best, fire + flight), damage: AREA_DAMAGE, area: { radius: AREA_RADIUS } }
  }

  /** Applies a landed spell: one target, or everyone in the blast, each with a hit of its own. */
  const land = (spell: Spell): void => {
    const victims = spell.area === undefined ? [spell.target] : nearby(spell.to, spell.area.radius, spell.caster.side, spell.hit)

    for (const victim of victims) {
      const left = Math.max(0, (hp.get(victim.id) ?? 0) - spell.damage)

      hp.set(victim.id, left)
      if (spell.area === undefined) pending.set(victim.id, (pending.get(victim.id) ?? 0) - spell.damage)
      hits.set(victim.id, [...(hits.get(victim.id) ?? []), { time: spell.hit, left, spell: spell.area === undefined ? spell : { ...spell, target: victim, to: positionAt(victim, spell.hit) } }])
    }
  }

  for (let time = 0; time <= FIGHT_LIMIT; time += TIME_STEP) {
    for (const caster of shuffled(units, random)) {
      if (!isAlive(caster) || (nextCast.get(caster.id) ?? Infinity) > time) continue
      nextCast.set(caster.id, time + COOLDOWN[caster.rank] * (favored === undefined ? 1 : caster.side === favored ? WINNER_PACE : LOSER_PACE) * (0.85 + random() * 0.3))
      for (let shot = 0; shot < SHOTS_PER_CAST[caster.rank]; shot++) {
        const spell = castAt(caster, time + shot * SHIP_SHOT_GAP)

        if (spell === undefined) continue
        spells.push(spell)
        pending.set(spell.target.id, (pending.get(spell.target.id) ?? 0) + spell.damage)
        landings.push({ time: spell.hit, spell })
      }
    }
    for (const ship of units.filter(unit => unit.rank === 'ship' && isAlive(unit) && (nextArea.get(unit.id) ?? Infinity) <= time)) {
      const spell = areaCastAt(ship, time)

      nextArea.set(ship.id, time + AREA_COOLDOWN * (0.85 + random() * 0.3))
      if (spell === undefined) continue
      spells.push(spell)
      landings.push({ time: spell.hit, spell })
    }
    for (const landing of landings.filter(one => one.time <= time && one.time > time - TIME_STEP)) land(landing.spell)
    if (SIDES.some(side => units.every(unit => unit.side !== side || unit.rank === 'ship' || !isAlive(unit)))) {
      end = time
      break
    }
  }
  const survivors = new Set(units.filter(isAlive).map(unit => unit.id))
  const hpLeft = (side: Side): number => units.filter(unit => unit.side === side && unit.rank !== 'ship').reduce((sum, unit) => sum + (hp.get(unit.id) ?? 0), 0)
  const winner: Side = hpLeft('left') >= hpLeft('right') ? 'left' : 'right'

  return { spells, hits, maxHp: new Map(units.map(unit => [unit.id, unit.maxHp])), end, survivors, winner }
}

/** The first fight from `seed` on that ends with one host wiped out in time (and, if one is forced, with that host winning). */
const playOut = ({ seed, forced }: BattleRequest): Plan => {
  let plan = run(seed, forced)

  for (let attempt = 0; attempt < SEEDS_TO_TRY; attempt++) {
    plan = run(seed + attempt, forced)

    if (plan.end < LONGEST_FIGHT && plan.spells.length <= MOST_SPELLS && (forced === undefined || plan.winner === forced)) return plan
  }

  return plan
}

const KEPT_PLANS = 4
const cache = new Map<string, Plan>()

/** The fight for a request, worked out once (the last few are kept, since the app asks for the same one several times). */
export const planFor = (request: BattleRequest): Plan => {
  const key = `${request.seed}:${request.forced ?? ''}`
  const cached = cache.get(key)

  if (cached !== undefined) return cached
  const plan = playOut(request)

  cache.set(key, plan)
  if (cache.size > KEPT_PLANS) cache.delete(cache.keys().next().value ?? key)

  return plan
}
