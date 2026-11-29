import type { SkyLayer } from './sky-layer.js'

// Kiếm tu ngự kiếm (Sword cultivators riding a flying sword): a pair of immortals, husband and wife, flying together in silhouette,
// leaning into the wind on a slim jade sword, held close in an embrace, her head resting against his shoulder.
// Long hair, wide sleeves and sash stream back and ripple; a curling ribbon of sword qi follows.
// Drawn pointing right with the feet at the origin, then tilted along the flight line.
const ROBE = '#22384f'
const RIM = '#7a99b5'
const JADE = '#38bdf8'
const LEAN_DEGREES = 12
const FLIGHT_DEGREES = -18
const CULTIVATOR_SCALE = 1.1
const CROSS_SECONDS = 30
const CROSS_DELAY = -12.5
const START_X = -120
const END_X = 900
const END_Y = -310
const BASE_Y = 520

const SWORD = `
  <path d="M-34 0 C-100 -14 -160 14 -240 2 S-340 -10 -400 6" fill="none" stroke="url(#sword-qi)" stroke-width="9" stroke-linecap="round" opacity="0.3"/>
  <path d="M-34 0 C-100 -14 -160 14 -240 2 S-340 -10 -400 6" fill="none" stroke="url(#sword-qi)" stroke-width="3" stroke-linecap="round"/>
  <path d="M-34 4 C-90 12 -150 -6 -220 8" fill="none" stroke="url(#sword-qi)" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
  <ellipse cx="16" cy="0" rx="78" ry="6" fill="${JADE}" opacity="0.22"/>
  <path d="M-46 2 L80 0 L-46 -2 Z" fill="#cffafe" stroke="${JADE}" stroke-width="1.2"/>`

// Hair and sash are thin tapering strokes, the sleeves and robe tail narrow ribbons, all hung from the
// body and rippling about their right edge. Lighter than the robe so the silhouette reads on the sky.
const STRAND = '#4a6d8c'
const MAN_TRAIL = `
  <g class="flutter"><g fill="none" stroke="${STRAND}" stroke-linecap="round">
    <path d="M-1 -64 C-18 -66 -30 -56 -54 -63" stroke-width="3"/>
    <path d="M0 -62 C-20 -60 -34 -48 -64 -53" stroke-width="2.3"/>
    <path d="M1 -60 C-16 -54 -28 -42 -56 -42" stroke-width="1.6"/>
  </g></g>
  <g class="flutter" style="animation-delay:-0.6s"><path d="M-4 -24 Q-24 -24 -48 -12 Q-28 -12 -17 -6 Q-9 -9 -3 -5 Z" fill="${ROBE}" stroke="${RIM}" stroke-width="0.6"/></g>
  <g class="flutter" style="animation-delay:-1.1s">
    <path d="M-1 -48 C-14 -56 -30 -54 -48 -44 C-32 -46 -18 -43 -3 -42 Z" fill="${ROBE}" stroke="${RIM}" stroke-width="0.6"/>
    <path d="M0 -32 C-24 -38 -46 -24 -76 -32 M2 -29 C-28 -21 -56 -32 -90 -19" fill="none" stroke="${STRAND}" stroke-width="2" stroke-linecap="round"/>
  </g>
`

const MAN_BODY = `
  <path d="M-3 -4 V0 M3 -4 V0" stroke="${ROBE}" stroke-width="3" stroke-linecap="round"/>
  <path d="M-4 -4 L-5 -22 Q-6 -34 -2 -44 Q-1 -52 2 -54 Q6 -52 6 -44 Q7 -34 5 -22 L4 -4 Z" fill="${ROBE}" stroke="${RIM}" stroke-width="0.7"/>
  <circle cx="3" cy="-60" r="4.6" fill="${ROBE}" stroke="${RIM}" stroke-width="0.7"/>
  <circle cx="2.5" cy="-65.5" r="1.8" fill="${ROBE}"/>
  <path d="M5 -48 Q15 -47 25 -39 Q15 -39 6 -43 Z" fill="${ROBE}" stroke="${RIM}" stroke-width="0.6"/>`

// The wife stands behind her husband: hair in a bun with long strands, a wide skirt and long shawl ribbons
// streaming back, one hand reaching to his. Lighter and softer than the man so the two read apart.
const WIFE_ROBE = '#2e4a66'
const WIFE_RIM = '#a4bdd3'
const WIFE_STRAND = '#5b86a3'
const WOMAN_TRAIL = `
  <g class="flutter" style="animation-delay:-0.3s"><g fill="none" stroke="${WIFE_STRAND}" stroke-linecap="round">
    <path d="M-1 -56 C-20 -58 -36 -46 -66 -54" stroke-width="3"/>
    <path d="M0 -54 C-22 -50 -38 -36 -72 -40" stroke-width="2.4"/>
    <path d="M1 -52 C-18 -44 -32 -30 -62 -28" stroke-width="1.6"/>
  </g></g>
  <g class="flutter" style="animation-delay:-0.8s"><path d="M-4 -24 Q-30 -28 -60 -10 Q-36 -9 -26 -3 Q-14 -7 -3 -3 Z" fill="${WIFE_ROBE}" stroke="${WIFE_RIM}" stroke-width="0.6"/></g>
  <g class="flutter" style="animation-delay:-1.3s"><g fill="none" stroke="${WIFE_STRAND}" stroke-linecap="round">
    <path d="M2 -42 C-18 -52 -42 -38 -76 -48" stroke-width="2.2"/>
    <path d="M3 -40 C-22 -32 -50 -46 -88 -34" stroke-width="1.8"/>
  </g></g>
`

const WOMAN_BODY = `
  <path d="M-3 -4 V0 M3 -4 V0" stroke="${WIFE_ROBE}" stroke-width="3" stroke-linecap="round"/>
  <path d="M-4 -4 L-5 -22 Q-5 -32 -2 -40 Q0 -46 2 -46 Q5 -46 5 -40 Q6 -32 5 -22 L4 -4 Z" fill="${WIFE_ROBE}" stroke="${WIFE_RIM}" stroke-width="0.7"/>
  <circle cx="3" cy="-52" r="4.4" fill="${WIFE_ROBE}" stroke="${WIFE_RIM}" stroke-width="0.7"/>
  <circle cx="2" cy="-58.5" r="2.3" fill="${WIFE_ROBE}" stroke="${WIFE_RIM}" stroke-width="0.5"/>
  <path d="M6 -61 L11 -66" stroke="#eab308" stroke-width="1.2" stroke-linecap="round"/>`

// The embrace, in the pair's own frame: his arm round her shoulders, hers round his waist, drawn over both bodies.
const EMBRACE = `
  <path d="M10 -45 Q1 -48 -9 -42" fill="none" stroke="${RIM}" stroke-width="4.4" stroke-linecap="round" opacity="0.7"/>
  <path d="M10 -45 Q1 -48 -9 -42" fill="none" stroke="${ROBE}" stroke-width="3" stroke-linecap="round"/>
  <path d="M-8 -37 Q-1 -31 11 -31" fill="none" stroke="${WIFE_RIM}" stroke-width="3.8" stroke-linecap="round" opacity="0.7"/>
  <path d="M-8 -37 Q-1 -31 11 -31" fill="none" stroke="${WIFE_ROBE}" stroke-width="2.6" stroke-linecap="round"/>`

/** The sword-qi gradient the cultivator's trail paints with. */
export const CULTIVATOR_DEFS = `
  <linearGradient id="sword-qi" gradientUnits="userSpaceOnUse" x1="-34" y1="0" x2="-400" y2="0">
    <stop offset="0" stop-color="#a5f3fc" stop-opacity="0.95"/>
    <stop offset="1" stop-color="${JADE}" stop-opacity="0"/>
  </linearGradient>`

/** The couple on the sword with its qi trail, pointing right, feet at the origin; the caller places and scales it. */
export const cultivatorArt = (): string =>
  `<g class="ship-bob">${SWORD}<g transform="rotate(${LEAN_DEGREES})"><g transform="translate(-8 0) rotate(9) scale(0.94)">${WOMAN_TRAIL}</g><g transform="translate(8 0)">${MAN_TRAIL}</g><g transform="translate(-8 0) rotate(9) scale(0.94)">${WOMAN_BODY}</g><g transform="translate(8 0)">${MAN_BODY}</g>${EMBRACE}</g></g>`

/** Ripple for hair, robe and sleeves, and the bob the whole figure hovers with. */
export const CULTIVATOR_STATIC_CSS = `
  .flutter { transform-box: fill-box; transform-origin: 100% 50%; animation: flutter 1.7s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes flutter { from { transform: rotate(-5deg); } to { transform: rotate(6deg); } }`

export const swordCultivator = (): SkyLayer => ({
  defs: CULTIVATOR_DEFS,
  markup: `<g transform="translate(0 ${BASE_Y})"><g class="flyer"><g transform="rotate(${FLIGHT_DEGREES}) scale(${CULTIVATOR_SCALE})">${cultivatorArt()}</g></g></g>`,
  css: `
  .flyer { animation: flyer-cross ${CROSS_SECONDS}s linear infinite; animation-delay: ${CROSS_DELAY}s; }
  @keyframes flyer-cross { 0% { transform: translate(${START_X}px, 0px); opacity: 0; } 8% { opacity: 1; } 92% { opacity: 1; } 100% { transform: translate(${END_X}px, ${END_Y}px); opacity: 0; } }
${CULTIVATOR_STATIC_CSS}`,
})
