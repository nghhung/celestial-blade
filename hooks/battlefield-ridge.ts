import { seeded } from './seeded-random.js'

// The old battlefield as a silhouette: two dark ridges along the foot of the scene, and on the near
// one dozens of ancient swords planted at every angle (a sword graveyard) with a few tiny jade
// spirit fires drifting up from them. Flat near-black shapes only, so nothing competes with the sky.
const SCENE_WIDTH = 1600
const SCENE_HEIGHT = 900
const RIDGE_STEP = 20
const RIDGE_NEAR = '#07050a'
const RIDGE_FAR = '#0e0912'
const SWORD_RIM = '#3a2230'
const SWORD_COUNT = 34
const WISP_COUNT = 13

type Ridge = { baseline: number; amplitude: number; phaseA: number; phaseB: number }

const FAR_RIDGE: Ridge = { baseline: 770, amplitude: 70, phaseA: 1.1, phaseB: 4.0 }
const NEAR_RIDGE: Ridge = { baseline: 815, amplitude: 52, phaseA: 0.3, phaseB: 2.2 }

/** Height of a ridge at x: two sine waves of different lengths, so crags and saddles alternate. */
const ridgeY = (ridge: Ridge, x: number): number =>
  ridge.baseline - ridge.amplitude * (0.55 * Math.sin(x / 170 + ridge.phaseA) + 0.3 * Math.sin(x / 67 + ridge.phaseB))

const ridgePath = (ridge: Ridge): string => {
  const points = Array.from({ length: Math.ceil(SCENE_WIDTH / RIDGE_STEP) + 3 }, (_, step) => {
    const x = -RIDGE_STEP + step * RIDGE_STEP

    return `L${x} ${ridgeY(ridge, x).toFixed(0)}`
  }).join('')

  return `M${-RIDGE_STEP} ${SCENE_HEIGHT}${points}L${SCENE_WIDTH + RIDGE_STEP} ${SCENE_HEIGHT}Z`
}

/** One sword planted blade-down at the origin: the visible blade, a cross-guard, a grip and a pommel. */
const sword = (length: number): string =>
  `<path d="M-3 0H3V${-length}H-3Z M-11 ${-length}H11V${-length - 3}H-11Z M-2 ${-length - 3}V${-length - 16}H2V${-length - 3}Z" fill="${RIDGE_NEAR}" stroke="${SWORD_RIM}" stroke-width="0.7"/><circle cx="0" cy="${-length - 18}" r="3" fill="${RIDGE_NEAR}" stroke="${SWORD_RIM}" stroke-width="0.7"/>`

const swords = (): string => {
  const random = seeded(23)

  return Array.from({ length: SWORD_COUNT }, () => {
    const x = 30 + random() * (SCENE_WIDTH - 60)
    const tilt = (random() * 2 - 1) * 30
    // Some are snapped off at half length.
    const length = (35 + random() * 60) * (random() < 0.25 ? 0.5 : 1)

    return `<g transform="translate(${x.toFixed(0)} ${(ridgeY(NEAR_RIDGE, x) + 4).toFixed(0)}) rotate(${tilt.toFixed(0)})">${sword(length)}</g>`
  }).join('')
}

const wisps = (): string => {
  const random = seeded(41)

  return Array.from({ length: WISP_COUNT }, () => {
    const x = 60 + random() * (SCENE_WIDTH - 120)
    const radius = 1 + random() * 1.2
    const seconds = 7 + random() * 5
    const delay = -random() * 12
    const y = ridgeY(NEAR_RIDGE, x) - 8

    return `<g class="wisp" style="animation-duration:${seconds.toFixed(1)}s;animation-delay:${delay.toFixed(1)}s"><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(radius * 5).toFixed(1)}" fill="url(#wisp-glow)"/><circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${radius.toFixed(1)}" fill="#8ff5e6"/></g>`
  }).join('')
}

export const ridgeMarkup = (): string => `
  <ellipse cx="800" cy="800" rx="900" ry="120" fill="url(#ridge-glow)"/>
  <path d="${ridgePath(FAR_RIDGE)}" fill="${RIDGE_FAR}"/>
  <path d="${ridgePath(NEAR_RIDGE)}" fill="${RIDGE_NEAR}"/>${swords()}${wisps()}`

export const ridgeDefs = `
  <radialGradient id="ridge-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#7c2d12" stop-opacity="0.3"/>
    <stop offset="1" stop-color="#7c2d12" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="wisp-glow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#5eead4" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#5eead4" stop-opacity="0"/>
  </radialGradient>`

export const ridgeCss = `
  .wisp { animation-name: wisp-rise; animation-timing-function: ease-out; animation-iteration-count: infinite; }
  @keyframes wisp-rise { 0% { transform: translate(0px, 0px); opacity: 0; } 20% { opacity: 0.9; } 100% { transform: translate(14px, -150px); opacity: 0; } }`
