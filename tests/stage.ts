import type { On, ThemeSetArgs } from 'claude-code'
import { mock } from 'claude-code/testing'
import type { MockClock } from 'claude-code/testing'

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

/** Where the picker's button is: the row under the message box. */
export const FOOTER = {
  plugin: 'sakura',
  surface: 'desktop',
  component: 'SessionMode',
  requestId: 'session-mode',
  props: { modes: [] },
} as const

/** Where its list opens: above the message box. */
export const BAND = {
  plugin: 'sakura',
  surface: 'desktop',
  component: 'AbovePrompt',
  requestId: 'above-prompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isFocused: false,
    isWorking: false,
    maxRows: 20,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

export const HINT = {
  plugin: 'sakura',
  surface: 'desktop',
  component: 'PromptHint',
  requestId: 'prompt-hint',
  props: { isDraft: false, isWorking: false, hint: '' },
} as const

export const BACKDROP = {
  plugin: 'sakura',
  surface: 'desktop',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'night', plugin: 'sakura', glass: { blur: 0, tint: '#170f16', opacity: 0 }, overrideColorScheme: 'dark' },
} as const
