import { svgShell } from './scene-shell.js'
import type { SkyLayer } from './sky-layer.js'
import { CULTIVATOR_DEFS } from './sky-cultivator.js'
import { lifeCss, lifeDefs, lifeMarkup } from './immortal-sect-life.js'
import { peaksCss, peaksDefs, peaksMarkup } from './immortal-sect-peaks.js'
import { cranesMarkup, grandeurCss, grandeurDefs, moonMarkup } from './immortal-sect-grandeur.js'
import { crestPath, wavePath } from './wave-path.js'
import type { WaveShape } from './wave-path.js'

// The Grand Immortal Sect: a zoomed-out night sky of deep jade (#07141f) over a rolling sea of cloud
// filling the bottom 30%. Floating peaks with halls, bridges, a spring and qi pillars stand in the
// sky; the cloud sea and a blurred mist band hide their roots and leave no hard horizon.
const SKY_TOP = '#0c0a2e'
const SKY_MID = '#18184f'
const SKY_BOTTOM = '#0b3550'
const MIST_Y = 650

type CloudLayer = WaveShape & { fill: string; crestOpacity: number; seconds: number; isReversed: boolean; delay: number; bobSeconds: number }

// Far to near, longer and taller waves in front, slightly darker toward the viewer.
const CLOUD_LAYERS: readonly CloudLayer[] = [
  { baseline: 650, period: 300, amplitude: 8, fill: '#12303f', crestOpacity: 0.1, seconds: 60, isReversed: false, delay: 0, bobSeconds: 9 },
  { baseline: 700, period: 420, amplitude: 12, fill: '#163a4b', crestOpacity: 0.12, seconds: 44, isReversed: true, delay: -9, bobSeconds: 8 },
  { baseline: 760, period: 560, amplitude: 16, fill: '#123343', crestOpacity: 0.14, seconds: 32, isReversed: false, delay: -4, bobSeconds: 9.5 },
  { baseline: 830, period: 720, amplitude: 20, fill: '#0d2a39', crestOpacity: 0.16, seconds: 24, isReversed: true, delay: -11, bobSeconds: 8.5 },
]

// Fixed star positions near the top of the sky.
const STARS: readonly (readonly [number, number, number])[] = [
  [140, 70, 1.4], [330, 40, 1], [520, 110, 1.2], [700, 55, 1.5], [880, 120, 1], [1010, 38, 1.3],
  [1180, 90, 1], [1330, 48, 1.4], [1500, 120, 1.1], [240, 170, 1], [620, 200, 1.2], [1420, 220, 1],
]

const cloudLayerMarkup = (layer: CloudLayer, index: number): string =>
  `<g class="cs-swell-${index}"><g class="cs-wave-${index}"><path d="${wavePath(layer)}" fill="${layer.fill}"/><path d="${crestPath(layer)}" fill="none" stroke="#9be7e0" stroke-width="1.2" opacity="${layer.crestOpacity}"/></g></g>`

const cloudLayerCss = (layer: CloudLayer, index: number): string =>
  `.cs-wave-${index} { animation: cs-wave-${index} ${layer.seconds}s linear infinite${layer.isReversed ? ' reverse' : ''}; animation-delay: ${layer.delay}s; }
  @keyframes cs-wave-${index} { from { transform: translateX(0px); } to { transform: translateX(${-layer.period}px); } }
  .cs-swell-${index} { animation: swell ${layer.bobSeconds}s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite alternate; animation-delay: ${layer.delay / 2}s; }`

const defs = `
  <linearGradient id="tm-sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${SKY_TOP}"/>
    <stop offset="0.5" stop-color="${SKY_MID}"/>
    <stop offset="1" stop-color="${SKY_BOTTOM}"/>
  </linearGradient>
  <radialGradient id="tm-dawn" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#ffb86b" stop-opacity="0.55"/>
    <stop offset="0.5" stop-color="#f472b6" stop-opacity="0.25"/>
    <stop offset="1" stop-color="#f472b6" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="tm-mist" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${SKY_BOTTOM}" stop-opacity="0"/>
    <stop offset="0.5" stop-color="#12303f" stop-opacity="0.95"/>
    <stop offset="1" stop-color="#0d2a39" stop-opacity="0"/>
  </linearGradient>
  <radialGradient id="tm-aurora" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#2dd4bf" stop-opacity="0.22"/>
    <stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/>
  </radialGradient>${grandeurDefs}${peaksDefs}${lifeDefs}${CULTIVATOR_DEFS}`

const css = `${grandeurCss}${peaksCss}${lifeCss}
  ${CLOUD_LAYERS.map(cloudLayerCss).join('\n  ')}
  @keyframes swell { from { transform: translateY(-3px); } to { transform: translateY(3px); } }`

/** `formation` is the sword formation flying in the open sky at the left. */
export const immortalSect = (formation: SkyLayer): string => {
  const stars = STARS.map(([x, y, radius]) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="#d9f5f2" opacity="0.5"/>`).join('')
  const body = `
  <rect width="1600" height="900" fill="url(#tm-sky)"/>
  <ellipse cx="1240" cy="260" rx="520" ry="260" fill="url(#tm-aurora)"/>${stars}${moonMarkup()}${cranesMarkup()}
  <ellipse cx="800" cy="660" rx="1000" ry="110" fill="url(#tm-dawn)"/>${peaksMarkup()}${lifeMarkup()}${formation.markup}
  ${CLOUD_LAYERS.slice(0, 2).map(cloudLayerMarkup).join('\n  ')}
  <rect x="-60" y="${MIST_Y - 90}" width="1720" height="190" fill="url(#tm-mist)" filter="url(#soft-mist)"/>
  ${CLOUD_LAYERS.slice(2)
    .map((layer, offset) => cloudLayerMarkup(layer, offset + 2))
    .join('\n  ')}`

  return svgShell({ defs: `${defs}${formation.defs}`, css: `${css}${formation.css}`, body })
}
