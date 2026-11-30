// Shared pieces of every sword-formation scene: the moonlit sky, ink mountains, drifting clouds
// and the sword shape. Pure vector, animated with CSS inside the Svg. Each moving part has a
// resting place in the plain markup, so a person who asked for reduced motion still sees a
// finished picture.

import { arrayRing } from './array-ring.js'
import { atmosphere } from './atmosphere.js'
import { nightSea } from './night-sea.js'
import { SWORD_DESIGNS } from './sword-designs.js'

export type SwordColor = { id: string; glow: string }

export const JADE: SwordColor = { id: 'jade', glow: '#38bdf8' }
export const GOLD: SwordColor = { id: 'gold', glow: '#eab308' }
export const VIOLET: SwordColor = { id: 'violet', glow: '#a855f7' }
export const FIRE: SwordColor = { id: 'fire', glow: '#f97316' }

/** The moon's centre and radius in the 1600x900 scene, shared so formations can aim at it. */
export const MOON = { x: 1312, y: 180, r: 148 } as const

const SEA = nightSea(MOON.x)
const ATMOSPHERE = atmosphere(MOON)

export const TRAIL_GRADIENTS = [JADE, GOLD, VIOLET, FIRE]
  .map(
    color => `
  <linearGradient id="trail-${color.id}" x1="1" y1="0" x2="0" y2="0">
    <stop offset="0" stop-color="${color.glow}" stop-opacity="1"/>
    <stop offset="1" stop-color="${color.glow}" stop-opacity="0"/>
  </linearGradient>`,
  )
  .join('')

/** One sword (its art from sword-designs) pointing along +x, with a fading trail behind it. The caller places and animates it. */
export const sword = (color: SwordColor, cls: string): string => `
  <g class="${cls}">
    <ellipse cx="80" cy="0" rx="110" ry="13" fill="${color.glow}" opacity="0.2"/><rect x="-170" y="-1.4" width="170" height="2.8" fill="url(#trail-${color.id})"/>${SWORD_DESIGNS[color.id] ?? ''}
  </g>`

/** A sword that bobs gently in its own frame, three phases rotated by index. */
export const hovering = (color: SwordColor, index: number, scale = 1): string =>
  `<g class="bob-${index % 3}"><g transform="scale(${scale})">${sword(color, '')}</g></g>`

const cloud = (cls: string, opacity: number): string => `
  <g class="${cls}" opacity="${opacity}">
    <ellipse cx="0" cy="0" rx="260" ry="20" fill="url(#cloud)"/>
    <ellipse cx="-110" cy="-14" rx="150" ry="16" fill="url(#cloud)"/>
    <ellipse cx="120" cy="12" rx="190" ry="14" fill="url(#cloud)"/>
  </g>`

export const BASE_CSS = `
  .drift-a { animation: drift 150s linear infinite; }
  .drift-b { animation: drift 210s linear infinite; animation-delay: -90s; }
  .drift-c { animation: drift 260s linear infinite; animation-delay: -40s; }
  @keyframes drift { from { transform: translateX(-700px); } to { transform: translateX(1500px); } }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .array-outer { animation: spin 150s linear infinite; }
  .array-inner { animation: spin 95s linear infinite reverse; }
  @keyframes bob { from { transform: translateY(-3px); } to { transform: translateY(3px); } }
  .bob-0 { animation: bob 3.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  .bob-1 { animation: bob 4.1s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; animation-delay: -1.3s; }
  .bob-2 { animation: bob 3.7s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; animation-delay: -2.4s; }`

const sky = (haze: string): string => `
  <rect width="1600" height="900" fill="url(#sky)"/>${haze}
  <g>
    <circle cx="${MOON.x}" cy="${MOON.y}" r="600" fill="url(#halo)"/>
    <circle cx="${MOON.x}" cy="${MOON.y}" r="${MOON.r}" fill="#efe6c6" opacity="0.85"/>
    <circle cx="${MOON.x}" cy="${MOON.y}" r="${MOON.r}" fill="none" stroke="#fff6d8" stroke-width="3" opacity="0.85"/>
    <circle cx="${MOON.x - 40}" cy="${MOON.y - 28}" r="128" fill="#f7f1da" opacity="0.3"/>
  </g>
  <g transform="translate(1000 170)">${cloud('drift-b', 0.9)}</g>
  <g transform="translate(700 330)">${cloud('drift-a', 0.75)}</g>
  <g transform="translate(900 560)">${cloud('drift-c', 0.65)}</g>
  ${ATMOSPHERE.markup}${SEA.markup}`

/** What a sword formation draws: its markup, its CSS and an optional glow behind the array. */
export type FormationParts = { body: string; css: string; haze?: string }

/** The coloured glow some formations lay behind the array. */
export const HAZE_DEF = `
  <radialGradient id="haze" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#a855f7" stop-opacity="0.35"/>
    <stop offset="1" stop-color="#a855f7" stop-opacity="0"/>
  </radialGradient>`

/** Wraps a formation (its markup and its CSS) in the shared sky. `haze` adds a coloured glow behind the moon. */
export const frame = (formation: FormationParts, hasRing = true): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#050b11"/>
    <stop offset="0.7" stop-color="#091118"/>
    <stop offset="1" stop-color="#0d1c27"/>
  </linearGradient>
  <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#f1e8c8" stop-opacity="0.4"/>
    <stop offset="0.45" stop-color="#cfd9e0" stop-opacity="0.2"/>
    <stop offset="1" stop-color="#cfd9e0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="cloud" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#b9c8d3" stop-opacity="0.85"/>
    <stop offset="0.6" stop-color="#b9c8d3" stop-opacity="0.7"/>
    <stop offset="1" stop-color="#b9c8d3" stop-opacity="0"/>
  </radialGradient>
${HAZE_DEF}${SEA.defs}${ATMOSPHERE.defs}${TRAIL_GRADIENTS}
</defs>
<style>${BASE_CSS}${SEA.css}${ATMOSPHERE.css}${formation.css}
</style>${sky(formation.haze ?? '')}${hasRing ? arrayRing() : ''}<g>${formation.body}</g>
</svg>`
