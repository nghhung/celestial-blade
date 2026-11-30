import { pagoda } from './immortal-sect-grandeur.js'

// Floating Immortal Peaks: floating immortal peaks. Each is one craggy rock with a cloud collar and tiny
// roofed halls and towers on its crags, breathing up and down very slowly. The main peak stands
// mid-right; smaller, paler ones recede to the left and into the distance.

const ROCK_PATH =
  'M-180 0 L-150 -40 L-110 -110 L-70 -90 L-40 -190 L-10 -260 L20 -330 L50 -250 L75 -200 L100 -120 L140 -60 L180 0 L150 40 L120 90 L90 120 L70 180 L40 230 L15 270 L-10 220 L-40 170 L-70 130 L-110 90 L-150 40 Z'
const FACETS = 'M-70 -90 L-40 -190 M-10 -260 L-20 -120 M20 -330 L10 -150 L60 -60 M50 -250 L40 -120 M-40 170 L-10 60 M40 230 L30 100'
const SUMMIT = { x: 20, y: -330 } as const
const WARM = '#ffd27a'
const ROOF = '#f0c565'
const DARK = '#0a1a26'
const RIM = '#6fd6f0'

/** A curved-roof hall, its base at (x, y), with warm lit windows and lantern glows. */
const hall = (x: number, y: number, scale: number): string => `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect x="-30" y="-4" width="60" height="4" fill="${DARK}"/>
    <rect x="-20" y="-22" width="40" height="18" fill="${DARK}" stroke="${RIM}" stroke-width="1"/>
    <path d="M-12 -18v8M-2 -18v8M8 -18v8" stroke="${WARM}" stroke-width="3" opacity="0.85"/>
    <path d="M-36 -22 Q-20 -26 -14 -34 Q0 -42 14 -34 Q20 -26 36 -22 Q0 -32 -36 -22 Z" fill="${DARK}" stroke="${ROOF}" stroke-width="1.4"/>
    <path d="M-18 -34 Q-8 -38 -4 -46 Q0 -52 4 -46 Q8 -38 18 -34 Q0 -41 -18 -34 Z" fill="${DARK}" stroke="${ROOF}" stroke-width="1.2"/>
    <path d="M0 -52 V-62" stroke="${ROOF}" stroke-width="1.6"/>
    <circle cx="-24" cy="-18" r="7" fill="url(#lantern)"/><circle cx="24" cy="-18" r="7" fill="url(#lantern)"/>
  </g>`

/** A two-tier bell tower with a lantern lit under the upper roof. */
const tower = (x: number, y: number, scale: number): string => `<g transform="translate(${x} ${y}) scale(${scale})">
    <rect x="-9" y="-30" width="18" height="30" fill="${DARK}" stroke="${RIM}" stroke-width="1"/>
    <path d="M-16 -30 Q-8 -34 0 -44 Q8 -34 16 -30 Z" fill="${DARK}" stroke="${ROOF}" stroke-width="1.2"/>
    <rect x="-7" y="-52" width="14" height="10" fill="${DARK}" stroke="${RIM}" stroke-width="1"/>
    <path d="M-13 -52 Q-6 -55 0 -64 Q6 -55 13 -52 Z" fill="${DARK}" stroke="${ROOF}" stroke-width="1.2"/>
    <path d="M0 -64 V-74" stroke="${ROOF}" stroke-width="1.4"/>
    <circle cx="0" cy="-47" r="8" fill="url(#lantern)"/><circle cx="0" cy="-47" r="1.6" fill="${WARM}"/>
  </g>`

export type Peak = { x: number; y: number; scale: number; opacity: number; seconds: number; delay: number; isMain: boolean; hasPagoda?: boolean }

// Far to near, so near peaks cover far ones. Paler and smaller means farther.
export const PEAKS: readonly Peak[] = [
  { x: 930, y: 500, scale: 0.26, opacity: 0.55, seconds: 17, delay: -3, isMain: false },
  { x: 400, y: 600, scale: 0.34, opacity: 0.65, seconds: 19, delay: -8, isMain: false },
  { x: 700, y: 560, scale: 0.5, opacity: 0.8, seconds: 16, delay: -5, isMain: false, hasPagoda: true },
  { x: 1440, y: 540, scale: 0.42, opacity: 0.75, seconds: 18, delay: -11, isMain: false, hasPagoda: true },
  { x: 1120, y: 585, scale: 0.9, opacity: 1, seconds: 15, delay: -1, isMain: true },
]

/** Where a peak's summit sits in the scene. */
export const summitOf = (peak: Peak): { x: number; y: number } => ({
  x: peak.x + SUMMIT.x * peak.scale,
  y: peak.y + SUMMIT.y * peak.scale,
})

const peakMarkup = (peak: Peak, index: number): string => {
  // The main peak carries a seven-storey pagoda on its summit, the two nearest others a five-storey one.
  const crown = peak.isMain
    ? `<g transform="translate(${SUMMIT.x} ${SUMMIT.y + 6})">${pagoda(7, 0.82)}</g>`
    : peak.hasPagoda
      ? `<g transform="translate(${SUMMIT.x} ${SUMMIT.y + 6})">${pagoda(5, 0.95)}</g>`
      : hall(SUMMIT.x, SUMMIT.y, 1.1)
  const buildings = crown + (peak.isMain ? hall(-110, -110, 0.8) + tower(100, -120, 1.1) + hall(-40, -190, 0.6) : '')

  return `
  <g transform="translate(${peak.x} ${peak.y}) scale(${peak.scale})" opacity="${peak.opacity}"><g class="pk-${index}">
    <path d="${ROCK_PATH}" fill="url(#rock)" stroke="#6fd6f0" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="${FACETS}" fill="none" stroke="${RIM}" stroke-width="1.5" opacity="0.5"/>
    ${buildings}
    <ellipse cx="0" cy="8" rx="260" ry="26" fill="url(#cloud)" opacity="0.6"/>
  </g></g>`
}

export const peaksMarkup = (): string => PEAKS.map(peakMarkup).join('')

export const peaksDefs = `
  <linearGradient id="rock" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#3a9ab4"/>
    <stop offset="0.45" stop-color="#1d5878"/>
    <stop offset="1" stop-color="#0a2236"/>
  </linearGradient>`

export const peaksCss = `
  ${PEAKS.map(
    (peak, index) => `.pk-${index} { animation: breathe ${peak.seconds}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; animation-delay: ${peak.delay}s; }`,
  ).join('\n  ')}
  @keyframes breathe { from { transform: translateY(-7px); } to { transform: translateY(7px); } }`
