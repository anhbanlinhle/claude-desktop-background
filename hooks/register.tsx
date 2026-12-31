import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { LookId } from '../types'
import { PRESS } from './button'
import { changeTo, lookOn, sceneBy, wear } from './change'
import { isLookId, LOOK_IDS, LOOKS } from './looks'
import { CLOSE, fit, narrowest } from './menu'
import { CRATER } from './lava-still'
import { MAPLE } from './leaves-still'
import { NIGHT } from './night'
import { VAULT } from './ooze-still'
import { RAIN } from './rain-still'
import { SNOW, SNOW_AT_REST } from './snow-still'
import { MEADOW } from './sunflowers-still'

/**
 * A still picture with its motion taken out, for the desktop app. That app hides the still one once
 * the live scene plays, but goes on redrawing it for as long as anything in it moves, which can
 * double what the theme costs. Phones play no live scene, so there the still one moves.
 */
const atRest = (svg: string): string =>
  svg.replace(/@keyframes [\w-]+\{(?:[^{}]*\{[^{}]*\})*\}\s*/g, '').replace(/animation[\w-]*:[^;}"]*;?/g, '')

const NIGHT_AT_REST = atRest(NIGHT)
const RAIN_AT_REST = atRest(RAIN)
const MAPLE_AT_REST = atRest(MAPLE)
const VAULT_AT_REST = atRest(VAULT)
const CRATER_AT_REST = atRest(CRATER)
const MEADOW_AT_REST = atRest(MEADOW)

const NAMES = LOOK_IDS.map(id => LOOKS[id].name).join(', ')

/** Whether the menu of themes is open. */
const isMenuOpen = atom({ plugin: 'desktop-background', key: 'isMenuOpen' } as const, false)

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

async function closeMenu($: EngineInterface): Promise<void> {
  if (await read($, isMenuOpen)) {
    await update($, isMenuOpen, () => false)
  }
}

/** The same from a hook that draws, which may not change anything itself. */
function closeMenuSoon($: EngineInterface): void {
  $.clock.after(0, () => closeMenu($))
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
  // A button that says which theme is on, in the free room right of the message box and level with the
  // model's own. Not in the row the model's is in: there the app squeezes the button of a mod into 14
  // pixels, which cuts its letters.
  on('ui.render', { component: 'BesidePrompt', surface: 'desktop' }, async ($, e) => {
    const { Box, Client } = $.ui.resolve(e)
    const { maxColumns, floatColumns, floatRows } = e.props
    const current = await lookOn($)
    const isOpen = await read($, isMenuOpen)
    const rows = LOOK_IDS.map(id => ({ id, name: LOOKS[id].name, about: LOOKS[id].about, isOn: id === current }))
    // Judged by the longest name, so that a pick never moves the button.
    const isBeside = maxColumns >= narrowest(rows)
    const button = (
      <Client key="theme" module="./button.tsx" props={{ name: LOOKS[current].name, isOpen, isOverText: !isBeside }} />
    )
    // Above the box, two lines go to the button, and some columns to the margin at the right.
    const room = isBeside
      ? { lines: floatRows, columns: maxColumns }
      : { lines: floatRows - 2, columns: floatColumns - 8 }
    const layout = fit(rows, room)
    const menu = (
      <Box
        paddingX={0.6}
        paddingY={0.3}
        backgroundColor="composerSidebarBackground"
        borderStyle="round"
        borderColor="promptBorder"
      >
        <Client key="themes" module="./menu.tsx" props={{ rows, layout }} />
      </Box>
    )
    // The app moves a floating box by whole cells only, so the small gaps are padding.
    if (isBeside) {
      // Right above the button. Where so many names need more columns than there are, above the box too.
      const place =
        layout.wide <= maxColumns
          ? ({ left: 0, bottom: 1, paddingLeft: Math.min(0.5, maxColumns - layout.wide), paddingBottom: 0.75 } as const)
          : ({ right: 0, anchor: 'above', paddingRight: 0.5, paddingBottom: 0.3 } as const)
      return (
        <Box>
          {button}
          {isOpen && (
            <Box position="absolute" {...place}>
              {menu}
            </Box>
          )}
        </Box>
      )
    }
    // With a pane open beside the chat there is no such room: it stands on the message box's top edge.
    return (
      <Box width={0}>
        <Box position="absolute" anchor="above" right={3} paddingRight={0.4} paddingBottom={0.3}>
          {button}
        </Box>
        {isOpen && (
          <Box position="absolute" anchor="above" right={3} bottom={2} paddingRight={0.4} paddingBottom={0.4}>
            {menu}
          </Box>
        )}
      </Box>
    )
  })
  on('ui.message', { element: 'theme' }, async ($, e, next) => {
    if (e.data === PRESS) {
      await update($, isMenuOpen, isOpen => !isOpen)
    }
    return next(e)
  })
  on('ui.message', { element: 'themes' }, async ($, e, next) => {
    if (isLookId(e.data)) {
      await Promise.all([closeMenu($), pick($, e.data)])
    } else if (e.data === CLOSE) {
      await closeMenu($)
    }
    return next(e)
  })

  // It closes on a pick, and as a menu does when you turn to something else: leave it, click the
  // background, or type.
  on('ui.pointer', async ($, e, next) => {
    await closeMenu($)
    return next(e)
  })
  let hadDraft: boolean | undefined
  on('ui.render', { component: 'PromptHint', surface: 'desktop' }, ($, e, next) => {
    if (hadDraft !== undefined && hadDraft !== e.props.isDraft) {
      closeMenuSoon($)
    }
    hadDraft = e.props.isDraft
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== 'desktop-background') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    const isDesktop = e.surface === 'desktop'
    const { look, values } = await sceneBy($, e.props.scene)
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
              alt="A big moon over a mountain lake in the rain, with lotus, a frog, and a wolf on the ridge"
              isInteractive
            />
          </Shader>
        )
      case 'snowfall':
        return (
          <Shader module="./snow.ts" values={values}>
            <Svg
              source={isDesktop ? SNOW_AT_REST : SNOW}
              alt="Snow falling at night behind a frosted window: northern lights over mountains, a cabin by a frozen pond, and a half-built snowman under a lantern"
              isInteractive
            />
          </Shader>
        )
      case 'autumn':
        return (
          <Shader module="./leaves.ts" values={values}>
            <Svg
              source={isDesktop ? MAPLE_AT_REST : MAPLE}
              alt="A maple shedding red and orange leaves in a wood at sunset, an owl on a limb and a lit pumpkin on the ground"
              isInteractive
            />
          </Shader>
        )
      case 'radioactive':
        return (
          <Shader module="./ooze.ts" values={values}>
            <Svg
              source={isDesktop ? VAULT_AT_REST : VAULT}
              alt="Glowing green sludge dripping from a rusty pipe into the black water of a concrete vault"
              isInteractive
            />
          </Shader>
        )
      case 'inferno':
        return (
          <Shader module="./lava.ts" values={values}>
            <Svg
              source={isDesktop ? CRATER_AT_REST : CRATER}
              alt="Lava falling over black rock into a cracked, glowing lake inside a volcano, a dragon asleep among the rocks"
              isInteractive
            />
          </Shader>
        )
      case 'sunflower':
        return (
          <Shader module="./sunflowers.ts" values={values}>
            <Svg
              source={isDesktop ? MEADOW_AT_REST : MEADOW}
              alt="A dark field of sunflowers under a thin moon, a bumblebee asleep on one, fireflies between them and a windmill on the golden horizon"
              isInteractive
            />
          </Shader>
        )
    }
  })
}
