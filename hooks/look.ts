import type { ThemeMessageRule, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

// Night-blue grays, jade accent, gold elixir warning.
export const { theme, problems } = makeColors({
  label: 'Xianxia sword and moon',
  roles: { accent: '#38bdf8', danger: '#e5646a', success: '#5fbf8a', warning: '#eab308', pro: '#a78bfa' },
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

// Panel #101c26 at 70% (b3): clear enough to see the backdrop, solid enough that the engine keeps the frame. Hairline gold #c59b6d at 25% (40).
const BUBBLE: ThemeMessageRule = {
  color: '#dce6ec',
  backgroundColor: '#101c26b3',
  borderColor: '#c59b6d40',
  borderWidth: 1,
  radius: 10,
}

/** The whole look for one backdrop scene (see sceneNameOf). */
export const lookFor = (sceneName: string): ThemeSetArgs => ({
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: sceneName, glass: { tint: '#101c26', opacity: 0.35, blur: 0 } },
  style: { UserMessage: BUBBLE, AssistantMessage: BUBBLE },
})

/** Plain look for a build that refuses `style`, so the scene and colors still apply. */
export const lookWithoutStyle = (sceneName: string): ThemeSetArgs => ({ ...lookFor(sceneName), style: undefined })
