import { CHARGE_SECONDS, CHARGE_START, CONTACT_OFFSET } from './battlefield-battle-motion.js'
import type { Side } from './battlefield-battle-motion.js'
import { boltDefs } from './battlefield-battle-effects.js'
import type { Plan } from './battlefield-battle-sim.js'

// The clock of /battle. The fight is worked out first (battlefield-battle-sim.ts), so its length depends on how it goes:
// riders charge, units cast and fall on their own seconds, and when the last enemy falls the winner glows, then the
// field settles into the standoff (the app swaps in the plain scene, which brings every fallen unit back). Nothing here strobes: the app freezes its
// GPU scene (the cursor sword) for flashing, so the field-wide effects are slow ramps and every impact is a small, soft bloom.

export type Winner = Side

const VICTORY_AFTER_END = 0.8
const RESTORE_AFTER_END = 5
const TAIL_SECONDS = 1.5
const FADE_IN = 0.6
const FADE_OUT = 0.8

export type Timing = { end: number; victory: number; restore: number; total: number }

export const timingFor = ({ end }: Plan): Timing => {
  const restore = end + RESTORE_AFTER_END

  return { end, victory: end + VICTORY_AFTER_END, restore, total: restore + TAIL_SECONDS }
}

/** How long the app should keep the battle backdrop before returning to the (identical-looking) standoff. */
export const battleMs = (plan: Plan): number => (timingFor(plan).total + 0.5) * 1000

type Stop = readonly [number, string]

/** A keyframes block plus the rule that plays it once across the whole fight and holds its last stop. */
const track = (name: string, stops: readonly Stop[], total: number): string => {
  const percent = (second: number): string => `${((second / total) * 100).toFixed(2)}%`
  const first = stops[0]
  const last = stops[stops.length - 1]
  const body = stops.map(([second, style]) => `${percent(second)} { ${style} }`).join(' ')
  const opening = first !== undefined && first[0] > 0 ? `0% { ${first[1]} } ` : ''
  const closing = last !== undefined && last[0] < total ? ` 100% { ${last[1]} }` : ''

  return `@keyframes ${name} { ${opening}${body}${closing} }
  .${name} { animation: ${name} ${total}s linear 1 both; }`
}

/** Each host's riders surge to the middle line, hold it, and step back as the field restores. */
const chargeTrack = (side: Side, { restore, total }: Timing): string => {
  const shift = (distance: number): string => `transform: translateX(${distance * (side === 'left' ? 1 : -1)}px);`

  return track(`charge-${side}`, [[CHARGE_START, shift(0)], [CHARGE_START + CHARGE_SECONDS, shift(CONTACT_OFFSET)], [restore - 0.3, shift(CONTACT_OFFSET)], [total - 0.8, shift(0)]], total)
}

// The red vignette and the glowing ground grow with the fight and clear by the end.
const moodTracks = ({ end, victory, restore, total }: Timing): string => `${track('b-tint', [[0, 'opacity: 0;'], [CHARGE_START, 'opacity: 0.08;'], [end * 0.4, 'opacity: 0.25;'], [end, 'opacity: 0.5;'], [victory, 'opacity: 0.2;'], [restore, 'opacity: 0.1;'], [total, 'opacity: 0;']], total)}
  ${track('b-ground', [[0, 'opacity: 0;'], [CHARGE_START, 'opacity: 0.15;'], [end * 0.5, 'opacity: 0.5;'], [end, 'opacity: 0.9;'], [victory, 'opacity: 0.4;'], [restore, 'opacity: 0.15;'], [total, 'opacity: 0;']], total)}
  ${track('bw-victory', [[victory, 'opacity: 0;'], [victory + FADE_IN, 'opacity: 1;'], [restore - FADE_OUT, 'opacity: 1;'], [restore, 'opacity: 0;']], total)}`

/** The rules every spell, hit and fall shares; each unit and spell sets its own start second inline. */
const SHARED_CSS = `
  .bolts > use { animation-name: s; animation-timing-function: linear; animation-iteration-count: 1; animation-duration: calc(var(--t) * 1s); animation-delay: calc(var(--f) * 1s); opacity: 0; }
  @keyframes s { 0% { transform: translate(calc(var(--a) * 1px), calc(var(--b) * 1px)); opacity: 0; } 8% { opacity: 1; } 82% { transform: translate(calc(var(--c) * 1px), calc(var(--d) * 1px)) scale(1); opacity: 1; } 90% { transform: translate(calc(var(--c) * 1px), calc(var(--d) * 1px)) scale(2.6); opacity: 1; } 100% { transform: translate(calc(var(--c) * 1px), calc(var(--d) * 1px)) scale(4.4); opacity: 0; } }
  .zap { animation: zap 0.7s ease-out 1; }
  @keyframes zap { 0% { opacity: 0; } 12% { opacity: 1; } 60% { opacity: 0.9; } 100% { opacity: 0; } }
  .pop { transform-box: fill-box; transform-origin: center; animation: pop 0.9s ease-out 1; }
  @keyframes pop { 0% { transform: scale(0.3); opacity: 0; } 25% { opacity: 0.7; } 100% { transform: scale(1.5); opacity: 0; } }
  @keyframes ud { to { opacity: 0; } }
  @keyframes uh1 { to { opacity: 0.85; } }
  @keyframes uh2 { to { opacity: 0.65; } }
  @keyframes uh3 { to { opacity: 0.45; } }
  @keyframes uh4 { to { opacity: 0.3; } }
  .b-rays { transform-box: fill-box; transform-origin: center; animation: b-rays 14s linear infinite; }
  @keyframes b-rays { to { transform: rotate(360deg); } }
  .rk-pulse { animation-duration: 1.4s; }`

/** When a host's last cultivator falls its ships (whatever is left of the fleet) sink and dim. */
const ruinTrack = (plan: Plan, { end, restore, total }: Timing): string => {
  const loser: Side = plan.winner === 'left' ? 'right' : 'left'

  return track(`host-${loser}`, [
    [end, 'opacity: 1; transform: translateY(0);'],
    [end + 0.5, 'opacity: 0.9; transform: translateY(8px);'],
    [end + 1.4, 'opacity: 0.18; transform: translateY(60px);'],
    [restore - 0.2, 'opacity: 0.18; transform: translateY(60px);'],
  ], total)
}

export const battleTimelineCss = (plan: Plan): string => {
  const timing = timingFor(plan)

  return `${moodTracks(timing)}
  ${chargeTrack('left', timing)}
  ${chargeTrack('right', timing)}
  ${ruinTrack(plan, timing)}${SHARED_CSS}`
}

export const battleDefs = `${boltDefs}
  <radialGradient id="b-flash" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffffff" stop-opacity="1"/><stop offset="0.4" stop-color="#ffe9a8" stop-opacity="0.6"/><stop offset="1" stop-color="#ff9a5a" stop-opacity="0"/></radialGradient>
  <radialGradient id="b-vignette" cx="0.5" cy="0.5" r="0.75"><stop offset="0.45" stop-color="#7f1d1d" stop-opacity="0"/><stop offset="1" stop-color="#b91c1c" stop-opacity="0.75"/></radialGradient>
  <radialGradient id="b-ground" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#ffd27a" stop-opacity="0.85"/><stop offset="0.5" stop-color="#ef4444" stop-opacity="0.4"/><stop offset="1" stop-color="#ef4444" stop-opacity="0"/></radialGradient>
  <radialGradient id="b-victory" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff3b8" stop-opacity="0.7"/><stop offset="0.5" stop-color="#fbbf24" stop-opacity="0.3"/><stop offset="1" stop-color="#fbbf24" stop-opacity="0"/></radialGradient>`
