// Turns a sampled path into a CSS keyframes rule. A sword's pointing direction is the path's own
// heading, so its tip always leads along the flight line. Samples are fixed arithmetic, so a scene
// is identical on every load.

export type Point = { x: number; y: number }
export type Pose = { x: number; y: number; heading: number; scale: number; opacity: number }
export type PoseStyle = { scale?: number; opacity?: number }
export type KeyframeStop = { at: number; pose: Pose }

const RADIANS_TO_DEGREES = 180 / Math.PI
const HALF_TURN = 180
const FULL_TURN = 360

const trim = (value: number, digits = 1): string => String(Number(value.toFixed(digits)))

export const easeInOut = (progress: number): number =>
  progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2

/** Points on a circle of `radius`, as a function of an angle in degrees. */
export const onCircle = (radius: number, degrees: number): Point => ({
  x: radius * Math.cos((degrees * Math.PI) / 180),
  y: radius * Math.sin((degrees * Math.PI) / 180),
})

/** Heading in degrees along the points, unwrapped so a full lap turns smoothly instead of spinning back. */
export function posesAlong(points: readonly Point[], style: (index: number) => PoseStyle = () => ({})): Pose[] {
  let previous = 0

  return points.map((point, index) => {
    const before = points[Math.max(0, index - 1)] ?? point
    const after = points[Math.min(points.length - 1, index + 1)] ?? point
    let heading = Math.atan2(after.y - before.y, after.x - before.x) * RADIANS_TO_DEGREES

    while (heading - previous > HALF_TURN) heading -= FULL_TURN
    while (heading - previous < -HALF_TURN) heading += FULL_TURN
    previous = heading
    const look = style(index)

    return { x: point.x, y: point.y, heading, scale: look.scale ?? 1, opacity: look.opacity ?? 1 }
  })
}

const transformOf = (pose: Pose): string =>
  `translate(${trim(pose.x)}px, ${trim(pose.y)}px) rotate(${trim(pose.heading)}deg) scale(${trim(pose.scale, 2)})`

export const keyframes = (name: string, stops: readonly KeyframeStop[]): string =>
  `@keyframes ${name} { ${stops
    .map(stop => `${trim(stop.at, 2)}% { transform: ${transformOf(stop.pose)}; opacity: ${trim(stop.pose.opacity, 2)}; }`)
    .join(' ')} }`

/** Keyframe stops spread evenly from `from` to `to` percent. */
export const spread = (poses: readonly Pose[], from = 0, to = 100): KeyframeStop[] =>
  poses.map((pose, index) => ({ at: from + ((to - from) * index) / Math.max(1, poses.length - 1), pose }))
