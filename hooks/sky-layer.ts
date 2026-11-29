/** One piece of sky: the gradients it needs, its markup and its CSS, ready for the frame to place. */
export type SkyLayer = { defs: string; markup: string; css: string }

/** Joins layers into one, in order (later markup is drawn on top). */
export const combine = (layers: readonly SkyLayer[]): SkyLayer => ({
  defs: layers.map(layer => layer.defs).join(''),
  markup: layers.map(layer => layer.markup).join(''),
  css: layers.map(layer => layer.css).join(''),
})
