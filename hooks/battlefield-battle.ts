import { ELDERS } from './battlefield-elders.js'
import { puffMarkup, raysMarkup, spellMarkup } from './battlefield-battle-effects.js'
import type { Plan } from './battlefield-battle-sim.js'

// /battle's drawing: every spell and every fall the sim worked out (battlefield-battle-sim.ts), the winner's glory, and
// the glow of the ground. The units themselves are the fleet's own riders and elders; battlefield-battle-units.ts dims and
// removes them on the seconds they are hit.

const SKY_WIDTH = 1600
const VICTORY_CENTER = { x: 300, y: 330 }
const VICTORY_RX = 420
const VICTORY_RY = 330
const GREAT_ASCENSION_AIM = 110
const RAY_COUNT = 14
const RAY_NEAR = 50
const RAY_FAR = 180

/** A golden halo over the winner's host, and slow rays round its Great Ascension elder if that elder still stands. */
const victory = (plan: Plan): string => {
  const { winner } = plan
  const halo = winner === 'left' ? VICTORY_CENTER : { x: SKY_WIDTH - VICTORY_CENTER.x, y: VICTORY_CENTER.y }
  const elder = ELDERS.find(one => one.side === winner && one.rank === 'dai-thua')
  const isStanding = elder !== undefined && plan.survivors.has(elder.id)
  const rays = isStanding ? raysMarkup({ x: elder.x, y: elder.y - GREAT_ASCENSION_AIM * elder.scale }, RAY_COUNT, RAY_NEAR, RAY_FAR, '#fde68a') : ''

  return `<ellipse cx="${halo.x}" cy="${halo.y}" rx="${VICTORY_RX}" ry="${VICTORY_RY}" fill="url(#b-victory)"/>${rays}`
}

/** The fight in the sky, above the fleets and the formation, below the ridge. */
export const battleSkyMarkup = (plan: Plan): string => {
  const falls = [...plan.hits.values()].flatMap(hits => hits.filter(hit => hit.left === 0)).map(hit => puffMarkup(hit.spell.target.rank, hit.spell.to, hit.time))

  return `<g class="bolts">${plan.spells.map(spellMarkup).join('')}</g><g>${falls.join('')}</g><g class="bw-victory" opacity="0">${victory(plan)}</g>`
}

const GROUND = { x: SKY_WIDTH / 2, y: 800, rx: 760, ry: 170 }

/** Over the ridge: the ground glowing under the fight, and the red vignette closing in. */
export const battleGroundMarkup = (): string =>
  `<ellipse class="b-ground" cx="${GROUND.x}" cy="${GROUND.y}" rx="${GROUND.rx}" ry="${GROUND.ry}" fill="url(#b-ground)" opacity="0"/>
  <rect class="b-tint" width="${SKY_WIDTH}" height="900" fill="url(#b-vignette)" opacity="0"/>`
