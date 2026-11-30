import { branchedBolt, stormFlashCss } from './lightning.js'
import type { Point } from './lightning.js'
import { goldenDragon } from './sky-dragon.js'
import { combine } from './sky-layer.js'
import type { SkyLayer } from './sky-layer.js'
import { swordCultivator } from './sky-cultivator.js'
import { spiritShip } from './sky-spirit-ship.js'
import { firePhoenix } from './sky-phoenix.js'

// Far-background atmosphere: layered drifting ink clouds, distant tribulation lightning, a
// cultivator on a sword, the Spirit Ship, the Golden Dragon and the Fire Phoenix. The grand pieces fly
// over the upper and right sky; the storms and the cultivator keep to the left.

const CLOUD_TRAVEL_FROM = -900
const CLOUD_TRAVEL_TO = 1800

type CloudStrip = { y: number; opacity: number; seconds: number; delay: number }

// High clouds crawl, low clouds move a little faster. The second strip sits at the moon's height so it
// now and then drifts across the moon.
const cloudStrips = (moonY: number): readonly CloudStrip[] => [
  { y: 70, opacity: 0.15, seconds: 240, delay: -60 },
  { y: moonY - 6, opacity: 0.22, seconds: 180, delay: -40 },
  { y: 290, opacity: 0.18, seconds: 140, delay: -100 },
  { y: 520, opacity: 0.25, seconds: 100, delay: -20 },
]

const stripMarkup = (strip: CloudStrip, index: number): string => `
  <g transform="translate(0 ${strip.y})"><g class="strip-${index}" opacity="${strip.opacity}">
    <ellipse cx="0" cy="0" rx="380" ry="16" fill="url(#cloud)"/>
    <ellipse cx="-260" cy="8" rx="260" ry="12" fill="url(#cloud)"/>
    <ellipse cx="300" cy="-6" rx="300" ry="11" fill="url(#cloud)"/>
    <ellipse cx="620" cy="6" rx="240" ry="13" fill="url(#cloud)"/>
  </g></g>`

// Tribulation lightning: two cloud patches on unrelated cycles (6.7 s and 8.9 s), so strikes land at uneven
// gaps. Each strike is two quick beats; the glow peaks at 0.75 and then fades out slowly.
type Storm = { glow: Point; radius: Point; from: Point; to: Point; seconds: number; delay: number; seed: number }

const GLOW_PEAK = 0.75
const STORMS: readonly Storm[] = [
  { glow: { x: 240, y: 500 }, radius: { x: 360, y: 170 }, from: { x: 70, y: 400 }, to: { x: 560, y: 540 }, seconds: 6.7, delay: -2, seed: 3 },
  { glow: { x: 470, y: 100 }, radius: { x: 400, y: 140 }, from: { x: 230, y: 60 }, to: { x: 720, y: 190 }, seconds: 8.9, delay: -5, seed: 8 },
  { glow: { x: 900, y: 140 }, radius: { x: 380, y: 130 }, from: { x: 760, y: 50 }, to: { x: 1020, y: 230 }, seconds: 10.4, delay: -8, seed: 15 },
]

const stormMarkup = (storm: Storm, index: number): string => {
  const bolt = branchedBolt(storm.from, storm.to, storm.seed)

  return `
  <ellipse cx="${storm.glow.x}" cy="${storm.glow.y}" rx="${storm.radius.x * 0.7}" ry="${storm.radius.y * 0.3}" fill="url(#cloud)" opacity="0.35"/>
  <ellipse class="glow-${index}" cx="${storm.glow.x}" cy="${storm.glow.y}" rx="${storm.radius.x}" ry="${storm.radius.y}" fill="url(#bolt-glow)" opacity="0"/>
  <g class="bolt-${index}" opacity="0" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter: drop-shadow(0 0 3px #a855f7)">
    <path d="${bolt.main}${bolt.branches}" stroke="#a855f7" stroke-width="4.5" opacity="0.45"/>
    <path d="${bolt.main}" stroke="#ffffff" stroke-width="1.7"/>
    <path d="${bolt.branches}" stroke="#f3e8ff" stroke-width="0.9"/>
  </g>`
}

const stormCss = (storm: Storm, index: number): string =>
  `.glow-${index} { animation: glow-flash ${storm.seconds}s ease-out infinite; animation-delay: ${storm.delay}s; }
  .bolt-${index} { animation: bolt-flash ${storm.seconds}s ease-out infinite; animation-delay: ${storm.delay}s; }`

// Each strike also lights the sea below it: a pool of violet-white light over the waves, one smooth beat (up fast, down
// slowly) on the strike's own cycle, so there is a single swing per strike and a big lit area never reads as flicker.
const SEA_LIGHT_Y = 790
const SEA_LIGHT_PEAK = 0.5

/** Drawn after the sea so the light falls on the waves and the moonlit water. */
export const seaFlashMarkup = (): string =>
  STORMS.map(
    (storm, index) =>
      `<ellipse class="sea-lit-${index}" cx="${((storm.from.x + storm.to.x) / 2).toFixed(0)}" cy="${SEA_LIGHT_Y}" rx="640" ry="180" fill="url(#sea-lit)" opacity="0"/>`,
  ).join('')

export const seaFlashDefs = `
  <radialGradient id="sea-lit" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#f3e8ff" stop-opacity="0.9"/>
    <stop offset="0.35" stop-color="#a78bfa" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#a78bfa" stop-opacity="0"/>
  </radialGradient>`

export const seaFlashCss = `
  ${STORMS.map((storm, index) => `.sea-lit-${index} { animation: sea-lit ${storm.seconds}s ease-out infinite; animation-delay: ${storm.delay}s; }`).join('\n  ')}
  @keyframes sea-lit { 0% { opacity: 0; } 1.5% { opacity: ${SEA_LIGHT_PEAK}; } 6% { opacity: ${(SEA_LIGHT_PEAK * 0.6).toFixed(2)}; } 16% { opacity: 0; } 100% { opacity: 0; } }`

/** The atmosphere's defs, markup and CSS. `moon` places the dragon's orbit and one cloud strip. */
export const atmosphere = (moon: Point): SkyLayer => {
  const strips = cloudStrips(moon.y)
  const base: SkyLayer = {
    defs: `
  <radialGradient id="bolt-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#d8b4fe" stop-opacity="0.9"/>
    <stop offset="0.45" stop-color="#a78bfa" stop-opacity="0.4"/>
    <stop offset="1" stop-color="#93c5fd" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="lantern" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffd27a" stop-opacity="0.85"/>
    <stop offset="1" stop-color="#ffd27a" stop-opacity="0"/>
  </radialGradient>`,
    markup: `${strips.map(stripMarkup).join('')}${STORMS.map(stormMarkup).join('')}`,
    css: `
  ${strips
    .map(
      (strip, index) =>
        `.strip-${index} { animation: strip-${index} ${strip.seconds}s linear infinite; animation-delay: ${strip.delay}s; }
  @keyframes strip-${index} { from { transform: translateX(${CLOUD_TRAVEL_FROM}px); } to { transform: translateX(${CLOUD_TRAVEL_TO}px); } }`,
    )
    .join('\n  ')}
  ${STORMS.map(stormCss).join('\n  ')}
  ${stormFlashCss(GLOW_PEAK)}
  .ship-bob { animation: ship-bob 3.8s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; }
  @keyframes ship-bob { from { transform: translateY(-4px); } to { transform: translateY(4px); } }`,
  }

  return combine([base, swordCultivator(), spiritShip(), goldenDragon(), firePhoenix()])
}
