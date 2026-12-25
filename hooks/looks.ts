import type { ThemeSetArgs, ThemeStyle } from 'claude-code'

import type { LookId } from '../types'
import { makeColors } from './make-colors.js'

/** One theme: its name and a few words about it, what it paints, and what the color check found. */
export type Look = {
  name: string
  about: string
  theme: ThemeSetArgs
  // Apart from `theme`, because an older build refuses a theme that has one.
  style: ThemeStyle
  problems: readonly string[]
}

// All are dark only, so they stay dark whatever the app's own mode is.

// Sakura at night: plum-black surfaces, dusty pastel pink for what you act on.
const plum = makeColors({
  label: 'Sakura at night',
  only: 'dark',
  roles: {
    accent: {
      seed: '#e8a5bb',
      fillShade: 250,
      stops: { 100: '#f8dbe4', 250: '#e3a0b7', 300: '#eba9c0', 450: '#b9637f', 600: '#7d3f55' },
    },
    danger: { seed: '#e8604a', fillShade: 300 },
    success: { seed: '#8fb878', fillShade: 300 },
    warning: '#dba45c',
    pro: '#b9a0e6',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#170f16',
        'surface-1': '#1f151e',
        'surface-2': '#251924',
        'surface-3': '#2c1e2a',
        'text-primary': '#f7e8ee',
        'text-secondary': '#d9c0cc',
        'text-muted': '#b39aa8',
      },
    },
    git: {
      added: '#8fcf86',
      removed: '#ff8a80',
      modified: '#e8c27a',
      merged: '#c3aaf0',
      closed: '#ff938a',
      conflicting: '#f0a870',
      draft: '#b8a6b0',
    },
  },
})

// Moonlight: violet-black surfaces, the lavender of a bright moon for words and links, and a
// deeper violet under buttons, so nothing on the page glares.
const violet = makeColors({
  label: 'Moonlight',
  only: 'dark',
  roles: {
    accent: {
      seed: '#b9a2f2',
      fillShade: 400,
      stops: { 100: '#e9e1fd', 250: '#b39bec', 300: '#bea9f5', 400: '#9479d2', 450: '#8469c2', 600: '#4f3f80' },
    },
    danger: { seed: '#e8604a', fillShade: 300 },
    success: { seed: '#7fb89a', fillShade: 300 },
    warning: '#d9b36a',
    pro: '#e39bc8',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#120e1f',
        'surface-1': '#19142a',
        'surface-2': '#201a35',
        'surface-3': '#261f3d',
        'text-primary': '#f3effd',
        'text-secondary': '#c9c0de',
        'text-muted': '#a197bb',
      },
    },
    git: {
      added: '#86cda4',
      removed: '#ff8a80',
      modified: '#e8c680',
      merged: '#c7b2fa',
      closed: '#ee8fae',
      conflicting: '#f0a870',
      draft: '#b6accb',
    },
  },
})

// Snowfall: blue-black surfaces, ice blue for words and links, and a deeper blue under buttons.
const ice = makeColors({
  label: 'Snowfall',
  only: 'dark',
  roles: {
    accent: {
      seed: '#93c7f5',
      fillShade: 400,
      stops: { 100: '#dcecfc', 250: '#84bbef', 300: '#9bccf8', 400: '#5190cd', 450: '#427db7', 600: '#244b73' },
    },
    danger: { seed: '#e8604a', fillShade: 300 },
    success: { seed: '#7ab8a2', fillShade: 300 },
    warning: '#dcb56a',
    pro: '#b9a0e6',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b121d',
        'surface-1': '#111a28',
        'surface-2': '#172233',
        'surface-3': '#1c2a3e',
        'text-primary': '#eaf2fb',
        'text-secondary': '#bfcde0',
        'text-muted': '#96a8c1',
      },
    },
    git: {
      added: '#86cfae',
      removed: '#ff8f88',
      modified: '#e8ca84',
      merged: '#bfabf5',
      closed: '#f08fa6',
      conflicting: '#f0ae76',
      draft: '#abb9cb',
    },
  },
})

/**
 * What a theme's scene goes by, and the color of the sidebar and the message box, which are dark
 * glass over it. No veil over the scene itself: the shaders dim what is behind words instead.
 */
const nightOver = (tint: string): ThemeSetArgs['backdrop'] => ({ scene: 'night', glass: { blur: 0, tint, opacity: 0 } })

export const LOOKS: Readonly<Record<LookId, Look>> = {
  sakura: {
    name: 'Sakura',
    about: 'Cherry blossoms and falling petals',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: nightOver('#170f16'),
      colors: {
        ...plum.theme,
        inputs: { dark: { ...plum.theme.inputs.dark, 'bg-user-message': '#3a2433', 'text-user-message': '#fbeaf0' } },
      },
    },
    // Your own messages: round, with one corner drawn in like the foot of a petal.
    style: {
      UserMessage: {
        color: 'text-user-message',
        backgroundColor: 'bg-user-message',
        radius: [18, 18, 5, 18],
        borderColor: 'border-accent',
        borderWidth: 1,
      },
    },
    problems: plum.problems,
  },
  moonlight: {
    name: 'Moonlight',
    about: 'Rain on the window under a big moon',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: nightOver('#120e1f'),
      colors: {
        ...violet.theme,
        inputs: { dark: { ...violet.theme.inputs.dark, 'bg-user-message': '#2b2145', 'text-user-message': '#f1ecfd' } },
      },
    },
    // Your own messages: round, with the top corner drawn to a point like a drop.
    style: {
      UserMessage: {
        color: 'text-user-message',
        backgroundColor: 'bg-user-message',
        radius: [18, 5, 18, 18],
        borderColor: 'border-accent',
        borderWidth: 1,
      },
    },
    problems: violet.problems,
  },
  snowfall: {
    name: 'Snowfall',
    about: 'Snow and frost under drifting clouds',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: nightOver('#0b121d'),
      colors: {
        ...ice.theme,
        inputs: { dark: { ...ice.theme.inputs.dark, 'bg-user-message': '#1a3049', 'text-user-message': '#edf5fd' } },
      },
    },
    // Your own messages: two corners round and two cut close, like a chip of ice.
    style: {
      UserMessage: {
        color: 'text-user-message',
        backgroundColor: 'bg-user-message',
        radius: [18, 6, 18, 6],
        borderColor: 'border-accent',
        borderWidth: 1,
      },
    },
    problems: ice.problems,
  },
}

/** Every theme, in the order the picker lists them: the one they are written in above. */
export const LOOK_IDS = Object.keys(LOOKS) as readonly LookId[]

/** Whether a value from outside, such as the store's, names one of the themes. */
export const isLookId = (value: unknown): value is LookId => LOOK_IDS.some(id => id === value)
