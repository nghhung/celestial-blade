import { battleGroundMarkup, battleSkyMarkup } from './battlefield-battle.js'
import type { Plan } from './battlefield-battle-sim.js'
import { battleDefs, battleTimelineCss } from './battlefield-battle-timeline.js'
import { unitCss } from './battlefield-battle-units.js'
import { fleetCss,fleetDefs, fleetMarkup, groundFlashDefs, groundFlashMarkup } from './battlefield-fleet.js'
import { ridgeCss, ridgeDefs, ridgeMarkup } from './battlefield-ridge.js'
import { branchedBolt, stormFlashCss } from './lightning.js'
import { svgShell } from './scene-shell.js'
import type { SkyLayer } from './sky-layer.js'

// The Battlefield, drawn as ink and silhouette: a deep night sky (#0d0a12 down to #1a0d16), one large
// dim blood moon behind thin cloud, a near-black ridge of mountains with a graveyard of planted
// swords along the foot, two massed fleets of war ships (a jade-and-gold host on the left, a red-and-purple one on the
// right) with V-formations of sword riders gathering at either side, and a single quiet accent, a thin bolt in far high cloud every ten seconds.
// Everything else is still, so the eye goes to the sword formation flying overhead.
const SKY_TOP = '#0d0a12'
const SKY_BOTTOM = '#1a0d16'
const MOON = { x: 1248, y: 234, r: 170 }
const STORM_SECONDS = 10
const STORM_DELAY = -4
const STORM_PEAK = 0.4

const defs = `
  <linearGradient id="war-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${SKY_TOP}"/>
    <stop offset="1" stop-color="${SKY_BOTTOM}"/>
  </linearGradient>
  <radialGradient id="blood-moon" cx="0.45" cy="0.42" r="0.6">
    <stop offset="0" stop-color="#c2410c"/>
    <stop offset="0.7" stop-color="#9a3412"/>
    <stop offset="1" stop-color="#7c2d12"/>
  </radialGradient>
  <radialGradient id="blood-halo" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#e2542c" stop-opacity="0.28"/>
    <stop offset="1" stop-color="#e2542c" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="blood-cloud" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#7a3a45" stop-opacity="0.6"/>
    <stop offset="1" stop-color="#7a3a45" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="storm-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#d8b4fe" stop-opacity="0.9"/>
    <stop offset="0.5" stop-color="#a78bfa" stop-opacity="0.35"/>
    <stop offset="1" stop-color="#a78bfa" stop-opacity="0"/>
  </radialGradient>${ridgeDefs}${fleetDefs}${groundFlashDefs}`

const css = `${ridgeCss}${fleetCss}
  .glow-0 { animation: glow-flash ${STORM_SECONDS}s ease-out infinite; animation-delay: ${STORM_DELAY}s; }
  .bolt-0 { animation: bolt-flash ${STORM_SECONDS}s ease-out infinite; animation-delay: ${STORM_DELAY}s; }
  ${stormFlashCss(STORM_PEAK)}`

/** The sky: gradient, the moon with its halo, and thin cloud drifting across it. */
const sky = (): string => `
  <rect width="1600" height="900" fill="url(#war-sky)"/>
  <circle cx="${MOON.x}" cy="${MOON.y}" r="${MOON.r * 2.2}" fill="url(#blood-halo)"/>
  <circle cx="${MOON.x}" cy="${MOON.y}" r="${MOON.r}" fill="url(#blood-moon)" opacity="0.78"/>
  <g transform="translate(${MOON.x - 380} ${MOON.y - 24})"><g class="drift-a" opacity="0.7"><ellipse cx="0" cy="0" rx="330" ry="15" fill="url(#blood-cloud)"/><ellipse cx="-120" cy="10" rx="220" ry="10" fill="url(#blood-cloud)"/></g></g>
  <g transform="translate(${MOON.x - 460} ${MOON.y + 46})"><g class="drift-c" opacity="0.6"><ellipse cx="0" cy="0" rx="290" ry="12" fill="url(#blood-cloud)"/></g></g>`

/** One pale bolt in far high cloud, with a soft glow in the cloud around it. */
const storm = (): string => {
  const bolt = branchedBolt({ x: 330, y: 105 }, { x: 540, y: 235 }, 7)

  return `
  <ellipse cx="420" cy="140" rx="300" ry="26" fill="url(#blood-cloud)" opacity="0.5"/>
  <ellipse class="glow-0" cx="430" cy="150" rx="380" ry="120" fill="url(#storm-glow)" opacity="0"/>
  <g class="bolt-0" opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="${bolt.main}" stroke="#a78bfa" stroke-width="5" opacity="0.4"/>
    <path d="${bolt.main}" stroke="#f5ecff" stroke-width="1.4"/>
  </g>`
}

/** `formation` is the sword formation flying in the open sky above the field; `plan` adds the one-shot fight of /battle. */
export const battlefield = (formation: SkyLayer, plan?: Plan): string => {
  const isBattle = plan !== undefined
  const hitIds = isBattle ? new Set(plan.hits.keys()) : undefined
  const fight = isBattle ? battleSkyMarkup(plan) : ''
  const aftermath = isBattle ? battleGroundMarkup() : ''
  const body = `${sky()}${storm()}${fleetMarkup(hitIds)}${formation.markup}${fight}${ridgeMarkup()}${groundFlashMarkup()}${aftermath}`
  const battleParts = isBattle ? { defs: battleDefs, css: `${battleTimelineCss(plan)}\n  ${unitCss(plan)}` } : { defs: '', css: '' }

  return svgShell({ defs: `${defs}${formation.defs}${battleParts.defs}`, css: `${css}${formation.css}${battleParts.css}`, body })
}
