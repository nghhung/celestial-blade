import type { Plan } from './battlefield-battle-sim.js'

// What each hit does to a unit's drawing. A unit that is hit dims by how much of its hit points are gone; at 0 it fades
// out, and stays gone until the app swaps the battle for the plain scene. Each unit is a drawn element with a class "u-<id>", so
// this is one CSS rule per unit that was ever hit, listing its animations in order.

const HURT_AT = [0.75, 0.5, 0.25] as const
const HURT_SECONDS = 0.2
const DIE_SECONDS = 0.3

/** Dim level 1 (barely scratched) to 4 (nearly gone) for the share of hit points left. */
const hurtLevel = (shareLeft: number): number => HURT_AT.findIndex(limit => shareLeft > limit) + 1 || HURT_AT.length + 1

export const unitCss = (plan: Plan): string => {
  return [...plan.hits.entries()].map(([id, hits]) => {
    const maxHp = plan.maxHp.get(id) ?? 1
    const steps = hits.map(hit => (hit.left > 0 ? `uh${hurtLevel(hit.left / maxHp)} ${HURT_SECONDS}s ${hit.time.toFixed(2)}s forwards` : `ud ${DIE_SECONDS}s ${hit.time.toFixed(2)}s forwards`))

    return `.u-${id}{animation:${steps.join(',')}}`
  }).join('')
}
