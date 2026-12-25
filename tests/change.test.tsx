import type { Engine } from 'claude-code/testing'
import { expect, test } from 'claude-code/testing'

import { LOOKS } from '../hooks/looks'
import { BACKDROP, BAND, CHANGED_MS, FOOTER, stage, START } from './stage'

/** Picks a theme the way a person does: the button, then a row of the list. */
async function pick($: Engine, id: string): Promise<void> {
  const footer = await $.ui.mount(FOOTER)
  await footer.press({ key: 'theme' })
  await footer.unmount()
  const band = await $.ui.mount(BAND)
  await band.press({ key: id })
  await band.unmount()
}

/** The scene behind the app: plainly there, melting away, or rising out of its night. */
async function sceneOf($: Engine): Promise<string> {
  const ui = await $.ui.mount(BACKDROP)
  const { module, values } = (await ui.find({ type: 'Shader' }))?.props as { module: string; values: { awake: number; rises: number } }
  await ui.unmount()
  return `${module} ${values.awake === 0 ? 'melts' : values.rises === 1 ? 'rises' : 'is there'}`
}

/** The panels' color, a good measure of how far the colors are. */
const panels = (theme: { colors?: { inputs: { dark?: Readonly<Record<string, string>> } } } | undefined) =>
  theme?.colors?.inputs.dark?.['gray-800']

test('the old scene melts away, the new one rises, and then is plainly there', async ($, on) => {
  const { clock } = stage(on)
  await $.session.start(START)
  expect(await sceneOf($)).toBe('hooks/petals.ts is there')

  await pick($, 'moonlight')
  expect(await sceneOf($)).toBe('hooks/petals.ts melts')
  await clock.advance(449)
  expect(await sceneOf($)).toBe('hooks/petals.ts melts')
  await clock.advance(1)
  expect(await sceneOf($)).toBe('hooks/rain.ts rises')
  await clock.advance(CHANGED_MS - 451)
  // From here on the app may load the scene again, and it shows at once.
  expect(await sceneOf($)).toBe('hooks/rain.ts is there')
})

test('the colors cross over in even steps, to the new theme exactly', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  await pick($, 'moonlight')
  await clock.advance(CHANGED_MS)

  expect(painted.map(panels)).toEqual(['#2c1e2a', '#2b1e2d', '#2a1e30', '#291f34', '#281f37', '#271f3a', '#261f3d'])
  const { theme, style } = LOOKS.moonlight
  expect(painted.at(-1)).toEqual({ ...theme, style })
})

test('a change of mind before the scenes swap brings the old one back, and its colors', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  await pick($, 'moonlight')
  await clock.advance(300)
  await pick($, 'sakura')
  expect(await sceneOf($)).toBe('hooks/petals.ts is there')
  await clock.advance(CHANGED_MS)
  expect(await sceneOf($)).toBe('hooks/petals.ts is there')
  // The start, one step away, and the way back.
  expect(painted).toHaveLength(8)
  expect(painted.at(-1)?.colors).toEqual(LOOKS.sakura.theme.colors)
})

test('a change of mind halfway goes on from the colors that show', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  await pick($, 'moonlight')
  await clock.advance(1000)
  await pick($, 'sakura')
  expect(await sceneOf($)).toBe('hooks/rain.ts melts')
  await clock.advance(CHANGED_MS)

  // Three steps there, six back.
  expect(painted.map(panels).slice(0, 5)).toEqual(['#2c1e2a', '#2b1e2d', '#2a1e30', '#291f34', '#2a1f32'])
  expect(painted).toHaveLength(10)
  expect(painted.at(-1)?.colors).toEqual(LOOKS.sakura.theme.colors)
  expect(await sceneOf($)).toBe('hooks/petals.ts is there')
})

test('of several quick picks only the last one is carried out', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  for (const id of ['moonlight', 'snowfall', 'sakura', 'moonlight', 'snowfall']) {
    await pick($, id)
    await clock.advance(200)
  }
  await clock.advance(CHANGED_MS)
  // The start, one step for each pick, and the rest of the last one's.
  expect(painted).toHaveLength(11)
  expect(painted.at(-1)?.colors).toEqual(LOOKS.snowfall.theme.colors)
  expect(await sceneOf($)).toBe('hooks/snow.ts is there')
})

test('picking the theme that is on changes nothing', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  await pick($, 'sakura')
  expect(await sceneOf($)).toBe('hooks/petals.ts is there')
  await clock.advance(CHANGED_MS)
  expect(painted).toHaveLength(1)
})
