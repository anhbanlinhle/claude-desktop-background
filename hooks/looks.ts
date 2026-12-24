import type { ThemeSetArgs, ThemeStyle } from 'claude-code'

import type { LookId } from '../types'
import { makeColors } from './make-colors.js'

/** One theme: its name in the menu, what it paints, and what the color check found. */
export type Look = {
  name: string
  theme: ThemeSetArgs
  // Apart from `theme`, because an older build refuses a theme that has one.
  style: ThemeStyle
  problems: readonly string[]
}

// Both are dark only, so they stay dark whatever the app's own mode is.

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

// Moonlight: navy-black surfaces, the moon's pale blue for words and links, and a
// deeper blue under buttons, so nothing on the page glares.
const navy = makeColors({
  label: 'Moonlight',
  only: 'dark',
  roles: {
    accent: {
      seed: '#9cbbe8',
      fillShade: 400,
      stops: { 100: '#dbe7fa', 250: '#97b5e3', 300: '#a3c0ec', 400: '#7094c8', 450: '#6489bf', 600: '#3c5680' },
    },
    danger: { seed: '#e8604a', fillShade: 300 },
    success: { seed: '#7fb89a', fillShade: 300 },
    warning: '#d9b36a',
    pro: '#b3a3ec',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0d141f',
        'surface-1': '#131b28',
        'surface-2': '#182232',
        'surface-3': '#1c2739',
        'text-primary': '#e8f0fb',
        'text-secondary': '#b9c7dc',
        'text-muted': '#8e9db5',
      },
    },
    git: {
      added: '#86cda4',
      removed: '#ff8a80',
      modified: '#e8c680',
      merged: '#c0b0f5',
      closed: '#ee8fae',
      conflicting: '#f0a870',
      draft: '#a3b0c4',
    },
  },
})

export const LOOKS: Readonly<Record<LookId, Look>> = {
  sakura: {
    name: 'Sakura',
    theme: {
      overrideColorScheme: 'dark',
      // No veil over the scene: the shader dims what drifts behind words instead.
      backdrop: { scene: 'petals', glass: { blur: 0, tint: '#170f16', opacity: 0 } },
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
    theme: {
      overrideColorScheme: 'dark',
      backdrop: { scene: 'rain', glass: { blur: 0, tint: '#0d141f', opacity: 0 } },
      colors: {
        ...navy.theme,
        inputs: { dark: { ...navy.theme.inputs.dark, 'bg-user-message': '#1d2c44', 'text-user-message': '#eaf2fd' } },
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
    problems: navy.problems,
  },
}

/** The themes in the menu's order. */
export const LOOK_IDS: readonly LookId[] = ['sakura', 'moonlight']

/** Whether a value from outside, such as the store's, names one of the themes. */
export const isLookId = (value: unknown): value is LookId => LOOK_IDS.some(id => id === value)
