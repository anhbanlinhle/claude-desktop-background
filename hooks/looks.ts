import type { ThemeScene, ThemeSetArgs, ThemeStyle } from 'claude-code'

import type { LookId } from '../types'
import { makeColors } from './make-colors.js'

/** What a theme paints: colors, over a live scene. */
export type SceneTheme = ThemeSetArgs & { readonly backdrop: ThemeScene }

/** One theme: its name and a few words about it, what it paints, and what the color check found. */
export type Look = {
  name: string
  about: string
  theme: SceneTheme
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

// Autumn: surfaces like embers that have nearly gone out, and the full orange of a pumpkin for what
// you act on. Orange that is only darkened is brown, so what is dark leans to red instead.
const ember = makeColors({
  label: 'Autumn',
  only: 'dark',
  roles: {
    accent: {
      seed: '#ff8f3f',
      fillShade: 400,
      stops: { 100: '#ffe2ca', 250: '#ff8a38', 300: '#ff9f57', 400: '#d9641c', 450: '#c25413', 600: '#7f3808' },
    },
    danger: { seed: '#f0604c', fillShade: 300 },
    success: { seed: '#a6b866', fillShade: 300 },
    warning: '#f2c14e',
    pro: '#d3a0dc',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#180907',
        'surface-1': '#260e09',
        'surface-2': '#2e120b',
        'surface-3': '#391b12',
        'text-primary': '#fff0e3',
        'text-secondary': '#f4cdac',
        'text-muted': '#dfa780',
      },
    },
    git: {
      added: '#b3cc74',
      removed: '#ff8a80',
      modified: '#f5cb5c',
      merged: '#d0aef0',
      closed: '#fb8fa0',
      conflicting: '#ffa65e',
      draft: '#c9ac98',
    },
  },
})

// Radioactive: green-black surfaces, and the green of a chart that glows in the dark for what you
// act on. Success is a cooler green, so the two don't look alike.
const acid = makeColors({
  label: 'Radioactive',
  only: 'dark',
  roles: {
    accent: {
      seed: '#a5dc62',
      fillShade: 400,
      stops: { 100: '#e6f8cd', 250: '#9bd35a', 300: '#abdf6c', 400: '#6c9f35', 450: '#5b8a2b', 600: '#38581a' },
    },
    danger: { seed: '#ec6a50', fillShade: 300 },
    success: { seed: '#5fc3a4', fillShade: 300 },
    warning: '#e6c955',
    pro: '#b9a6ea',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b110b',
        'surface-1': '#111911',
        'surface-2': '#172116',
        'surface-3': '#1d2a1b',
        'text-primary': '#edf7e7',
        'text-secondary': '#c3d4ba',
        'text-muted': '#98ac8f',
      },
    },
    git: {
      added: '#78d3a6',
      removed: '#ff8a7c',
      modified: '#e8d06a',
      merged: '#c0adf5',
      closed: '#f08fa6',
      conflicting: '#f0ae76',
      draft: '#acbaa4',
    },
  },
})

// Inferno: lava that has cooled to black with some red left in it, and the red of a glowing crack for
// what you act on. What went wrong is rose, so the two don't look alike.
const blaze = makeColors({
  label: 'Inferno',
  only: 'dark',
  roles: {
    accent: {
      seed: '#ff5c46',
      fillShade: 400,
      stops: { 100: '#ffd9d1', 250: '#ff6a54', 300: '#ff7c68', 400: '#d23222', 450: '#c93424', 600: '#7d1a11' },
    },
    danger: { seed: '#f279b0', fillShade: 300 },
    success: { seed: '#8fbf74', fillShade: 300 },
    warning: '#f5b84a',
    pro: '#c8a4f0',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#170606',
        'surface-1': '#290e0c',
        'surface-2': '#2f100f',
        'surface-3': '#3d1b18',
        'text-primary': '#ffece8',
        'text-secondary': '#ecc3bb',
        'text-muted': '#cf958b',
      },
    },
    git: {
      added: '#9ccb7f',
      removed: '#ff8f9f',
      modified: '#f4c763',
      merged: '#cdb0f6',
      closed: '#ff8dbb',
      conflicting: '#ffb072',
      draft: '#c3a49e',
    },
  },
})

// Sunflower: the cool dark of leaves at night, and the yellow of a petal with the sun behind it for
// what you act on. The words on that yellow are dark. Its panels have no yellow: dark yellow is olive.
const gold = makeColors({
  label: 'Sunflower',
  only: 'dark',
  roles: {
    accent: {
      seed: '#ffcf33',
      fillShade: 250,
      stops: { 100: '#fff1bf', 250: '#f7c325', 300: '#ffd54d', 450: '#a87d0a', 600: '#624805' },
    },
    danger: { seed: '#ee6650', fillShade: 300 },
    success: { seed: '#8cc070', fillShade: 300 },
    warning: '#f39c4a',
    pro: '#b9a6ee',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#091013',
        'surface-1': '#0f191c',
        'surface-2': '#142125',
        'surface-3': '#1b2b30',
        'text-primary': '#fcf7e4',
        'text-secondary': '#dad4b8',
        'text-muted': '#aeab93',
      },
    },
    git: {
      added: '#9dcb7e',
      removed: '#ff8c7e',
      modified: '#f6cf5c',
      merged: '#c2b0f6',
      closed: '#f58fa8',
      conflicting: '#f5a663',
      draft: '#bbb59b',
    },
  },
})

/**
 * A theme's scene, and the color of the sidebar and the message box, which are dark glass over it.
 * No veil over the scene itself: the shaders dim what is behind words instead.
 *
 * Every scene goes by a name of its own. When the graphics chip restarts under a scene, the app
 * stops showing the scene of that name until another one was on. With one name for all of them,
 * as up to 0.15.0, that took every theme away.
 */
const sceneOf = (id: LookId, tint: string): ThemeScene => ({ scene: id, glass: { blur: 0, tint, opacity: 0 } })

export const LOOKS: Readonly<Record<LookId, Look>> = {
  sakura: {
    name: 'Sakura',
    about: 'Falling petals',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: sceneOf('sakura', '#170f16'),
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
    about: 'A lake in the rain',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: sceneOf('moonlight', '#120e1f'),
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
    about: 'Build a snowman',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: sceneOf('snowfall', '#0b121d'),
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
  autumn: {
    name: 'Autumn',
    about: 'Pumpkin sunset',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: sceneOf('autumn', '#1f0c07'),
      colors: {
        ...ember.theme,
        inputs: { dark: { ...ember.theme.inputs.dark, 'bg-user-message': '#87380b', 'text-user-message': '#fff2e6' } },
      },
    },
    // Your own messages: a leaf, round but for the corners where its stalk and its tip are.
    style: {
      UserMessage: {
        color: 'text-user-message',
        backgroundColor: 'bg-user-message',
        radius: [5, 18, 5, 18],
        borderColor: 'border-accent',
        borderWidth: 1,
      },
    },
    problems: ember.problems,
  },
  radioactive: {
    name: 'Radioactive',
    about: 'Glowing sludge',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: sceneOf('radioactive', '#0b110b'),
      colors: {
        ...acid.theme,
        inputs: { dark: { ...acid.theme.inputs.dark, 'bg-user-message': '#20381a', 'text-user-message': '#f1fae9' } },
      },
    },
    // Your own messages: nearly flat on top and round below, like a drop that hangs.
    style: {
      UserMessage: {
        color: 'text-user-message',
        backgroundColor: 'bg-user-message',
        radius: [6, 6, 18, 18],
        borderColor: 'border-accent',
        borderWidth: 1,
      },
    },
    problems: acid.problems,
  },
  inferno: {
    name: 'Inferno',
    about: 'Lava and flames',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: sceneOf('inferno', '#1a0605'),
      colors: {
        ...blaze.theme,
        inputs: { dark: { ...blaze.theme.inputs.dark, 'bg-user-message': '#6e1610', 'text-user-message': '#fff0ed' } },
      },
    },
    // Your own messages: round, with the top left corner drawn to a point like the tip of a flame.
    style: {
      UserMessage: {
        color: 'text-user-message',
        backgroundColor: 'bg-user-message',
        radius: [4, 18, 18, 18],
        borderColor: 'border-accent',
        borderWidth: 1,
      },
    },
    problems: blaze.problems,
  },
  sunflower: {
    name: 'Sunflower',
    about: 'They turn to you',
    theme: {
      overrideColorScheme: 'dark',
      backdrop: sceneOf('sunflower', '#0a1114'),
      colors: {
        ...gold.theme,
        inputs: { dark: { ...gold.theme.inputs.dark, 'bg-user-message': '#1f3538', 'text-user-message': '#fff9e6' } },
      },
    },
    // Your own messages: round all over, like the face of the flower.
    style: {
      UserMessage: {
        color: 'text-user-message',
        backgroundColor: 'bg-user-message',
        radius: [18, 18, 18, 18],
        borderColor: 'border-accent',
        borderWidth: 1,
      },
    },
    problems: gold.problems,
  },
}

/** Every theme, in the order the picker lists them: the one they are written in above. */
export const LOOK_IDS = Object.keys(LOOKS) as readonly LookId[]

/** Whether a value from outside, such as the store's, names one of the themes. */
export const isLookId = (value: unknown): value is LookId => LOOK_IDS.some(id => id === value)
