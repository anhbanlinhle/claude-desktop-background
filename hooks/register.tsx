import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { LookId } from '../types'
import { isLookId, LOOK_IDS, LOOKS } from './looks'
import { NIGHT } from './night'
import { RAIN } from './rain-still'

/**
 * A still picture with its motion taken out, for the desktop app. That app hides the still one once
 * the live scene plays, but goes on redrawing it for as long as anything in it moves, which can
 * double what the theme costs. Phones play no live scene, so there the still one moves.
 */
const atRest = (svg: string): string =>
  svg.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}\s*/g, '').replace(/animation[\w-]*:[^;}"]*;?/g, '')

const NIGHT_AT_REST = atRest(NIGHT)
const RAIN_AT_REST = atRest(RAIN)

/** The theme that is on in this session. The menu draws from it, so it follows by itself. */
const worn = atom({ plugin: 'sakura', key: 'look' } as const, 'sakura')

/** How often a session looks whether a theme was picked in another one. */
const FOLLOW_MS = 3000

/** With fewer cells across than this, both names do not fit beside the model's. */
const NARROW = 74

/** The last pick this session has heard of, its own or another session's. */
let heard: LookId | undefined

/** The last pick, which all sessions share; undefined before the first one. */
async function lastPick($: EngineInterface): Promise<LookId | undefined> {
  try {
    const value = await $.store.get('look')
    return isLookId(value) ? value : undefined
  } catch {
    // A store that can't be read is no reason to go without a theme.
    return undefined
  }
}

/** Puts a theme on in this session; answers whether an app here draws it. */
async function wear($: EngineInterface, id: LookId): Promise<boolean> {
  const { theme, style } = LOOKS[id]
  let result
  try {
    result = await $.theme.set({ ...theme, style })
  } catch (error) {
    // An older build takes no `style`: keep the colors and the scene.
    $.ui.log(String(error))
    result = await $.theme.set(theme)
  }
  await update($, worn, () => id)
  return result.isDrawn
}

/** A person's pick: on here at once, then kept for every session. */
async function pick($: EngineInterface, id: LookId): Promise<boolean> {
  const isDrawn = await wear($, id)
  try {
    await $.store.set('look', id)
    heard = id
  } catch (error) {
    $.ui.log(String(error))
    $.ui.toast(`${LOOKS[id].name} is on here, but could not be saved for your other sessions.`)
  }
  return isDrawn
}

/** Wears what another session picked. Nothing announces a pick, so this looks for one. */
async function follow($: EngineInterface): Promise<void> {
  // Held against what was known before the read: a pick made here meanwhile is newer.
  const before = heard
  const id = await lastPick($)
  if (id !== undefined && id !== before) {
    heard = id
    await wear($, id)
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    for (const { problems } of Object.values(LOOKS)) {
      const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))
      if (unpainted !== undefined) {
        $.ui.toast(unpainted)
      }
    }

    heard = await lastPick($)
    await wear($, heard ?? 'sakura')

    try {
      await $.command.register({
        name: 'switch-theme',
        description: 'Switch between the Sakura and Moonlight themes',
        immediate: true,
      })
    } catch (error) {
      // Another command has the name: the menu still works.
      $.ui.log(String(error))
    }

    $.clock.every(FOLLOW_MS, () => follow($))
    return next(e)
  })

  on('command.run', { command: 'switch-theme' }, async ($, e) => {
    const asked = e.args.trim().toLowerCase()
    const other = (await read($, worn)) === 'sakura' ? 'moonlight' : 'sakura'
    const id = isLookId(asked) ? asked : other
    const isDrawn = await pick($, id)
    const { name } = LOOKS[id]
    return {
      text: isDrawn ? `${name} is on.` : `${name} is picked. It shows in the Claude desktop app.`,
      isTextDisplayOnly: true,
    }
  })

  // The menu: the two names, in the row at the foot of the message box. That row cuts off what does
  // not fit, so a narrow window gets a single button, which goes to the other theme.
  on('ui.render', { component: 'SessionMode' }, async ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }
    const { Box, Button, Text } = $.ui.resolve(e)
    const current = await read($, worn)
    if ((e.viewport?.columns ?? NARROW) < NARROW) {
      const other = current === 'sakura' ? 'moonlight' : 'sakura'
      const label = `${LOOKS[current].name} theme, on. Switch to ${LOOKS[other].name}`
      return (
        <Box>
          {await next(e)}
          <Button key="other" label={label} onPress={() => pick($, other)}>
            ⇄ {LOOKS[current].name}
          </Button>
        </Box>
      )
    }
    return (
      <Box>
        {await next(e)}
        {LOOK_IDS.map(id => {
          const { name } = LOOKS[id]
          return id === current ? (
            <Button key={id} label={`${name} theme, on`} onPress={() => pick($, id)}>
              <Text color="text-primary">✓ {name}</Text>
            </Button>
          ) : (
            <Button key={id} label={`${name} theme`} onPress={() => pick($, id)}>
              {name}
            </Button>
          )
        })}
      </Box>
    )
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    if (e.props.plugin !== 'sakura') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    const isDesktop = e.surface === 'desktop'
    // The app finds a scene by the path written here, so each one is spelled out.
    if (e.props.scene === 'petals') {
      return (
        <Shader module="./petals.ts">
          <Svg
            source={isDesktop ? NIGHT_AT_REST : NIGHT}
            alt="A cherry bough in blossom at night, its petals falling"
            isInteractive
          />
        </Shader>
      )
    }
    if (e.props.scene === 'rain') {
      return (
        <Shader module="./rain.ts">
          <Svg
            source={isDesktop ? RAIN_AT_REST : RAIN}
            alt="A big moon on a rainy night, seen through wet glass"
            isInteractive
          />
        </Shader>
      )
    }
    return next(e)
  })
}
