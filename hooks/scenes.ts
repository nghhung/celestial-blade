import { arrayRing } from './array-ring.js'
import type { ArrayCenter } from './array-ring.js'
import { vermilionLotus, vermilionLotusParts } from './formation-vermilion-lotus.js'
import { threeTalents, threeTalentsAbsent, threeTalentsParts } from './formation-three-talents.js'
import { purpleThunder, purpleThunderParts } from './formation-purple-thunder.js'
import { tenThousandSwords, tenThousandSwordsParts } from './formation-ten-thousand-swords.js'
import { battlefield } from './scene-battlefield.js'
import { planFor } from './battlefield-battle-sim.js'
import type { BattleRequest, Plan } from './battlefield-battle-sim.js'
import { HAZE_DEF, TRAIL_GRADIENTS } from './scene-parts.js'
import type { FormationParts } from './scene-parts.js'
import { immortalSect } from './scene-immortal-sect.js'
import type { SkyLayer } from './sky-layer.js'
import { vividEffects } from './vivid-effects.js'

/** The sword formations `/formation` switches between, in rotation order. They fly in every scene. */
export const FORMATIONS = ['three-talents', 'purple-thunder', 'vermilion-lotus', 'ten-thousand-swords'] as const
export type Formation = (typeof FORMATIONS)[number]

/** The short names `/sword` takes, one per formation, after the colour of its blades. */
export const SWORD_NAMES: Record<string, Formation> = {
  jade: 'three-talents',
  thunder: 'purple-thunder',
  fire: 'vermilion-lotus',
  gold: 'ten-thousand-swords',
}

/** The short name of a formation. */
export const swordNameOf = (formation: Formation): string => Object.keys(SWORD_NAMES).find(name => SWORD_NAMES[name] === formation) ?? formation

/** The scenes `/scene` switches between, in rotation order. */
export const SCENE_NAMES = ['night-sea', 'immortal-sect', 'battlefield'] as const
export type SceneName = (typeof SCENE_NAMES)[number]

/** The backdrop name for a scene with a formation: one pre-built backdrop per pair. */
export const sceneNameOf = (scene: SceneName, formation: Formation, battle?: BattleRequest): string =>
  `celestial-blade-${scene}-${formation}${battle === undefined ? '' : `${BATTLE_MARK}${battle.forced ?? ANY_WINNER}-${battle.seed}`}`

const BATTLE_MARK = '-battle-'
const ANY_WINNER = 'any'
const BATTLE_NAME = /-battle-(left|right|any)-(\d+)$/

/** Which formation a backdrop name carries, as an index into FORMATIONS (0 when none matches). */
export const formationIndexOf = (backdropName: string): number =>
  Math.max(0, FORMATIONS.findIndex(name => backdropName.includes(name)))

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
const buildPlainScene = (scene: SceneName, formation: Formation, isFormationDrawnElsewhere: boolean, battlePlan?: Plan): string => {
  const isOmitted = isFormationDrawnElsewhere
  const layer = (center: ArrayCenter): SkyLayer => (isOmitted ? NO_FORMATION : formationLayer(formation, center))

  if (scene === 'immortal-sect') return immortalSect(layer(OPEN_SKY_CENTERS['immortal-sect']))
  if (scene === 'battlefield') return battlefield(layer(OPEN_SKY_CENTERS['battlefield']), battlePlan)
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

const buildScene = (scene: SceneName, formation: Formation, isFormationDrawnElsewhere = false, battlePlan?: Plan): string =>
  // A battle skips the shared colour and motion effects: every spell is drawn, so the scene needs the room.
  battlePlan === undefined ? withVividEffects(buildPlainScene(scene, formation, isFormationDrawnElsewhere)) : buildPlainScene(scene, formation, isFormationDrawnElsewhere, battlePlan)

// The battle backdrops are built the first time /battle asks for one, not at load: each is a heavy scene on top of the battlefield.
const battleCache = new Map<string, string>()

// The Svg of a backdrop may not exceed this many characters; an over-long one is refused and the screen goes black.
const MAX_SVG_CHARS = 131072
const SIZE_MARGIN = 2000

const KEPT_BATTLES = 3

/** The battlefield mid-battle for a request. No formation is drawn in it (the desktop draws its own, and the battle needs the room). */
const battleBackdrop = (name: string, request: BattleRequest): string => {
  const cached = battleCache.get(name)

  if (cached !== undefined) return cached
  const built = buildScene('battlefield', 'three-talents', true, planFor(request))
  // Too big to draw safely: show the plain battlefield rather than a black screen.
  const result = built.length > MAX_SVG_CHARS - SIZE_MARGIN ? buildScene('battlefield', 'three-talents', true) : built

  battleCache.set(name, result)
  if (battleCache.size > KEPT_BATTLES) battleCache.delete(battleCache.keys().next().value ?? name)

  return result
}

/** Backdrop markup by backdrop name. Built once at load. */
export const BACKDROPS: Record<string, string> = Object.fromEntries(
  SCENE_NAMES.flatMap(scene => FORMATIONS.map(formation => [sceneNameOf(scene, formation), buildScene(scene, formation)])),
)

/** Each scene with no formation at all: the desktop draws every formation on the GPU, only after a click. */
const SCENES_WITHOUT_FORMATION = Object.fromEntries(SCENE_NAMES.map(scene => [scene, buildScene(scene, 'three-talents', true)]))

export const BACKDROPS_WITHOUT_FORMATION: Record<string, string> = Object.fromEntries(
  SCENE_NAMES.flatMap(scene => FORMATIONS.map(formation => [sceneNameOf(scene, formation), SCENES_WITHOUT_FORMATION[scene] ?? ''])),
)

/** Whether a backdrop name is a battle's. */
export const isBattleBackdrop = (backdropName: string): boolean => BATTLE_NAME.test(backdropName)

/** The backdrop for a name from sceneNameOf; the battle names are built on first use. */
export const backdropFor = (backdropName: string, isFormationDrawnElsewhere: boolean): string | undefined => {
  const battle = BATTLE_NAME.exec(backdropName)

  if (battle !== null) {
    const forced = battle[1] === 'left' || battle[1] === 'right' ? battle[1] : undefined

    return battleBackdrop(backdropName, { seed: Number(battle[2]), forced })
  }

  return (isFormationDrawnElsewhere ? BACKDROPS_WITHOUT_FORMATION : BACKDROPS)[backdropName]
}
