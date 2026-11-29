import { ARRAY } from './array-ring.js'
import type { ArrayCenter } from './array-ring.js'
import { onCircle } from './motion.js'
import type { Point } from './motion.js'
import { frame, hovering, VIOLET } from './scene-parts.js'
import type { FormationParts } from './scene-parts.js'

// Cửu Cung Lôi Trận (Nine Palaces Thunder Array): six violet swords stand in a ring and turn round the array together, tips
// leading. Every few seconds one bolt runs along the hexagon and the six-pointed star between the
// tips. The bolts live in the turning ring, so they stay joined to the tips.
const SWORD_COUNT = 6
const RING_RADIUS = 80
const SWORD_SCALE = 0.24
const SWORD_LENGTH = 160 * SWORD_SCALE
const SPIN_SECONDS = 38
const FLASH_SECONDS = 6
const ZIGZAG_SEGMENTS = 5
const ZIGZAG_AMPLITUDE = 4

const degreesOf = (index: number): number => (360 / SWORD_COUNT) * index

/** Where sword `index` points to, in the ring's frame: out to the ring, then one blade length along it. */
const tipOf = (index: number): Point => {
  const angle = (degreesOf(index) * Math.PI) / 180

  return {
    x: RING_RADIUS * Math.cos(angle) - SWORD_LENGTH * Math.sin(angle),
    y: RING_RADIUS * Math.sin(angle) + SWORD_LENGTH * Math.cos(angle),
  }
}

/** A jagged line from `from` to `to`, kinked sideways at fixed, alternating offsets. */
const zigzag = (from: Point, to: Point, seed: number): string => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy)
  const normal = { x: -dy / length, y: dx / length }
  const steps = Array.from({ length: ZIGZAG_SEGMENTS - 1 }, (_, step) => {
    const along = (step + 1) / ZIGZAG_SEGMENTS
    const kink = (((seed * 7 + step * 5) % 5) - 2) * (ZIGZAG_AMPLITUDE / 2)

    return `L${(from.x + dx * along + normal.x * kink).toFixed(0)} ${(from.y + dy * along + normal.y * kink).toFixed(0)}`
  })

  return `M${from.x.toFixed(0)} ${from.y.toFixed(0)}${steps.join('')}L${to.x.toFixed(0)} ${to.y.toFixed(0)}`
}

const boltPaths = (): string => {
  const tips = Array.from({ length: SWORD_COUNT }, (_, index) => tipOf(index))
  const edges = tips.flatMap((tip, index) => [
    [tip, tips[(index + 1) % SWORD_COUNT]],
    [tip, tips[(index + 2) % SWORD_COUNT]],
  ])

  return edges.map(([from, to], index) => (from && to ? zigzag(from, to, index) : '')).join('')
}

const star = (): string => {
  const tips = Array.from({ length: SWORD_COUNT }, (_, index) => tipOf(index))
  const outline = tips.map(tip => `${tip.x.toFixed(0)},${tip.y.toFixed(0)}`).join(' ')
  const triangle = (offset: number) =>
    [0, 2, 4].map(step => tips[(step + offset) % SWORD_COUNT]).map(tip => `${tip?.x.toFixed(0)},${tip?.y.toFixed(0)}`).join(' ')

  return `<polygon points="${outline}"/><polygon points="${triangle(0)}"/><polygon points="${triangle(1)}"/>`
}

export const purpleThunderParts = (center: ArrayCenter = ARRAY): FormationParts => {
  const swords = Array.from({ length: SWORD_COUNT }, (_, index) => {
    const at = onCircle(RING_RADIUS, degreesOf(index))

    return `<g transform="translate(${at.x.toFixed(0)} ${at.y.toFixed(0)}) rotate(${degreesOf(index) + 90})">${hovering(VIOLET, index, SWORD_SCALE)}</g>`
  }).join('')
  const bolts = boltPaths()
  const body = `<g transform="translate(${center.x} ${center.y})"><g class="tt-spin">
    <g fill="none" stroke="#a855f7" stroke-width="1" opacity="0.28" stroke-linejoin="round">${star()}</g>
    <g class="tt-flash" fill="none" stroke-linejoin="round">
      <path d="${bolts}" stroke="#a855f7" stroke-width="3.5" opacity="0.4"/>
      <path d="${bolts}" stroke="#f3e8ff" stroke-width="1.1"/>
    </g>${swords}</g></g>`
  // One flash a cycle, easing out over about half a second, so the burst stays soft.
  const css = `
  .tt-spin { animation: spin ${SPIN_SECONDS}s linear infinite; }
  .tt-flash { opacity: 0; animation: tt-flash ${FLASH_SECONDS}s ease-out infinite; }
  @keyframes tt-flash { 0% { opacity: 0; } 3% { opacity: 0.9; } 11% { opacity: 0; } 100% { opacity: 0; } }`
  const haze = `<circle cx="${center.x}" cy="${center.y}" r="160" fill="url(#haze)"/>`

  return { body, css, haze }
}

/** The whole night-sea scene around this formation. */
export const purpleThunder = (): string => frame(purpleThunderParts())
