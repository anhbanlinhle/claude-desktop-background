import type { Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { NIGHT } from './night'

// Sakura at night: plum-black surfaces, dusty pastel pink for what you act on.
// Dark only, so the look stays dark whatever the app's own mode is.
const { theme, problems } = makeColors({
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

const LOOK: ThemeSetArgs = {
  overrideColorScheme: 'dark',
  // No veil over the scene: the shader dims what drifts behind words instead.
  backdrop: { scene: 'petals', glass: { blur: 0, tint: '#170f16', opacity: 0 } },
  colors: {
    ...theme,
    inputs: {
      dark: { ...theme.inputs.dark, 'bg-user-message': '#3a2433', 'text-user-message': '#fbeaf0' },
    },
  },
}

// Your own messages: round, with one corner drawn in like the foot of a petal.
const STYLE: ThemeStyle = {
  UserMessage: {
    color: 'text-user-message',
    backgroundColor: 'bg-user-message',
    radius: [18, 18, 5, 18],
    borderColor: 'border-accent',
    borderWidth: 1,
  },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    try {
      await $.theme.set({ ...LOOK, style: STYLE })
    } catch (error) {
      // An older build takes no `style`: keep the colors and the petals.
      $.ui.log(String(error))
      await $.theme.set(LOOK)
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    if (e.props.plugin !== 'sakura' || e.props.scene !== 'petals') {
      return next(e)
    }

    const { Shader, Svg } = $.ui.resolve(e)

    return (
      <Shader module="./petals.ts">
        <Svg source={NIGHT} alt="A cherry bough in blossom at night, its petals falling" isInteractive />
      </Shader>
    )
  })
}
