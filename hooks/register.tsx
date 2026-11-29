import type { EngineInterface, Register } from 'claude-code'

import { lookFor, lookWithoutStyle, problems } from './look.js'
import { SCENE_NAMES, FORMATIONS, BACKDROPS, sceneNameOf } from './scenes.js'
import type { SceneName, Formation } from './scenes.js'
import { verbFor } from './spinner-verbs.js'

const OFF_COMMAND = 'xianxia-off'
const FORMATION_COMMAND = 'formation'
const SCENE_COMMAND = 'scene'
const DEFAULT_SCENE: SceneName = 'night-sea'
const DEFAULT_FORMATION: Formation = 'three-talents'

// The module's own variables: a reload brings back the default scene and formation and turns the look on.
let currentScene: SceneName = DEFAULT_SCENE
let currentFormation: Formation = DEFAULT_FORMATION
let isOff = false

/** Sets the look for the current scene, falling back to one without `style`, and says why when nothing draws. */
async function applyLook($: Pick<EngineInterface, 'theme' | 'ui'>, scene: SceneName, formation: Formation): Promise<void> {
  const sceneName = sceneNameOf(scene, formation)
  let set
  try {
    set = await $.theme.set(lookFor(sceneName))
  } catch (error) {
    $.ui.log(String(error))
    set = await $.theme.set(lookWithoutStyle(sceneName))
  }
  if (!set.isDrawn) {
    $.ui.status(set.reason)
  }
}

const nextOf = <T extends string>(all: readonly T[], current: T, fallback: T): T =>
  all[(all.indexOf(current) + 1) % all.length] ?? fallback

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await $.command.register({
      name: OFF_COMMAND,
      description: 'Turn the xianxia look off (add "on" to bring it back)',
    })
    await $.command.register({
      name: FORMATION_COMMAND,
      description: 'Change sword formation (flies in every scene): three-talents, purple-thunder, vermilion-lotus or ten-thousand-swords (no name rotates)',
      argumentHint: '[three-talents|purple-thunder|vermilion-lotus|ten-thousand-swords]',
    })
    await $.command.register({
      name: SCENE_COMMAND,
      description: 'Change the scene: night-sea, immortal-sect or battlefield (no name rotates)',
      argumentHint: '[night-sea|immortal-sect|battlefield]',
    })
    if (!isOff) {
      await applyLook($, currentScene, currentFormation)
    }

    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    if (!isOff) {
      await applyLook($, currentScene, currentFormation)
    }

    return next(e)
  })

  on('command.run', { command: OFF_COMMAND }, async ($, e) => {
    if (e.args.trim() === 'on') {
      isOff = false
      await applyLook($, currentScene, currentFormation)

      return { text: 'Xianxia look is back on.' }
    }
    isOff = true
    await $.theme.clear()

    return { text: 'Xianxia look is off. Run /xianxia-off on to bring it back.' }
  })

  on('command.run', { command: FORMATION_COMMAND }, async ($, e) => {
    const wanted = e.args.trim()
    const chosen = wanted === '' ? nextOf(FORMATIONS, currentFormation, DEFAULT_FORMATION) : FORMATIONS.find(name => name === wanted)

    if (chosen === undefined) {
      return { text: `Unknown formation "${wanted}". Use one of: ${FORMATIONS.join(', ')}.` }
    }
    currentFormation = chosen
    isOff = false
    await applyLook($, currentScene, currentFormation)

    return { text: `Sword formation: ${currentFormation}.` }
  })

  on('command.run', { command: SCENE_COMMAND }, async ($, e) => {
    const wanted = e.args.trim()
    const chosen = wanted === '' ? nextOf(SCENE_NAMES, currentScene, DEFAULT_SCENE) : SCENE_NAMES.find(name => name === wanted)

    if (chosen === undefined) {
      return { text: `Unknown scene "${wanted}". Use one of: ${SCENE_NAMES.join(', ')}.` }
    }
    currentScene = chosen
    isOff = false
    await applyLook($, currentScene, currentFormation)

    return { text: `Scene: ${currentScene}.` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const svg = BACKDROPS[String(e.props.scene)]

    if (svg === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    return <Svg source={svg} alt="A xianxia night scene with flying swords, peaks and ships" isInteractive />
  })

  // Waiting words in the cultivation register. The desktop names its tool steps in `word`, so keep those.
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    if (isOff || (e.surface === 'desktop' && e.props.mode === 'tool-use')) {
      return next(e)
    }

    return next({ ...e, props: { ...e.props, word: verbFor(e.requestId) } })
  })
}
