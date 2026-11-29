import { CULTIVATOR_STATIC_CSS } from './sky-cultivator.js'
import { BASE_CSS } from './scene-parts.js'

// The wrapper every non-sea scene shares: the 1600x900 canvas, the soft cloud and lantern glows,
// a blur for mist bands, and the hover/ripple animations the shared art relies on.
const SHARED_DEFS = `
  <radialGradient id="cloud" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#b9c8d3" stop-opacity="0.85"/>
    <stop offset="0.6" stop-color="#b9c8d3" stop-opacity="0.7"/>
    <stop offset="1" stop-color="#b9c8d3" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="lantern" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffd27a" stop-opacity="0.85"/>
    <stop offset="1" stop-color="#ffd27a" stop-opacity="0"/>
  </radialGradient>
  <filter id="soft-mist" x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>`

const SHARED_CSS = `${BASE_CSS}
  .ship-bob { animation: ship-bob 3.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes ship-bob { from { transform: translateY(-4px); } to { transform: translateY(4px); } }${CULTIVATOR_STATIC_CSS}`

export const svgShell = (scene: { defs: string; css: string; body: string }): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs>${SHARED_DEFS}${scene.defs}
</defs>
<style>${SHARED_CSS}${scene.css}
</style>${scene.body}
</svg>`
