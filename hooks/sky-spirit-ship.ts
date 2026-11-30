import type { SkyLayer } from './sky-layer.js'

// Tiên Cung Linh Chu (The Immortal Palace Spirit Ship), far away: a three-tier pavilion ship of thin curved roofs, soft lantern glow,
// a faint array and a bank of mist round its keel, a phoenix at the bow and a silk of spirit light
// behind. Drawn pointing right in local units, then shrunk to about 140px so it sits in the far
// cloud layer. Lines are bold in local units because the whole thing is scaled down about four times.
const GOLD = '#eab308'
const JADE = '#38bdf8'
const HULL = '#12243a'
const SHIP_SCALE = 0.25
const CROSS_SECONDS = 48
const CROSS_DELAY = -14
const FLIGHT_Y = 230

/** The upswept curved roof over a tier whose walls start at `top`: eaves reach past the walls and rise toward the middle. */
export const roofPath = (centre: number, width: number, top: number, rise: number): string => {
  const left = centre - width / 2
  const right = centre + width / 2
  const eave = 26

  return `M${left - eave} ${top + 4} Q${left - 4} ${top - 2} ${left + 12} ${top - rise * 0.55} Q${centre} ${top - rise * 1.25} ${right - 12} ${top - rise * 0.55} Q${right + 4} ${top - 2} ${right + eave} ${top + 4} Q${centre} ${top - rise * 0.3} ${left - eave} ${top + 4} Z`
}

/** A pavilion tier: slim pillars under a thin upswept roof, no windows. */
const tier = (centre: number, width: number, bottom: number, height: number, rise: number): string => {
  const left = centre - width / 2
  const right = centre + width / 2
  const top = bottom - height
  const pillars = [left + 10, centre, right - 10]
    .map(x => `<path d="M${x} ${top} V${bottom}" stroke="${GOLD}" stroke-width="4" opacity="0.55"/>`)
    .join('')
  const roof = roofPath(centre, width, top, rise)

  return `<rect x="${left}" y="${top}" width="${width}" height="${height}" fill="${HULL}" opacity="0.8"/>${pillars}<path d="${roof}" fill="${HULL}" stroke="${GOLD}" stroke-width="5" stroke-linejoin="round"/>`
}

/** Soft lantern glows: a wide faint halo and a small warm core. */
const lantern = (x: number, y: number): string =>
  `<circle cx="${x}" cy="${y}" r="26" fill="url(#lantern)"/><circle cx="${x}" cy="${y}" r="4.5" fill="#ffe2a0" opacity="0.9"/>`

export const HULL_SHAPE = 'M-262 -22 Q-254 52 -150 66 L110 66 Q232 56 298 -50 Q302 -66 286 -62 Q252 -32 202 -22 Z'
export const BOW_FIGUREHEAD = 'M286 -62 Q304 -88 330 -84 Q318 -76 322 -66 Q304 -68 294 -54 Z'
const BOW_CREST = 'M300 -76 Q296 -100 282 -108 M312 -78 Q318 -98 308 -112'
export const STERN_PLUME = 'M-262 -22 Q-296 -64 -274 -108 Q-264 -66 -240 -32 Z'

export const SHIP_ART = `
  <g class="ss-glow">
    <path d="M-30 -2 C-150 -26 -230 36 -330 6 S-520 -26 -700 18" fill="none" stroke="url(#silk-gold)" stroke-width="22" stroke-linecap="round" opacity="0.75"/>
    <path d="M-30 6 C-130 34 -240 -18 -340 24 S-540 30 -720 -6" fill="none" stroke="url(#silk-jade)" stroke-width="14" stroke-linecap="round" opacity="0.7"/>
    <path d="M-30 -8 C-140 -40 -250 10 -360 -14 S-540 -40 -680 -10" fill="none" stroke="url(#silk-gold)" stroke-width="7" stroke-linecap="round" opacity="0.55"/>
    <ellipse cx="0" cy="104" rx="240" ry="30" fill="url(#jade-glow)" opacity="0.7"/>
    <ellipse class="ss-array" cx="0" cy="104" rx="200" ry="24" fill="none" stroke="${JADE}" stroke-width="4" stroke-dasharray="14 12" opacity="0.7"/>
    <ellipse cx="0" cy="104" rx="130" ry="15" fill="none" stroke="${GOLD}" stroke-width="3" opacity="0.7"/>
    <path d="${STERN_PLUME}" fill="${GOLD}" opacity="0.85"/>
    <path d="${HULL_SHAPE}" fill="${HULL}" stroke="${GOLD}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-246 -22 H204" stroke="${GOLD}" stroke-width="4" opacity="0.8"/>
    ${tier(-10, 250, -22, 34, 34)}
    ${tier(-10, 168, -90, 30, 30)}
    ${tier(-10, 98, -150, 26, 28)}
    <path d="M-10 -208 V-240" stroke="${GOLD}" stroke-width="5"/>
    <circle cx="-10" cy="-246" r="7" fill="#ffe2a0"/>
    ${lantern(-170, -26)}${lantern(-90, -26)}${lantern(60, -26)}${lantern(150, -26)}${lantern(-10, -118)}
    <path d="${BOW_FIGUREHEAD}" fill="${GOLD}" stroke="#fde047" stroke-width="3"/>
    <path d="${BOW_CREST}" fill="none" stroke="#fde047" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="20" cy="76" rx="330" ry="40" fill="url(#cloud)" opacity="0.75"/>
    <ellipse cx="-110" cy="96" rx="250" ry="28" fill="url(#cloud)" opacity="0.6"/>
  </g>`

/** Gradients the ship art paints with. */
export const SPIRIT_SHIP_DEFS = `
  <radialGradient id="jade-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${JADE}" stop-opacity="0.65"/>
    <stop offset="1" stop-color="${JADE}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="silk-gold" gradientUnits="userSpaceOnUse" x1="-30" y1="0" x2="-720" y2="0">
    <stop offset="0" stop-color="#fde047" stop-opacity="0.95"/>
    <stop offset="1" stop-color="${GOLD}" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="silk-jade" gradientUnits="userSpaceOnUse" x1="-30" y1="0" x2="-720" y2="0">
    <stop offset="0" stop-color="#a5f3fc" stop-opacity="0.95"/>
    <stop offset="1" stop-color="${JADE}" stop-opacity="0"/>
  </linearGradient>`

/** The ship's glow, array and mist animations, for any scene that draws the ship. */
export const SPIRIT_SHIP_STATIC_CSS = `
  .ss-glow { animation: ss-glow 4.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes ss-glow { from { opacity: 0.82; } to { opacity: 1; } }
  .ss-array { animation: march 7s linear infinite; }
  @keyframes march { to { stroke-dashoffset: -52; } }`

export const spiritShip = (): SkyLayer => ({
  defs: SPIRIT_SHIP_DEFS,
  markup: `
  <g transform="translate(0 ${FLIGHT_Y})"><g class="spirit-ship"><g class="ship-bob"><g transform="scale(${SHIP_SCALE})"><ellipse cx="-20" cy="-40" rx="360" ry="190" fill="url(#lantern)" opacity="0.32"/>${SHIP_ART}</g></g></g></g>`,
  css: `
  .spirit-ship { animation: spirit-ship-cross ${CROSS_SECONDS}s linear infinite; animation-delay: ${CROSS_DELAY}s; }
  @keyframes spirit-ship-cross { 0% { transform: translateX(300px); opacity: 0; } 5% { opacity: 1; } 95% { opacity: 1; } 100% { transform: translateX(1900px); opacity: 0; } }
${SPIRIT_SHIP_STATIC_CSS}`,
})
