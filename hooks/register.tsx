import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { LookId } from '../types'
import { changeTo, lookOn, sceneOn, wear } from './change'
import { isLookId, LOOK_IDS, LOOKS } from './looks'
import { NIGHT } from './night'
import { RAIN } from './rain-still'
import { SNOW, SNOW_AT_REST } from './snow-still'

/**
 * A still picture with its motion taken out, for the desktop app. That app hides the still one once
 * the live scene plays, but goes on redrawing it for as long as anything in it moves, which can
 * double what the theme costs. Phones play no live scene, so there the still one moves.
 */
const atRest = (svg: string): string =>
  svg.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}\s*/g, '').replace(/animation[\w-]*:[^;}"]*;?/g, '')

const NIGHT_AT_REST = atRest(NIGHT)
const RAIN_AT_REST = atRest(RAIN)

const NAMES = LOOK_IDS.map(id => LOOKS[id].name).join(', ')

/** Whether the list of themes is open above the message box. */
const isListed = atom({ plugin: 'sakura', key: 'isListed' } as const, false)

/** How often a session looks whether a theme was picked in another one. */
const FOLLOW_MS = 3000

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

/** A person's pick: on here at once, then kept for every session. Answers whether an app here draws it. */
async function pick($: EngineInterface, id: LookId): Promise<boolean> {
  const isDrawn = await changeTo($, id)
  try {
    await $.store.set('look', id)
    heard = id
  } catch (error) {
    $.ui.log(String(error))
    $.ui.toast(`${LOOKS[id].name} is on here, but could not be saved for your other sessions.`)
  }
  return isDrawn
}

/** Goes over to what another session picked. Nothing announces a pick, so this looks for one. */
async function follow($: EngineInterface): Promise<void> {
  // Held against what was known before the read: a pick made here meanwhile is newer.
  const before = heard
  const id = await lastPick($)
  if (id !== undefined && id !== before) {
    heard = id
    await changeTo($, id)
  }
}

async function closeList($: EngineInterface): Promise<void> {
  if (await read($, isListed)) {
    await update($, isListed, () => false)
  }
}

/** The same from a hook that draws, which may not change anything itself. */
function closeListSoon($: EngineInterface): void {
  $.clock.after(0, () => closeList($))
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
        description: `Switch the theme: ${NAMES}`,
        argumentHint: '[name]',
        immediate: true,
      })
    } catch (error) {
      // Another command has the name: the picker still works.
      $.ui.log(String(error))
    }

    $.clock.every(FOLLOW_MS, () => follow($))
    return next(e)
  })

  // Without a name it goes to the next theme, and from the last one back to the first.
  on('command.run', { command: 'switch-theme' }, async ($, e) => {
    const asked = e.args.trim().toLowerCase()
    const following = LOOK_IDS[(LOOK_IDS.indexOf(await lookOn($)) + 1) % LOOK_IDS.length]
    const id = asked === '' ? following : LOOK_IDS.find(known => known === asked || LOOKS[known].name.toLowerCase() === asked)
    if (id === undefined) {
      return { text: `There is no theme called ${e.args.trim()}. Pick one of these: ${NAMES}.`, isTextDisplayOnly: true }
    }
    const isDrawn = await pick($, id)
    const { name } = LOOKS[id]
    return {
      text: isDrawn ? `${name} is on.` : `${name} is picked. It shows in the Claude desktop app.`,
      isTextDisplayOnly: true,
    }
  })

  // ── The picker, made like the model's ──
  // A button that says which theme is on, beside the model's own.
  on('ui.render', { component: 'SessionMode', surface: 'desktop' }, async ($, e, next) => {
    const { Box, Button, Text } = $.ui.resolve(e)
    const { name } = LOOKS[await lookOn($)]
    return (
      <Box>
        {await next(e)}
        <Button key="theme" label={`Theme: ${name}`} onPress={() => update($, isListed, isOpen => !isOpen)}>
          <Text color="text">{name}</Text>
        </Button>
      </Box>
    )
  })

  // Its list. The app lets a mod draw no small menu that floats, so it opens above the message box.
  let hadKeyboard = false
  on('ui.render', { component: 'AbovePrompt', surface: 'desktop' }, async ($, e, next) => {
    const hasKeyboard = e.props.isFocused === true
    if (hadKeyboard && !hasKeyboard) {
      closeListSoon($)
    }
    hadKeyboard = hasKeyboard
    if (e.props.hasSurvey || !(await read($, isListed))) {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)
    const current = await lookOn($)
    return (
      <Box>
        {/* Reaches over the see-through card the app puts here, so no petal shows behind a name. */}
        <Box
          flexGrow={1}
          flexDirection="column"
          marginX={-1.43}
          marginY={-1.4}
          padding="xs"
          backgroundColor="composerSidebarBackground"
          borderStyle="round"
        >
          {LOOK_IDS.map(id => {
            const { name, about } = LOOKS[id]
            const isOn = id === current
            return (
              <Button
                key={id}
                plain
                autoFocus={isOn ? true : undefined}
                label={isOn ? `${name}, on` : name}
                onPress={() => Promise.all([closeList($), pick($, id)])}
              >
                <Box justifyContent="space-between" alignItems="center" paddingX={1.2} paddingY={0.45}>
                  <Box flexDirection="column">
                    <Text>{name}</Text>
                    <Text size="footnote" color="subtle">
                      {about}
                    </Text>
                  </Box>
                  <Text size="title" color="suggestion">
                    {isOn ? '✓' : ''}
                  </Text>
                </Box>
              </Button>
            )
          })}
        </Box>
        {/* The app takes away the margins of a box that is alone here. */}
        <Box />
      </Box>
    )
  })

  // It closes on a pick, and as a menu does when you turn to something else: click beside it, or type.
  on('ui.pointer', async ($, e, next) => {
    await closeList($)
    return next(e)
  })
  let hadDraft: boolean | undefined
  on('ui.render', { component: 'PromptHint', surface: 'desktop' }, ($, e, next) => {
    if (hadDraft !== undefined && hadDraft !== e.props.isDraft) {
      closeListSoon($)
    }
    hadDraft = e.props.isDraft
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== 'sakura') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    const isDesktop = e.surface === 'desktop'
    const { look, values } = await sceneOn($)
    // The app finds a scene by the path written here, so each one is spelled out.
    switch (look) {
      case 'sakura':
        return (
          <Shader module="./petals.ts" values={values}>
            <Svg
              source={isDesktop ? NIGHT_AT_REST : NIGHT}
              alt="A cherry bough in blossom at night, its petals falling"
              isInteractive
            />
          </Shader>
        )
      case 'moonlight':
        return (
          <Shader module="./rain.ts" values={values}>
            <Svg
              source={isDesktop ? RAIN_AT_REST : RAIN}
              alt="A big moon on a rainy night, seen through wet glass"
              isInteractive
            />
          </Shader>
        )
      case 'snowfall':
        return (
          <Shader module="./snow.ts" values={values}>
            <Svg
              source={isDesktop ? SNOW_AT_REST : SNOW}
              alt="Snow falling at night under moonlit clouds, frost growing over the window"
              isInteractive
            />
          </Shader>
        )
    }
  })
}
