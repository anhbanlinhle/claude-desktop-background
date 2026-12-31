import type { Engine } from 'claude-code/testing'
import { expect, test } from 'claude-code/testing'

import type { ThemeSetArgs } from 'claude-code'

import { LOOKS } from '../hooks/looks'
import { BACKDROP, CHANGED_MS, nameOf, pick, stage, START } from './stage'

/** What the app gets when it asks for a scene by name: plainly there, melting away, or rising out of its night. */
async function sceneBy($: Engine, name: string): Promise<string> {
  const ui = await $.ui.mount({ ...BACKDROP, props: { ...BACKDROP.props, scene: name } })
  const { module, values } = (await ui.find({ type: 'Shader' }))?.props as { module: string; values: { awake: number; rises: number } }
  await ui.unmount()
  return `${module} ${values.awake === 0 ? 'melts' : values.rises === 1 ? 'rises' : 'is there'}`
}

/** The scene behind the app, which asks for it by the name it was last given. */
const sceneOf = ($: Engine, painted: readonly ThemeSetArgs[]): Promise<string> => sceneBy($, nameOf(painted.at(-1)))

/** The panels' color, a good measure of how far the colors are. */
const panels = (theme: { colors?: { inputs: { dark?: Readonly<Record<string, string>> } } } | undefined) =>
  theme?.colors?.inputs.dark?.['gray-800']

test('the old scene melts away, the new one rises, and then is plainly there', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  expect(await sceneOf($, painted)).toBe('hooks/petals.ts is there')

  await pick($, 'moonlight')
  expect(await sceneOf($, painted)).toBe('hooks/petals.ts melts')
  await clock.advance(449)
  expect(await sceneOf($, painted)).toBe('hooks/petals.ts melts')
  await clock.advance(1)
  expect(await sceneOf($, painted)).toBe('hooks/rain.ts rises')
  await clock.advance(CHANGED_MS - 451)
  // From here on the app may load the scene again, and it shows at once.
  expect(await sceneOf($, painted)).toBe('hooks/rain.ts is there')
})

test('a scene keeps its name until the next one takes over', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  await pick($, 'moonlight')
  await clock.advance(CHANGED_MS)
  expect(painted.map(nameOf)).toEqual(['sakura', 'sakura', ...Array(5).fill('moonlight')])
})

test('the app never gets one scene under the name of another, however early or late it asks', async ($, on) => {
  const { clock } = stage(on)
  await $.session.start(START)
  await pick($, 'moonlight')
  for (let ms = 0; ms < CHANGED_MS; ms += 50) {
    expect(await sceneBy($, 'sakura')).toMatch(/petals/)
    expect(await sceneBy($, 'moonlight')).toMatch(/rain/)
    await clock.advance(50)
  }
  // The old scene has melted by the time the new one takes over, and does not come back.
  expect(await sceneBy($, 'sakura')).toBe('hooks/petals.ts melts')
})

test('by a name from an older version of the mod, the app gets the scene that is on', async ($, on) => {
  stage(on, { look: 'moonlight' })
  await $.session.start(START)
  expect(await sceneBy($, 'night')).toBe('hooks/rain.ts is there')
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
  expect(await sceneOf($, painted)).toBe('hooks/petals.ts is there')
  await clock.advance(CHANGED_MS)
  expect(await sceneOf($, painted)).toBe('hooks/petals.ts is there')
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
  expect(await sceneOf($, painted)).toBe('hooks/rain.ts melts')
  await clock.advance(CHANGED_MS)

  // Three steps there, six back.
  expect(painted.map(panels).slice(0, 5)).toEqual(['#2c1e2a', '#2b1e2d', '#2a1e30', '#291f34', '#2a1f32'])
  expect(painted).toHaveLength(10)
  expect(painted.at(-1)?.colors).toEqual(LOOKS.sakura.theme.colors)
  expect(await sceneOf($, painted)).toBe('hooks/petals.ts is there')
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
  expect(await sceneOf($, painted)).toBe('hooks/snow.ts is there')
})

test('picking the theme that is on changes nothing', async ($, on) => {
  const { painted, clock } = stage(on)
  await $.session.start(START)
  await pick($, 'sakura')
  expect(await sceneOf($, painted)).toBe('hooks/petals.ts is there')
  await clock.advance(CHANGED_MS)
  expect(painted).toHaveLength(1)
})
