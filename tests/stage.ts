import type { On, ThemeSetArgs } from 'claude-code'
import { mock } from 'claude-code/testing'
import type { MockClock } from 'claude-code/testing'

/** What a test sees, and moves, of the world beneath the mod. */
export type Stage = {
  /** Every theme the mod put on, oldest first. */
  worn: ThemeSetArgs[]
  /** What is saved for all sessions. A test writes here to be another session. */
  saved: Record<string, unknown>
  /** How long a read of what is saved takes. */
  readMs: number
  clock: MockClock
}

/** Stands in for the engine and the app: takes themes, keeps the store, holds the time. */
export function stage(on: On, saved: Record<string, unknown> = {}): Stage {
  const world: Stage = { worn: [], saved, readMs: 0, clock: mock.clock(on) }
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
    world.worn.push(e)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  return world
}

export const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

export const MENU = {
  plugin: 'sakura',
  surface: 'desktop',
  component: 'SessionMode',
  requestId: 'session-mode',
  props: { modes: [] },
} as const
