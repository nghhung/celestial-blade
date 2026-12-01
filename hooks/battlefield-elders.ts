// The high cultivators behind each fleet's riders. The riders in front are Truc Co (Foundation Establishment): plain
// figures on swords. Behind them stand stronger ones, each rank more splendid than the last:
//   Kim Dan (Golden Core)         a golden core burning at the chest, a gold aura and ring
//   Nguyen Anh (Nascent Soul)     a violet aura, and a small soul that floats beside the body with its own halo
//   Hoa Than (Spirit Transforming) a giant translucent avatar rising behind, crowned with a halo and rays
//   Dai Thua (Great Ascension)    a towering avatar with winged light, three halos, twelve rays and a lotus throne
// Each rank is drawn once as a symbol and reused; the sword and robe trim take the host's colour from `color`.

export type Rank = 'kim-dan' | 'nguyen-anh' | 'hoa-than' | 'dai-thua'
export type Elder = { id: string; rank: Rank; x: number; y: number; scale: number; side: 'left' | 'right' }

const SWORD = `<path d="M-40 1 L32 -1.4 L46 0 L32 1.4 Z" fill="currentColor"/><path d="M-30 0H34" stroke="#fff" stroke-width="0.8" opacity="0.9"/>`
const BODY = `<path d="M-6 -1 Q-9 -16 -4 -27 L4 -27 Q9 -16 6 -1 Z" fill="#0c0810" stroke="currentColor" stroke-width="0.9"/><circle cx="0" cy="-31" r="3.4" fill="#0c0810" stroke="currentColor" stroke-width="0.8"/><path d="M-3 -33 Q-10 -30 -16 -22" fill="none" stroke="currentColor" stroke-width="1" opacity="0.8"/>`

const aura = (centreY: number, radius: number, gradient: string): string =>
  `<circle class="rk-pulse" cx="0" cy="${centreY}" r="${radius}" fill="url(#${gradient})"/>`

const rays = (centreY: number, count: number, near: number, far: number, color: string): string =>
  `<path d="${Array.from({ length: count }, (_, index) => {
    const angle = (index * 2 * Math.PI) / count
    const length = index % 2 === 0 ? far : (near + far) / 2

    return `M${(Math.cos(angle) * near).toFixed(1)} ${(centreY + Math.sin(angle) * near).toFixed(1)}L${(Math.cos(angle) * length).toFixed(1)} ${(centreY + Math.sin(angle) * length).toFixed(1)}`
  }).join('')}" stroke="${color}" stroke-width="0.9" opacity="0.6"/>`

const halo = (centreY: number, radius: number, color: string, width = 1.2): string =>
  `<circle cx="0" cy="${centreY}" r="${radius}" fill="none" stroke="${color}" stroke-width="${width}" opacity="0.75"/>`

const avatar = (height: number, width: number, gradient: string, opacity: number): string =>
  `<path d="M${-width} 6 Q${-width * 1.3} ${-height * 0.5} ${-width * 0.4} ${-height} L${width * 0.4} ${-height} Q${width * 1.3} ${-height * 0.5} ${width} 6 Z" fill="url(#${gradient})" opacity="${opacity}"/><circle cx="0" cy="${-height - 9}" r="8" fill="url(#${gradient})" opacity="${opacity + 0.15}"/>`

const KIM_DAN = `${aura(-18, 28, 'rank-gold')}<ellipse cx="0" cy="-18" rx="21" ry="27" fill="none" stroke="#fbbf24" stroke-width="1" opacity="0.7"/>${SWORD}${BODY}<circle cx="0" cy="-18" r="9" fill="url(#rank-gold)"/><circle cx="0" cy="-18" r="3.2" fill="#fff3b8"/>`

const NGUYEN_ANH = `${aura(-20, 36, 'rank-violet')}${halo(-20, 24, '#c4b5fd')}${SWORD}${BODY}
  <g transform="translate(20 -52) scale(0.6)" opacity="0.9"><circle r="17" fill="url(#rank-violet)"/>${halo(0, 13, '#f5eaff', 1.6)}<path d="M-6 9 Q-9 -4 -4 -13 L4 -13 Q9 -4 6 9 Z" fill="#f5eaff"/><circle cy="-17" r="3.6" fill="#f5eaff"/></g>`

const HOA_THAN = `${avatar(78, 26, 'rank-rose', 0.6)}${rays(-90, 10, 14, 46, '#f9a8d4')}${halo(-90, 22, '#f0abfc', 1.6)}${halo(-90, 30, '#67e8f9')}${aura(-22, 38, 'rank-rose')}
  <ellipse class="rk-spin" cx="0" cy="8" rx="46" ry="9" fill="none" stroke="#67e8f9" stroke-width="1.2" stroke-dasharray="6 5" opacity="0.8"/>${SWORD}${BODY}`

const WING = (side: number): string =>
  `<path d="M0 -50 Q${side * 40} -110 ${side * 96} -92 Q${side * 70} -78 ${side * 84} -56 Q${side * 52} -62 ${side * 40} -34 Q${side * 22} -48 0 -40 Z" fill="url(#rank-rose)" opacity="0.7"/>`

const DAI_THUA = `${avatar(110, 34, 'rank-gold', 0.55)}${WING(-1)}${WING(1)}${rays(-122, 12, 20, 70, '#fde68a')}${halo(-122, 18, '#fde68a', 1.8)}${halo(-122, 30, '#f0abfc')}${halo(-122, 44, '#67e8f9')}${aura(-30, 50, 'rank-gold')}
  ${Array.from({ length: 6 }, (_, index) => `<ellipse cx="${(index - 2.5) * 13}" cy="${10 - Math.abs(index - 2.5) * 2}" rx="9" ry="4" fill="#fbcfe8" opacity="0.7"/>`).join('')}
  <ellipse class="rk-spin" cx="0" cy="10" rx="64" ry="12" fill="none" stroke="#fde68a" stroke-width="1.4" stroke-dasharray="8 6" opacity="0.85"/>${SWORD}${BODY}`

const RANK_ART: Record<Rank, string> = { 'kim-dan': KIM_DAN, 'nguyen-anh': NGUYEN_ANH, 'hoa-than': HOA_THAN, 'dai-thua': DAI_THUA }

// Behind the fleets, kept clear of the ships and the rider Vs: the strongest few small and high at the outer edge,
// the lower ranks in a row along the foot of the fleet. Left host jade, right host crimson (mirrored across the sky).
const HOST_COLOR = { left: '#38bdf8', right: '#fb3b5c' } as const
export const SKY_WIDTH = 1600

// [rank, x, y, scale] for the left host; the right host is the mirror image.
export const LEFT_ELDERS: readonly (readonly [Rank, number, number, number])[] = [
  ['dai-thua', 150, 190, 0.6],
  ['hoa-than', 230, 105, 0.52],
  ['hoa-than', 110, 345, 0.5],
  ['nguyen-anh', 400, 640, 0.8],
  ['nguyen-anh', 530, 610, 0.8],
  ['kim-dan', 80, 600, 0.8],
  ['kim-dan', 190, 570, 0.8],
  ['kim-dan', 295, 605, 0.8],
]

// Each elder has an id ("el3" is the left host's fourth, "er3" its mirror image) so /battle can name who was hit.
export const ELDERS: readonly Elder[] = LEFT_ELDERS.flatMap(([rank, x, y, scale], index): Elder[] => [
  { id: `el${index}`, rank, side: 'left', x, y, scale },
  { id: `er${index}`, rank, side: 'right', x: SKY_WIDTH - x, y, scale },
])

const elderMarkup = (elder: Elder, index: number): string => {
  const flip = elder.side === 'right' ? -elder.scale : elder.scale

  return `<g class="u-${elder.id}" transform="translate(${elder.x} ${elder.y}) scale(${flip} ${elder.scale})"><g class="bob-${index % 3}"><use href="#rank-${elder.rank}" style="color:${HOST_COLOR[elder.side]}"/></g></g>`
}

/** The elders of one host, or of both when no side is named. */
export const eldersMarkup = (side?: 'left' | 'right'): string =>
  ELDERS.map((elder, index) => (side === undefined || elder.side === side ? elderMarkup(elder, index) : '')).join('')

const GRADIENTS: readonly (readonly [string, string])[] = [
  ['rank-gold', '#ffd75a'],
  ['rank-violet', '#c084fc'],
  ['rank-rose', '#f472b6'],
]

export const eldersDefs = `${GRADIENTS.map(([id, color]) => `
  <radialGradient id="${id}" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="${color}" stop-opacity="0.85"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`).join('')}
  ${(Object.keys(RANK_ART) as Rank[]).map(rank => `<g id="rank-${rank}">${RANK_ART[rank]}</g>`).join('\n  ')}`

export const eldersCss = `
  .rk-pulse { animation: rk-pulse 4.2s ease-in-out infinite alternate; }
  @keyframes rk-pulse { from { opacity: 0.45; } to { opacity: 1; } }
  .rk-spin { animation: rk-spin 24s linear infinite; transform-box: fill-box; transform-origin: center; }
  @keyframes rk-spin { to { transform: rotate(360deg); } }`
