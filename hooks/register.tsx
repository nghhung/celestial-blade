import type { EngineInterface, Register } from 'claude-code'

import { lookFor, lookWithoutStyle, problems } from './look.js'
import { SCENE_NAMES, FORMATIONS, SWORD_NAMES, backdropFor, formationIndexOf, isBattleBackdrop, sceneNameOf, swordNameOf } from './scenes.js'
import type { SceneName, Formation } from './scenes.js'
import { planFor } from './battlefield-battle-sim.js'
import type { BattleRequest } from './battlefield-battle-sim.js'
import { battleMs } from './battlefield-battle-timeline.js'
import type { Winner } from './battlefield-battle-timeline.js'
import { notePrompt, registerTerminalLook, startTerminalLook, terminalSpinnerSuffix } from './terminal-look.js'
import { verbFor } from './spinner-verbs.js'

const OFF_COMMAND = 'blade-off'
const SWORD_COMMAND = 'sword'
const SCENE_COMMAND = 'scene'
const BATTLE_COMMAND = 'battle'
const BATTLE_SCENE: SceneName = 'battlefield'
const SEED_RANGE = 2_000_000_000
// The left host is the jade one, the right host the crimson one.
const HOST_NAMES: Record<string, Winner> = { jade: 'left', crimson: 'right' }
const DEFAULT_SCENE: SceneName = 'night-sea'
const DEFAULT_FORMATION: Formation = 'three-talents'

// The module's own variables: a reload brings back the default scene and formation and turns the look on.
let currentScene: SceneName = DEFAULT_SCENE
let currentFormation: Formation = DEFAULT_FORMATION
let isOff = false
let battle: BattleRequest | undefined
let battleTimer: { cancel: () => void } | undefined

/** Sets the look for the current scene, falling back to one without `style`, and logs why when nothing draws. */
async function applyLook($: Pick<EngineInterface, 'theme' | 'ui'>, scene: SceneName, formation: Formation): Promise<void> {
  const sceneName = sceneNameOf(scene, formation, scene === BATTLE_SCENE ? battle : undefined)
  let set
  try {
    set = await $.theme.set(lookFor(sceneName))
  } catch (error) {
    $.ui.log(String(error))
    set = await $.theme.set(lookWithoutStyle(sceneName))
  }
  // A terminal-only session has no client that draws a theme: that is expected, so it goes to the log, not the status line.
  if (!set.isDrawn) {
    $.ui.log(set.reason)
  }
}

const stopBattleTimer = (): void => {
  battleTimer?.cancel()
  battleTimer = undefined
}

const nextOf = <T extends string>(all: readonly T[], current: T, fallback: T): T =>
  all[(all.indexOf(current) + 1) % all.length] ?? fallback

export const register: Register = (on, options) => {
  registerTerminalLook(on, options)

  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    await $.command.register({
      name: OFF_COMMAND,
      description: 'Turn the Celestial Blade look off; add "on" to bring it back',
    })
    await $.command.register({
      name: SWORD_COMMAND,
      description: 'Change the sword: jade, thunder, fire or gold; with no name it rotates',
      argumentHint: '[jade|thunder|fire|gold]',
    })
    await $.command.register({
      name: SCENE_COMMAND,
      description: 'Change the scene: night-sea, immortal-sect or battlefield; with no name it rotates',
      argumentHint: '[night-sea|immortal-sect|battlefield]',
    })
    await $.command.register({
      name: BATTLE_COMMAND,
      description: 'Start a one-shot battle on the battlefield; one host wins (random, or name jade or crimson); /battle again or off calls it off',
      argumentHint: '[jade|crimson|off]',
    })
    if (!isOff) {
      await applyLook($, currentScene, currentFormation)
    }
    await startTerminalLook($)

    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    notePrompt($, e.isMeta)

    if (!isOff) {
      await applyLook($, currentScene, currentFormation)
    }

    return next(e)
  })

  on('command.run', { command: OFF_COMMAND }, async ($, e) => {
    if (e.args.trim() === 'on') {
      isOff = false
      await applyLook($, currentScene, currentFormation)

      return { text: 'The Celestial Blade look is back on.' }
    }
    isOff = true
    await $.theme.clear()

    return { text: 'The Celestial Blade look is off. Type /blade-off on to bring it back.' }
  })

  on('command.run', { command: SWORD_COMMAND }, async ($, e) => {
    const wanted = e.args.trim()
    const chosen = wanted === '' ? nextOf(FORMATIONS, currentFormation, DEFAULT_FORMATION) : (SWORD_NAMES[wanted] ?? FORMATIONS.find(name => name === wanted))

    if (chosen === undefined) {
      return { text: `Unknown sword "${wanted}". Use one of: ${Object.keys(SWORD_NAMES).join(', ')}.` }
    }
    currentFormation = chosen
    isOff = false
    await applyLook($, currentScene, currentFormation)

    return { text: `Sword: ${swordNameOf(currentFormation)}.` }
  })

  on('command.run', { command: BATTLE_COMMAND }, async ($, e) => {
    const wanted = e.args.trim()

    if (wanted === 'off' || (wanted === '' && battle !== undefined)) {
      stopBattleTimer()
      battle = undefined
      await applyLook($, currentScene, currentFormation)

      return { text: 'The battle is called off. The hosts stand off again.' }
    }
    const forced = HOST_NAMES[wanted]

    if (wanted !== '' && forced === undefined) {
      return { text: `Unknown argument "${wanted}". Use /battle, /battle jade, /battle crimson or /battle off.` }
    }
    // Every fight gets its own seed from the clock, so each plays out differently and either host can win.
    const now = Number(await $.clock.now())
    const request: BattleRequest = { seed: now % SEED_RANGE, forced }

    stopBattleTimer()
    battle = request
    currentScene = BATTLE_SCENE
    isOff = false
    await applyLook($, currentScene, currentFormation)
    // The fight plays once; its last frame is the standoff, so going back to the plain scene is seamless.
    battleTimer = $.clock.after(battleMs(planFor(request)), () => {
      battle = undefined
      void applyLook($, currentScene, currentFormation).catch(() => undefined)
    })

    return { text: forced === undefined ? 'The battle begins. Who will fall, and who will stand?' : `The battle begins. The ${forced === 'left' ? 'jade' : 'crimson'} host is fated to win.` }
  })

  on('command.run', { command: SCENE_COMMAND }, async ($, e) => {
    const wanted = e.args.trim()
    const chosen = wanted === '' ? nextOf(SCENE_NAMES, currentScene, DEFAULT_SCENE) : SCENE_NAMES.find(name => name === wanted)

    if (chosen === undefined) {
      return { text: `Unknown scene "${wanted}". Use one of: ${SCENE_NAMES.join(', ')}.` }
    }
    currentScene = chosen
    stopBattleTimer()
    battle = undefined
    isOff = false
    await applyLook($, currentScene, currentFormation)

    return { text: `Scene: ${currentScene}.` }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    const svg = backdropFor(String(e.props.scene), false)

    if (svg === undefined || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    const { Svg, Shader } = $.ui.resolve(e)
    const alt = 'A xianxia night scene with flying swords, peaks and ships'

    // Mobile has no pointer to chase, so it keeps the plain scene. Desktop lays the cursor swords over it.
    if (e.surface === 'mobile') {
      return <Svg source={svg} alt={alt} isInteractive />
    }

    // A battle is a heavy scene: it plays without the GPU cursor sword, so the app cannot judge the sword's shader too slow
    // and switch it off for the rest of the session. The sword is back when the battle ends.
    if (isBattleBackdrop(String(e.props.scene))) {
      return <Svg source={svg} alt={alt} />
    }

    // The shader draws the three-talents formation itself so it can fly to a click, so it gets the scene without it.
    return (
      <Shader module="./cursor-swords.ts" values={{ kind: formationIndexOf(String(e.props.scene)) }}>
        <Svg source={backdropFor(String(e.props.scene), true) ?? svg} alt={alt} />
      </Shader>
    )
  })

  // Waiting words in the cultivation register. The desktop names its tool steps in `word`, so keep those.
  on('ui.render', { component: 'Spinner' }, ($, e, next) => {
    if (isOff || (e.surface === 'desktop' && e.props.mode === 'tool-use')) {
      return next(e)
    }

    const suffix = terminalSpinnerSuffix(e.surface)

    return next({ ...e, props: { ...e.props, word: verbFor(e.requestId), ...(suffix === undefined ? {} : { suffix }) } })
  })
}
