import { BOW_FIGUREHEAD, roofPath, STERN_PLUME } from './sky-spirit-ship.js'

// The war fleets of the two hosts as reusable ship drawings. Each look is drawn once in <defs> and
// placed many times with <use>, so a fleet of twenty ships costs a few kilobytes. Three levels of
// detail: a full flagship with tiered roofs, a gilded figurehead and an energy sail; a plainer
// middle-distance ship; and a tiny far one that is just a hull, a roof and a lantern.
// Left host Tiên Minh (the Immortal Alliance): jade #06b6d4, sky blue #38bdf8, gold #facc15.
// Right host Ma Tông (the Demon Sect): red #ef4444, lightning purple #a855f7, fire orange #f97316.
export type Side = 'left' | 'right'
export type Detail = 'fore' | 'mid' | 'far'

export type Palette = { hull: string; a: string; b: string; c: string }

export const PALETTES: Record<Side, Palette> = {
  left: { hull: '#0b1f2a', a: '#06b6d4', b: '#38bdf8', c: '#facc15' },
  right: { hull: '#1f0b14', a: '#ef4444', b: '#a855f7', c: '#f97316' },
}

/** Angular hull, pointing right: a faceted keel and a sharp raised prow. */
const HULL = 'M-270 -20 L-240 40 L-120 70 L120 70 L250 40 L300 -50 L318 -72 L296 -56 L250 -26 Z'
const SAIL = 'M-120 -22 C-160 -140 -110 -250 -40 -304 C-62 -200 -50 -100 -62 -22 Z'
const CREST = 'M300 -76 Q296 -100 282 -108 M312 -78 Q318 -98 308 -112'

const lantern = (x: number, y: number): string =>
  `<circle cx="${x}" cy="${y}" r="20" fill="url(#lantern)" opacity="0.8"/><circle cx="${x}" cy="${y}" r="5" fill="#ffe2a0"/>`

/** A pavilion tier: walls with one glowing band (no windows) under a curved roof. */
const tier = (p: Palette, centre: number, width: number, bottom: number, height: number, rise: number): string => {
  const top = bottom - height

  return `<rect x="${centre - width / 2}" y="${top}" width="${width}" height="${height}" fill="${p.hull}" stroke="${p.b}" stroke-width="3"/>
    <path d="M${centre - width / 2} ${bottom - height / 2}H${centre + width / 2}" stroke="${p.c}" stroke-width="3" opacity="0.8"/>
    <path d="${roofPath(centre, width, top, rise)}" fill="${p.hull}" stroke="${p.c}" stroke-width="5" stroke-linejoin="round"/>`
}

const flagship = (side: Side, p: Palette): string => `
  <g id="ship-fore-${side}">
    <path d="${SAIL}" fill="url(#sail-${side})"/>
    <path d="${STERN_PLUME}" fill="${p.c}" opacity="0.85"/>
    <path d="${HULL}" fill="${p.hull}" stroke="${p.a}" stroke-width="6" stroke-linejoin="miter"/>
    <path d="M-246 -22H252" stroke="${p.c}" stroke-width="4" opacity="0.9"/>
    ${tier(p, -10, 250, -22, 34, 34)}${tier(p, -10, 168, -90, 30, 30)}${tier(p, -10, 98, -150, 26, 28)}
    <path d="M-10 -208V-240" stroke="${p.c}" stroke-width="5"/><circle cx="-10" cy="-246" r="7" fill="#ffe2a0"/>
    <path d="${BOW_FIGUREHEAD}" fill="${p.c}" stroke="#fff7d6" stroke-width="2"/>
    <path d="${CREST}" fill="none" stroke="${p.c}" stroke-width="5" stroke-linecap="round"/>
    ${lantern(-170, -26)}${lantern(60, -26)}${lantern(300, -60)}
  </g>`

const midShip = (side: Side, p: Palette): string => `
  <g id="ship-mid-${side}">
    <path d="${SAIL}" fill="url(#sail-${side})" opacity="0.85"/>
    <path d="${HULL}" fill="${p.hull}" stroke="${p.a}" stroke-width="7" stroke-linejoin="miter"/>
    ${tier(p, -10, 230, -22, 34, 32)}${tier(p, -10, 130, -90, 28, 28)}
    <path d="${BOW_FIGUREHEAD}" fill="${p.c}"/>
    ${lantern(-170, -26)}${lantern(300, -60)}
  </g>`

const farShip = (side: Side, p: Palette): string => `
  <g id="ship-far-${side}">
    <path d="${HULL}" fill="${p.hull}" stroke="${p.a}" stroke-width="14" stroke-linejoin="miter"/>
    <path d="${roofPath(-10, 230, -22, 60)}" fill="${p.hull}" stroke="${p.c}" stroke-width="14"/>
    <circle cx="300" cy="-60" r="26" fill="#ffe2a0"/>
  </g>`

export const shipDefs = (['left', 'right'] as const)
  .map(side => `${flagship(side, PALETTES[side])}${midShip(side, PALETTES[side])}${farShip(side, PALETTES[side])}`)
  .join('')

export const shipGradients = `
  <linearGradient id="sail-left" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#06b6d4" stop-opacity="0.7"/>
    <stop offset="1" stop-color="#38bdf8" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="sail-right" x1="0" y1="1" x2="0" y2="0">
    <stop offset="0" stop-color="#ef4444" stop-opacity="0.75"/>
    <stop offset="1" stop-color="#a855f7" stop-opacity="0"/>
  </linearGradient>`
