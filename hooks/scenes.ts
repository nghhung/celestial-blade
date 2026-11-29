import { arrayRing } from './array-ring.js'
import type { ArrayCenter } from './array-ring.js'
import { vermilionLotus, vermilionLotusParts } from './formation-vermilion-lotus.js'
import { threeTalents, threeTalentsParts } from './formation-three-talents.js'
import { purpleThunder, purpleThunderParts } from './formation-purple-thunder.js'
import { tenThousandSwords, tenThousandSwordsParts } from './formation-ten-thousand-swords.js'
import { battlefield } from './scene-battlefield.js'
import { HAZE_DEF, TRAIL_GRADIENTS } from './scene-parts.js'
import type { FormationParts } from './scene-parts.js'
import { immortalSect } from './scene-immortal-sect.js'
import type { SkyLayer } from './sky-layer.js'

/** The sword formations `/formation` switches between, in rotation order. They fly in every scene. */
export const FORMATIONS = ['three-talents', 'purple-thunder', 'vermilion-lotus', 'ten-thousand-swords'] as const
export type Formation = (typeof FORMATIONS)[number]

/** The scenes `/scene` switches between, in rotation order. */
export const SCENE_NAMES = ['night-sea', 'immortal-sect', 'battlefield'] as const
export type SceneName = (typeof SCENE_NAMES)[number]

/** The backdrop name for a scene with a formation: one pre-built backdrop per pair. */
export const sceneNameOf = (scene: SceneName, formation: Formation): string => `xianxia-${scene}-${formation}`

const PARTS: Record<Formation, (center: ArrayCenter) => FormationParts> = {
  'three-talents': threeTalentsParts,
  'purple-thunder': purpleThunderParts,
  'vermilion-lotus': vermilionLotusParts,
  'ten-thousand-swords': tenThousandSwordsParts,
}

// The night sea builds its own formation (centred under the moon); the other scenes take it as a layer
// centred in a patch of open sky.
const NIGHT_SEA_BUILDERS: Record<Formation, () => string> = {
  'three-talents': threeTalents,
  'purple-thunder': purpleThunder,
  'vermilion-lotus': vermilionLotus,
  'ten-thousand-swords': tenThousandSwords,
}

const OPEN_SKY_CENTERS = {
  'immortal-sect': { x: 470, y: 250, r: 95 },
  'battlefield': { x: 800, y: 235, r: 95 },
} as const satisfies Record<Exclude<SceneName, 'night-sea'>, ArrayCenter>

const FORMATION_OPACITY = 0.8

/** A formation and its array ring as a layer a scene can lay over its own sky. */
const formationLayer = (formation: Formation, center: ArrayCenter): SkyLayer => {
  const parts = PARTS[formation](center)

  return {
    defs: `${TRAIL_GRADIENTS}${HAZE_DEF}`,
    markup: `${parts.haze ?? ''}${arrayRing(center)}<g opacity="${FORMATION_OPACITY}">${parts.body}</g>`,
    css: parts.css,
  }
}

const buildScene = (scene: SceneName, formation: Formation): string => {
  if (scene === 'immortal-sect') return immortalSect(formationLayer(formation, OPEN_SKY_CENTERS['immortal-sect']))
  if (scene === 'battlefield') return battlefield(formationLayer(formation, OPEN_SKY_CENTERS['battlefield']))

  return NIGHT_SEA_BUILDERS[formation]()
}

/** Backdrop markup by backdrop name. Built once at load. */
export const BACKDROPS: Record<string, string> = Object.fromEntries(
  SCENE_NAMES.flatMap(scene => FORMATIONS.map(formation => [sceneNameOf(scene, formation), buildScene(scene, formation)])),
)
