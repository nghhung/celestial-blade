import type { ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Night-blue grays, jade accent, gold elixir warning.
export const { theme, problems } = makeColors({
  label: 'Xianxia sword and moon',
  roles: { accent: '#22d3ee', danger: '#fb7185', success: '#34d399', warning: '#fbbf24', pro: '#c084fc' },
  only: 'dark',
  dark: {
    gray: {
      anchors: {
        'surface-0': '#091118',
        'surface-1': '#101c26',
        'surface-2': '#101c26',
        'surface-3': '#101c26',
        'text-primary': '#dce6ec',
        'text-secondary': '#7a93a6',
        'text-muted': '#6a8296',
      },
    },
  },
})

// Panel #101c26 at 70% (b3): clear enough to see the backdrop, solid enough that the engine keeps the frame.
// The reader's bubble glows violet and Claude's glows jade, each with a soft coloured shadow.
const BUBBLE: ThemeMessageRule = {
  color: '#dce6ec',
  backgroundColor: '#101c26b3',
  borderWidth: 1,
  radius: 10,
}
const USER_BUBBLE: ThemeMessageRule = { ...BUBBLE, borderColor: '#c084fcaa', shadow: { x: 0, y: 0, blur: 14, color: '#a855f755' } }
const ASSISTANT_BUBBLE: ThemeMessageRule = { ...BUBBLE, borderColor: '#2dd4bfaa', shadow: { x: 0, y: 0, blur: 14, color: '#14b8a655' } }

/** The whole look for one backdrop scene (see sceneNameOf). */
export const lookFor = (sceneName: string): ThemeSetArgs => ({
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: sceneName, glass: { tint: '#101c26', opacity: 0.3, blur: 0 } },
  style: { UserMessage: USER_BUBBLE, AssistantMessage: ASSISTANT_BUBBLE },
})

/** Plain look for a build that refuses `style`, so the scene and colors still apply. */
export const lookWithoutStyle = (sceneName: string): ThemeSetArgs => ({ ...lookFor(sceneName), style: undefined })
