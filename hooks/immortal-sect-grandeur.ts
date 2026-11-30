// What makes the Grand Immortal Sect grand: a huge moon behind the peaks with slanted shafts of moonlight, tall
// multi-tier pagodas with glowing windows and gold roofs, and flocks of white cranes crossing the sky. Pure vector,
// animated with CSS. Each moving part has a resting place in the plain markup (reduced motion shows a finished scene).

const GOLD = '#f6cf6a'
const GOLD_BRIGHT = '#ffe9a8'
const DARK = '#0a1a26'
const RIM = '#6fd6f0'
const WARM = '#ffd27a'

export const MOON_SECT = { x: 1190, y: 215, r: 128 } as const

// --- Pagodas ---------------------------------------------------------------------------------------------

/** One tier: a dark hall with lit windows under a curved gold roof that sweeps up at the corners. */
const tier = (level: number, tiers: number): string => {
  const base = -level * 34
  const halfBody = 36 - level * (24 / Math.max(tiers - 1, 1))
  const eave = halfBody + 17

  return `
    <rect x="${-halfBody}" y="${base - 18}" width="${halfBody * 2}" height="18" fill="${DARK}" stroke="${RIM}" stroke-width="1"/>
    <path d="M${-halfBody + 6} ${base - 13}v8M${-halfBody / 3} ${base - 13}v8M${halfBody / 3 - 3} ${base - 13}v8M${halfBody - 9} ${base - 13}v8" stroke="${WARM}" stroke-width="3.2" opacity="0.95"/>
    <path d="M${-eave - 6} ${base - 20} Q${-eave + 6} ${base - 20} ${-halfBody} ${base - 30} Q0 ${base - 40} ${halfBody} ${base - 30} Q${eave - 6} ${base - 20} ${eave + 6} ${base - 20} Q0 ${base - 28} ${-eave - 6} ${base - 20} Z" fill="${DARK}" stroke="${GOLD}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="${-eave}" cy="${base - 18}" r="7" fill="url(#lantern)"/><circle cx="${eave}" cy="${base - 18}" r="7" fill="url(#lantern)"/>`
}

/** A pagoda standing on (0, 0): a broad stair platform, `tiers` stories, a gold spire and a crown of light. */
export const pagoda = (tiers: number, scale: number): string => {
  const top = -tiers * 34 - 30

  return `<g transform="scale(${scale})">
    <ellipse cx="0" cy="${top / 2}" rx="${34 + tiers * 6}" ry="${-top * 0.62}" fill="url(#lantern)" opacity="0.28"/>
    <path d="M-62 0 L-52 -8 H52 L62 0 Z M-48 -8 L-40 -14 H40 L48 -8 Z" fill="${DARK}" stroke="${GOLD}" stroke-width="1.4"/>
    ${Array.from({ length: tiers }, (_, level) => tier(level, tiers)).join('')}
    <path d="M0 ${top + 4} V${top - 26}" stroke="${GOLD_BRIGHT}" stroke-width="2.4"/>
    <path d="M-8 ${top - 8} H8 M-5 ${top - 16} H5" stroke="${GOLD_BRIGHT}" stroke-width="2"/>
    <circle class="sg-crown" cx="0" cy="${top - 32}" r="22" fill="url(#lantern)"/>
    <circle cx="0" cy="${top - 32}" r="5" fill="${GOLD_BRIGHT}"/>
  </g>`
}

// --- The moon and its light ------------------------------------------------------------------------------

const SHAFTS: readonly (readonly [number, number, number, number])[] = [
  [-120, 150, 0.2, 0],
  [-40, 110, 0.26, -4],
  [60, 170, 0.18, -8],
  [150, 120, 0.22, -2],
]

const shaft = ([offset, width, opacity, delay]: readonly [number, number, number, number], index: number): string =>
  `<g class="sg-shaft-${index}" opacity="${opacity}"><path d="M${MOON_SECT.x + offset * 0.2} ${MOON_SECT.y} L${MOON_SECT.x + offset - width / 2} 720 L${MOON_SECT.x + offset + width / 2} 720 Z" fill="url(#sg-shaft)"/></g>`

export const moonMarkup = (): string => `
  <circle cx="${MOON_SECT.x}" cy="${MOON_SECT.y}" r="620" fill="url(#sg-halo)"/>
  ${SHAFTS.map(shaft).join('')}
  <circle cx="${MOON_SECT.x}" cy="${MOON_SECT.y}" r="${MOON_SECT.r}" fill="url(#sg-moon)"/>
  <circle cx="${MOON_SECT.x}" cy="${MOON_SECT.y}" r="${MOON_SECT.r}" fill="none" stroke="#fff8dd" stroke-width="3" opacity="0.85"/>`

// --- Cranes ----------------------------------------------------------------------------------------------

type Flock = { y: number; dx: number; dy: number; seconds: number; delay: number; scale: number; birds: number }

const FLOCKS: readonly Flock[] = [
  { y: 150, dx: 1900, dy: -30, seconds: 46, delay: -12, scale: 1, birds: 5 },
  { y: 330, dx: -1900, dy: 20, seconds: 58, delay: -30, scale: 0.8, birds: 7 },
]

const bird = (x: number, y: number): string =>
  `<g transform="translate(${x} ${y})"><g class="sg-flap"><path d="M-14 -2 Q-7 -12 0 0 Q7 -12 14 -2 Q7 -5 0 4 Q-7 -5 -14 -2 Z" fill="#f4f1e6" stroke="#fffbe6" stroke-width="0.6"/></g></g>`

const flock = (one: Flock, index: number): string => {
  const birds = Array.from({ length: one.birds }, (_, bird_) => {
    const row = Math.ceil(bird_ / 2)
    const side = bird_ % 2 === 0 ? -1 : 1

    return bird(-row * 26, side * row * 18)
  }).join('')
  const start = one.dx < 0 ? 1700 : -150

  return `<g transform="translate(${start} ${one.y}) scale(${one.scale})"><g class="sg-flock-${index}">${birds}</g></g>`
}

export const cranesMarkup = (): string => FLOCKS.map(flock).join('')

export const grandeurDefs = `
  <radialGradient id="sg-halo" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffe9a8" stop-opacity="0.5"/>
    <stop offset="0.4" stop-color="#f0b8d8" stop-opacity="0.22"/>
    <stop offset="1" stop-color="#8b7cf0" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="sg-moon" cx="0.42" cy="0.4" r="0.7">
    <stop offset="0" stop-color="#fffbe6"/>
    <stop offset="0.7" stop-color="#f6e7b0"/>
    <stop offset="1" stop-color="#e9c97c"/>
  </radialGradient>
  <linearGradient id="sg-shaft" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff0b8" stop-opacity="0.75"/>
    <stop offset="1" stop-color="#fff0b8" stop-opacity="0"/>
  </linearGradient>`

export const grandeurCss = `
  .sg-crown { animation: sg-crown 3.6s ease-in-out infinite alternate; }
  @keyframes sg-crown { from { opacity: 0.45; } to { opacity: 1; } }
  ${SHAFTS.map(([, , opacity, delay], index) => `.sg-shaft-${index} { animation: sg-shaft-${index} ${9 + index * 2}s ease-in-out infinite alternate; animation-delay: ${delay}s; }
  @keyframes sg-shaft-${index} { from { opacity: ${opacity * 0.4}; transform: translateX(-14px); } to { opacity: ${opacity}; transform: translateX(14px); } }`).join('\n  ')}
  .sg-flap { animation: sg-flap 1.1s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  @keyframes sg-flap { from { transform: scaleY(0.55); } to { transform: scaleY(1.1); } }
  ${FLOCKS.map((one, index) => `.sg-flock-${index} { animation: sg-flock-${index} ${one.seconds}s linear infinite; animation-delay: ${one.delay}s; }
  @keyframes sg-flock-${index} { from { transform: translate(0px, 0px); } to { transform: translate(${one.dx}px, ${one.dy}px); } }`).join('\n  ')}`
