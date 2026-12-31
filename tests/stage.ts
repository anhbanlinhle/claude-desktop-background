import type { On, ThemeSetArgs } from 'claude-code'
import { mock } from 'claude-code/testing'
import type { Engine, MockClock } from 'claude-code/testing'

import { LOOK_IDS, LOOKS } from '../hooks/looks'
import { fit } from '../hooks/menu'

/** What a test sees, and moves, of the world beneath the mod. */
export type Stage = {
  /** All the mod had painted, oldest first: the themes, and the steps on the way from one to another. */
  painted: ThemeSetArgs[]
  /** What is saved for all sessions. A test writes here to be another session. */
  saved: Record<string, unknown>
  /** How long a read of what is saved takes. */
  readMs: number
  clock: MockClock
}

/** Stands in for the engine and the app: takes themes, keeps the store, holds the time. */
export function stage(on: On, saved: Record<string, unknown> = {}): Stage {
  const world: Stage = { painted: [], saved, readMs: 0, clock: mock.clock(on) }
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('store.get', async (_, e) => {
    const value = saved[e.key]
    if (world.readMs > 0) {
      await world.clock.sleep(world.readMs)
    }
    return { value }
  })
  on('store.set', (_, e) => {
    saved[e.key] = e.value
    return { value: undefined }
  })
  on('theme.set', (_, e) => {
    world.painted.push(e)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  return world
}

export const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

/** Longer than a change of theme takes. */
export const CHANGED_MS = 5000

/** Where the picker is: right of the message box, with the room a window of 1512 pixels leaves there. */
export const BESIDE = {
  plugin: 'desktop-background',
  surface: 'desktop',
  component: 'BesidePrompt',
  requestId: 'site:beside-prompt',
  props: { maxColumns: 29, floatRows: 14, floatColumns: 160, isWorking: false, view: {} },
} as const

/** The same with a pane open beside the chat: no room there, so the picker floats above the message box. */
export const SQUEEZED = { ...BESIDE, props: { ...BESIDE.props, maxColumns: 1, floatColumns: 76 } } as const

export const HINT = {
  plugin: 'desktop-background',
  surface: 'desktop',
  component: 'PromptHint',
  requestId: 'prompt-hint',
  props: { isDraft: false, isWorking: false, hint: '' },
} as const

export const BACKDROP = {
  plugin: 'desktop-background',
  surface: 'desktop',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'sakura', plugin: 'desktop-background', glass: { blur: 0, tint: '#170f16', opacity: 0 }, overrideColorScheme: 'dark' },
} as const

/** The name a theme gives its scene, by which the app asks for it. */
export function nameOf(theme: ThemeSetArgs | undefined): string {
  const backdrop = theme?.backdrop
  return (typeof backdrop === 'object' ? backdrop.scene : undefined) ?? 'none'
}

/** What the menu says of each theme. */
export const WORDS = LOOK_IDS.map(id => ({ name: LOOKS[id].name, about: LOOKS[id].about }))

/** A press on the picker's button: it opens the menu of themes, or closes it. */
export async function pressButton($: Engine): Promise<void> {
  const beside = await $.ui.mount(BESIDE)
  await beside.pointer({ type: 'down', button: 'left', x: 2, y: 1, in: 'theme' })
  await beside.pointer({ type: 'up', button: 'left', x: 2, y: 1, in: 'theme' })
  await beside.unmount()
}

/** The middle of the row of a theme in the menu. */
export const onRow = (id: string) => {
  const { height } = fit(WORDS, { lines: BESIDE.props.floatRows, columns: BESIDE.props.maxColumns })
  const y = (LOOK_IDS.findIndex(known => known === id) + 0.5) * height
  return { x: 2, y: Math.floor(y), fine: { x: 2.5, y }, in: 'themes' }
}

/** Picks a theme the way a person does: the button, then a click on its row. */
export async function pick($: Engine, id: string): Promise<void> {
  await pressButton($)
  const beside = await $.ui.mount(BESIDE)
  await beside.pointer({ type: 'down', button: 'left', ...onRow(id) })
  await beside.pointer({ type: 'up', button: 'left', ...onRow(id) })
  await beside.unmount()
}
