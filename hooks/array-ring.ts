// The magic array: a slowly turning ring of bagua trigrams and rune marks under the moon.
// Two layers turn in opposite directions. Hairline gold strokes keep it quiet behind the text.

/** Centre and outer radius of the array in the 1600x900 scene; the formations circle this point. */
export type ArrayCenter = { x: number; y: number; r: number }

export const ARRAY: ArrayCenter = { x: 1248, y: 495, r: 95 }

// The ring is drawn at this radius and scaled to ARRAY.r, so its parts keep their proportions.
const DESIGN_RADIUS = 230

const GOLD = '#c59b6d'
const TRIGRAM_COUNT = 8
// One bit per line, bottom to top: 1 is a solid line, 0 a broken one (the eight trigrams).
const TRIGRAM_BITS = [0b111, 0b110, 0b101, 0b100, 0b011, 0b010, 0b001, 0b000]

const polygonPoints = (radius: number, sides: number, startDegrees: number): string =>
  Array.from({ length: sides }, (_, index) => {
    const angle = ((startDegrees + (360 / sides) * index) * Math.PI) / 180

    return `${(radius * Math.cos(angle)).toFixed(1)},${(radius * Math.sin(angle)).toFixed(1)}`
  }).join(' ')

/** Three short lines, solid or broken, standing at radius 160 to 190 and turned to `degrees`. */
const trigram = (bits: number, degrees: number): string => {
  const lines = [0, 1, 2]
    .map(row => {
      const y = -(160 + row * 14)
      const isSolid = ((bits >> row) & 1) === 1

      return isSolid ? `M-12 ${y}h24` : `M-12 ${y}h9M3 ${y}h9`
    })
    .join('')

  return `<path transform="rotate(${degrees})" d="${lines}"/>`
}

const trigrams = (): string =>
  TRIGRAM_BITS.map((bits, index) => trigram(bits, (360 / TRIGRAM_COUNT) * index)).join('')

const dots = (): string =>
  Array.from({ length: TRIGRAM_COUNT }, (_, index) => {
    const angle = ((360 / TRIGRAM_COUNT) * index + 22.5) * (Math.PI / 180)

    return `<circle cx="${(DESIGN_RADIUS * Math.cos(angle)).toFixed(1)}" cy="${(DESIGN_RADIUS * Math.sin(angle)).toFixed(1)}" r="3"/>`
  }).join('')

export const arrayRing = (center: ArrayCenter = ARRAY): string => `
  <g transform="translate(${center.x} ${center.y}) scale(${(center.r / DESIGN_RADIUS).toFixed(3)})" fill="none" stroke="${GOLD}" stroke-linecap="round">
    <g class="array-outer" opacity="0.3">
      <circle r="${DESIGN_RADIUS}" stroke-width="1.6"/>
      <circle r="${DESIGN_RADIUS - 12}" stroke-width="0.8"/>
      <circle r="${DESIGN_RADIUS - 26}" stroke-width="3" stroke-dasharray="3 5 12 5 6 5" opacity="0.7"/>
      <g stroke-width="2.2">${trigrams()}</g>
      <g fill="${GOLD}" stroke="none">${dots()}</g>
    </g>
    <g class="array-inner" opacity="0.25">
      <polygon points="${polygonPoints(135, 8, 22.5)}" stroke-width="1.2"/>
      <polygon points="${polygonPoints(135, 4, 22.5)}" stroke-width="0.8"/>
      <polygon points="${polygonPoints(135, 4, 67.5)}" stroke-width="0.8"/>
      <circle r="100" stroke-width="1"/>
      <circle r="38" stroke-width="1.4"/>
    </g>
  </g>`
