import { arrayRing } from './array-ring.js'
import type { ArrayCenter } from './array-ring.js'
import { vermilionLotus, vermilionLotusParts } from './formation-vermilion-lotus.js'
import { threeTalents, threeTalentsAbsent, threeTalentsParts } from './formation-three-talents.js'
import { purpleThunder, purpleThunderParts } from './formation-purple-thunder.js'
import { tenThousandSwords, tenThousandSwordsParts } from './formation-ten-thousand-swords.js'
import { battlefield } from './scene-battlefield.js'
import { HAZE_DEF, TRAIL_GRADIENTS } from './scene-parts.js'
import type { FormationParts } from './scene-parts.js'
import { immortalSect } from './scene-immortal-sect.js'
import type { SkyLayer } from './sky-layer.js'
import { vividEffects } from './vivid-effects.js'

/** The sword formations `/formation` switches between, in rotation order. They fly in every scene. */
export const FORMATIONS = ['thanh-phong', 'tu-tieu', 'hoa-linh', 'van-kiem'] as const
export type Formation = (typeof FORMATIONS)[number]

/** The scenes `/scene` switches between, in rotation order. */
export const SCENE_NAMES = ['bien-dem', 'tong-mon', 'chien-truong'] as const
export type SceneName = (typeof SCENE_NAMES)[number]

/** The backdrop name for a scene with a formation: one pre-built backdrop per pair. */
export const sceneNameOf = (scene: SceneName, formation: Formation): string => `xianxia-${scene}-${formation}`

const PARTS: Record<Formation, (center: ArrayCenter) => FormationParts> = {
  'thanh-phong': threeTalentsParts,
  'tu-tieu': purpleThunderParts,
  'hoa-linh': vermilionLotusParts,
  'van-kiem': tenThousandSwordsParts,
}

// The night sea builds its own formation (centred under the moon); the other scenes take it as a layer
// centred in a patch of open sky.
const NIGHT_SEA_BUILDERS: Record<Formation, () => string> = {
  'thanh-phong': threeTalents,
  'tu-tieu': purpleThunder,
  'hoa-linh': vermilionLotus,
  'van-kiem': tenThousandSwords,
}

const OPEN_SKY_CENTERS = {
  'tong-mon': { x: 470, y: 250, r: 95 },
  'chien-truong': { x: 800, y: 235, r: 95 },
} as const satisfies Record<Exclude<SceneName, 'bien-dem'>, ArrayCenter>

const FORMATION_OPACITY = 1

/** A formation and its array ring as a layer a scene can lay over its own sky. */
const formationLayer = (formation: Formation, center: ArrayCenter): SkyLayer => {
  const parts = PARTS[formation](center)

  return {
    defs: `${TRAIL_GRADIENTS}${HAZE_DEF}`,
    markup: `${parts.haze ?? ''}${arrayRing(center)}<g opacity="${FORMATION_OPACITY}">${parts.body}</g>`,
    css: parts.css,
  }
}

const NO_FORMATION: SkyLayer = { defs: '', markup: '', css: '' }

/** `isFormationDrawnElsewhere` leaves the Tam Tai formation and its ring out of the Svg (the GPU draws it where it can). */
const buildPlainScene = (scene: SceneName, formation: Formation, isFormationDrawnElsewhere: boolean): string => {
  const isOmitted = isFormationDrawnElsewhere
  const layer = (center: ArrayCenter): SkyLayer => (isOmitted ? NO_FORMATION : formationLayer(formation, center))

  if (scene === 'tong-mon') return immortalSect(layer(OPEN_SKY_CENTERS['tong-mon']))
  if (scene === 'chien-truong') return battlefield(layer(OPEN_SKY_CENTERS['chien-truong']))
  if (isOmitted) return threeTalentsAbsent()

  return NIGHT_SEA_BUILDERS[formation]()
}

const VIVID = vividEffects()
// Every scene opens its body with one full-canvas sky rectangle right after </style>; the back layer goes just behind
// the scene's own art, above that rectangle. Motes and meteors go last, over everything.
const SKY_RECT_AFTER_STYLE = /(<\/style>\s*<rect[^>]*\/>)/

/** Lays the shared colour and motion effects over a finished scene. */
const withVividEffects = (svg: string): string =>
  svg
    .replace('</defs>', `${VIVID.defs}\n</defs>`)
    .replace('</style>', `${VIVID.css}\n</style>`)
    .replace(SKY_RECT_AFTER_STYLE, `$1${VIVID.back}`)
    .replace(/<\/svg>\s*$/, `${VIVID.front}\n</svg>`)

const buildScene = (scene: SceneName, formation: Formation, isFormationDrawnElsewhere = false): string =>
  withVividEffects(buildPlainScene(scene, formation, isFormationDrawnElsewhere))

/** Backdrop markup by backdrop name. Built once at load. */
export const BACKDROPS: Record<string, string> = Object.fromEntries(
  SCENE_NAMES.flatMap(scene => FORMATIONS.map(formation => [sceneNameOf(scene, formation), buildScene(scene, formation)])),
)

/** Each scene with no formation at all: the desktop draws every formation on the GPU, only after a click. */
const SCENES_WITHOUT_FORMATION = Object.fromEntries(SCENE_NAMES.map(scene => [scene, buildScene(scene, 'thanh-phong', true)]))

export const BACKDROPS_WITHOUT_FORMATION: Record<string, string> = Object.fromEntries(
  SCENE_NAMES.flatMap(scene => FORMATIONS.map(formation => [sceneNameOf(scene, formation), SCENES_WITHOUT_FORMATION[scene] ?? ''])),
)
