// Sine-wave crest lines shared by the sea and the cloud sea. A path is wide enough that sliding it
// one period sideways never shows its edge, so an endless drift is just a looping translateX.

export type WaveShape = { baseline: number; period: number; amplitude: number }

const SCENE_WIDTH = 1600
const SCENE_HEIGHT = 900
const WAVE_COPIES = 3

const humpsOf = (shape: WaveShape): number => Math.ceil((SCENE_WIDTH + WAVE_COPIES * shape.period) / (shape.period / 2))

/** Just the crest line, from one period left of the scene to past its right edge. */
export const crestPath = (shape: WaveShape): string => {
  const half = shape.period / 2

  return `M${-shape.period} ${shape.baseline} q${shape.period / 4} ${-shape.amplitude} ${half} 0${` t${half} 0`.repeat(humpsOf(shape))}`
}

/** The crest closed down to the bottom of the scene, ready to fill. */
export const wavePath = (shape: WaveShape): string => {
  const endX = -shape.period + humpsOf(shape) * (shape.period / 2)

  return `${crestPath(shape)} L${endX} ${SCENE_HEIGHT} H${-shape.period} Z`
}
