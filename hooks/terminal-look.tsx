import type { EngineInterface, Register } from 'claude-code'

import { hasFence, snippetBody } from './terminal-code-snippets.js'
import { createNightScene } from './terminal-night-scene.js'

// The terminal half of the Celestial Blade look. The colours come from themes/celestial-blade.json, which the person picks in /theme
// (stored as custom:<plugin>:<file name>). Everything here draws only while that theme is picked, so another theme is left
// alone: a moon-and-sword banner until the first prompt, a violet card round the person's prompts, a moon-and-sword rule
// above each reply, cultivation words closing each turn, and a badge in the footer. The spinner words are in register.tsx.
// register.tsx calls registerTerminalLook, since a plugin may name only one hooks module.

const THEME_ID = 'custom:celestial-blade:celestial-blade'
const POLL_MS = 1500
const BADGE = '⚔ Celestial Blade'
const MOON = '☾'
const SWORD = '⚔'
const REPLY_RULE_MAX_WIDTH = 44
const REPLY_RULE_MARGIN = 8

const GOLD = '#f6cf6a'
const JADE = '#5fd0ff'
const VIOLET = '#d0a0ff'

// What closes a turn, in the register of the waiting words: "<word> for 12s" after the engine's own line.
const TURN_WORDS = [
  'Circulated the Heavenly Cycle',
  'Comprehended the True Scripture',
  'Condensed Sword Qi',
  'Awakened the Spirit Sense',
  'Refined the Elixir',
  'Unfolded the Sword Array',
] as const

// The banner moves: a Raster scene (terminal-night-scene.ts) repainted every frame without redrawing the screen.
const FRAME_MS = 66
const SCENE_ROWS = 4
const BANNER_ROWS = SCENE_ROWS + 2
const SCENE_MIN_WIDTH = 24
const SCENE_MAX_WIDTH = 120
const SCENE_MARGIN = 2
const MOON_PHASES = ['🌑', '🌒', '🌓', '🌔', '🌕', '🌖', '🌗', '🌘'] as const
const SPINNER_PHASE_MS = 220

type Scene = { requestId: string; columns: number; frame: () => string }

let scene: Scene | undefined

const BANNER_TITLE = '   Celestial Blade · Sword · Moon'
const BANNER_TAG = '   One sword follows the moon, ten thousand miles of azure cloud.'

let isPicked = false
let turns = 0
let isPrompted = false

/** Re-reads which /theme is picked; a mod can read the pick but not set it. */
async function refresh($: Pick<EngineInterface, 'settings' | 'ui'>): Promise<void> {
  const settings = await $.settings.read()
  const picked = String(settings.theme ?? '') === THEME_ID

  if (picked === isPicked) {
    return
  }
  isPicked = picked
  isPrompted = false
  $.ui.invalidate('ui.render')
}

/** Adds the terminal hooks to the plugin's one hooks module (a plugin names a single module, so register.tsx calls this). */
/** Starts following the /theme pick; register.tsx calls it from its own session.start hook. */
export async function startTerminalLook($: Pick<EngineInterface, 'settings' | 'ui' | 'clock'>): Promise<void> {
  await refresh($)
  $.clock.every(POLL_MS, () => void refresh($).catch(() => undefined))
  // Repaints the mounted scene in place; a denied blit (banner gone) is harmless.
  $.clock.every(FRAME_MS, () => {
    if (scene && isPicked && !isPrompted) {
      void $.ui.blit({ requestId: scene.requestId, key: 'scene', cells: scene.frame() }).catch(() => undefined)
    }
  })
}

/** The banner stays until the first real prompt; register.tsx calls this from its own prompt.submit hook. */
export function notePrompt($: Pick<EngineInterface, 'ui'>, isMeta: boolean | undefined): void {
  if (isPicked && isMeta !== true && !isPrompted) {
    isPrompted = true
    $.ui.invalidate('ui.render')
  }
}

/** The text the spinner draws after its word in the terminal, or undefined to leave the engine's. */
export const terminalSpinnerSuffix = (surface: string): string | undefined =>
  isPicked && surface === 'terminal' ? `… ${MOON_PHASES[Math.floor(Date.now() / SPINNER_PHASE_MS) % MOON_PHASES.length]}` : undefined

export const registerTerminalLook: Register = on => {
  on('turn.start', ($, e, next) => {
    if (e.agentId === undefined) {
      turns++
    }

    return next(e)
  })

  on('ui.render', { component: 'SessionMode' }, ($, e, next) => {
    if (!isPicked || e.surface !== 'terminal') {
      return next(e)
    }

    return next({ ...e, props: { ...e.props, modes: [...e.props.modes, BADGE] } })
  })

  on('ui.render', { component: 'TurnDuration' }, async ($, e, next) => {
    if (!isPicked || e.surface !== 'terminal') {
      return next(e)
    }
    const line = await next({ ...e, props: { ...e.props, word: TURN_WORDS[turns % TURN_WORDS.length] ?? e.props.word } })
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="row">
        <Text color={GOLD}>{SWORD} </Text>
        {line}
        <Text color={GOLD}> {MOON}</Text>
      </Box>
    )
  })

  // Your own prompts sit in a violet card.
  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    const inner = await next(e)
    const isPlainPrompt = e.props.origin.kind === 'composer' && !e.props.isExpanded

    if (!isPicked || e.surface !== 'terminal' || !isPlainPrompt) {
      return inner
    }
    const { Box, Text } = $.ui.resolve(e)

    return (
      <Box borderStyle="round" borderColor={VIOLET} paddingX={1} flexDirection="column">
        <Text color={VIOLET} weight="bold">◈ Fellow Daoist</Text>
        {inner}
      </Box>
    )
  })

  // Each reply opens with a thin moon-and-sword rule; the reply itself is the engine's, untouched.
  on('ui.render', { component: 'AssistantMessage' }, async ($, e, next) => {
    const inner = await next(e)

    if (!isPicked || e.surface !== 'terminal' || e.props.isSummary) {
      return inner
    }
    const { Box, Text } = $.ui.resolve(e)
    const body = hasFence(e.props.text) ? snippetBody($, e, e.props.text, e.props.isFirstOfReply) : inner

    if (!e.props.isFirstOfReply) {
      return body
    }
    const width = Math.max(8, Math.min(REPLY_RULE_MAX_WIDTH, (e.viewport?.columns ?? 60) - REPLY_RULE_MARGIN))

    return (
      <Box flexDirection="column">
        <Text>
          <Text color={GOLD}>{MOON} </Text>
          <Text color={JADE}>{'─'.repeat(width)}</Text>
          <Text color={GOLD}> {SWORD}</Text>
        </Text>
        {body}
      </Box>
    )
  })

  // The banner above the prompt, until the first prompt; whatever other mods draw stays beneath it.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const below = await next(e)

    if (!isPicked || isPrompted || e.surface !== 'terminal' || e.props.hasSurvey || e.props.maxRows <= BANNER_ROWS + 1) {
      scene = undefined

      return below
    }
    const { Box, Raster, Text } = $.ui.resolve(e)
    const width = Math.max(SCENE_MIN_WIDTH, Math.min(SCENE_MAX_WIDTH, (e.viewport?.columns ?? 60) - SCENE_MARGIN))

    if (scene?.requestId !== e.requestId || scene.columns !== width) {
      scene = { requestId: e.requestId, columns: width, frame: createNightScene(width, SCENE_ROWS) }
    }

    return (
      <Box flexDirection="column">
        <Raster key="scene" columns={width} rows={SCENE_ROWS} cells={scene.frame()} />
        <Text color={JADE} weight="bold">{BANNER_TITLE}</Text>
        <Text color={GOLD} weight="bold">{BANNER_TAG}</Text>
        {below}
      </Box>
    )
  })
}
