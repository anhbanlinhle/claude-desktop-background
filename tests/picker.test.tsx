import type { Engine } from 'claude-code/testing'
import { expect, test } from 'claude-code/testing'

import { LOOK_IDS, LOOKS } from '../hooks/looks'
import { BACKDROP, BAND, CHANGED_MS, FOOTER, HINT, stage, START } from './stage'

/** What the picker's button says, and what the rows of its list are called while that is open. */
async function picker($: Engine): Promise<{ button: string | undefined; rows: unknown[] }> {
  const footer = await $.ui.mount(FOOTER)
  const button = (await footer.find({ key: 'theme' }))?.text
  await footer.unmount()
  const band = await $.ui.mount(BAND)
  const rows = (await band.findAll({ type: 'Button' })).map(row => row.props.label)
  await band.unmount()
  return { button, rows }
}

async function pressButton($: Engine): Promise<void> {
  const footer = await $.ui.mount(FOOTER)
  await footer.press({ key: 'theme' })
  await footer.unmount()
}

async function pick($: Engine, id: string): Promise<void> {
  await pressButton($)
  const band = await $.ui.mount(BAND)
  await band.press({ key: id })
  await band.unmount()
}

const NAMES = LOOK_IDS.map(id => LOOKS[id].name)

test('the first start is Sakura', async ($, on) => {
  const { painted, saved } = stage(on)
  await $.session.start(START)
  expect(painted.map(theme => theme.colors)).toEqual([LOOKS.sakura.theme.colors])
  expect(await picker($)).toEqual({ button: 'Sakura', rows: [] })
  // Nothing is saved until a person picks.
  expect(saved).toEqual({})
})

test('a session starts in the theme picked last, with no change to watch', async ($, on) => {
  const { painted, clock } = stage(on, { look: 'moonlight' })
  await $.session.start(START)
  await clock.advance(CHANGED_MS)
  expect(painted.map(theme => theme.colors)).toEqual([LOOKS.moonlight.theme.colors])
  expect((await picker($)).button).toBe('Moonlight')
})

test('a saved name that means nothing here gives Sakura', async ($, on) => {
  const { painted } = stage(on, { look: 'lagoon' })
  await $.session.start(START)
  expect(painted.map(theme => theme.colors)).toEqual([LOOKS.sakura.theme.colors])
})

test('the button opens a list of every theme, with the one that is on marked', async ($, on) => {
  stage(on)
  await $.session.start(START)
  await pressButton($)

  const band = await $.ui.mount(BAND)
  const rows = await band.findAll({ type: 'Button' })
  expect(rows.map(row => row.key)).toEqual([...LOOK_IDS])
  expect(rows.map(row => row.text.includes('✓'))).toEqual(LOOK_IDS.map(id => id === 'sakura'))
  for (const [i, id] of LOOK_IDS.entries()) {
    expect(rows[i]?.text).toContain(LOOKS[id].name)
    expect(rows[i]?.text).toContain(LOOKS[id].about)
  }
  await band.unmount()
  // A screen reader hears the name, and which one is on.
  expect((await picker($)).rows).toEqual(['Sakura, on', ...NAMES.slice(1)])
})

test('a pick shows its name at once, closes the list and is saved', async ($, on) => {
  const { saved } = stage(on)
  await $.session.start(START)
  await pick($, 'moonlight')
  expect(await picker($)).toEqual({ button: 'Moonlight', rows: [] })
  expect(saved).toEqual({ look: 'moonlight' })
})

test('the list closes when the person turns to something else', async ($, on) => {
  const { clock } = stage(on)
  await $.session.start(START)
  const isOpen = async () => {
    await clock.advance(1)
    return (await picker($)).rows.length > 0
  }
  const draw = async (target: typeof BAND | typeof HINT, props: object) => {
    const ui = await $.ui.mount({ ...target, props: { ...target.props, ...props } } as typeof BAND)
    await ui.unmount()
  }

  await pressButton($)
  expect(await isOpen()).toBe(true)
  await pressButton($)
  expect(await isOpen()).toBe(false)

  // The keyboard goes to the list, then away from it.
  await pressButton($)
  await draw(BAND, { isFocused: true })
  await draw(BAND, { isFocused: true })
  await draw(BAND, {})
  expect(await isOpen()).toBe(false)

  // A drawing of the same line closes nothing; the start of a message does, and so does its end.
  await draw(HINT, {})
  await pressButton($)
  await draw(HINT, { isWorking: true })
  expect(await isOpen()).toBe(true)
  await draw(HINT, { isDraft: true })
  expect(await isOpen()).toBe(false)
  await pressButton($)
  await draw(HINT, { isDraft: true })
  expect(await isOpen()).toBe(true)
  await draw(HINT, {})
  expect(await isOpen()).toBe(false)
})

test('what others draw in the same places stays', async ($, on) => {
  stage(on)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  await $.session.start(START)
  const texts = async (target: typeof FOOTER | typeof BAND | typeof HINT, props = {}) => {
    const ui = await $.ui.mount({ ...target, props: { ...target.props, ...props } } as typeof BAND)
    const found = (await ui.findAll({ type: 'Text' })).map(text => text.text)
    await ui.unmount()
    return found
  }
  expect(await texts(FOOTER)).toEqual(['theirs', 'Sakura'])
  expect(await texts(BAND)).toEqual(['theirs'])
  expect(await texts(HINT)).toEqual(['theirs'])
  // A question above the message box goes before the list.
  await pressButton($)
  expect(await texts(BAND, { hasSurvey: true })).toEqual(['theirs'])
  expect(await texts(BAND)).toContain('Moonlight')
})

test('a terminal gets no picker, since it draws no theme', async ($, on) => {
  stage(on)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  await $.session.start(START)
  await pressButton($)
  const footer = await $.ui.mount({ ...FOOTER, surface: 'terminal' })
  expect(await footer.find({ type: 'Button' })).toBeUndefined()
  await footer.unmount()
  const band = await $.ui.mount({ ...BAND, surface: 'terminal' })
  expect(await band.find({ type: 'Button' })).toBeUndefined()
  await band.unmount()
})

test('a session follows a pick made in another one, once', async ($, on) => {
  const { painted, saved, clock } = stage(on)
  await $.session.start(START)
  saved.look = 'moonlight'
  await clock.advance(3000)
  expect((await picker($)).button).toBe('Moonlight')
  await clock.advance(20_000)
  // The first theme, and the six steps to the other.
  expect(painted).toHaveLength(7)
  expect(painted.at(-1)?.colors).toEqual(LOOKS.moonlight.theme.colors)
})

test('a pick made here is not undone by an older one still being read', async ($, on) => {
  const world = stage(on, { look: 'sakura' })
  await $.session.start(START)
  world.readMs = 500
  await world.clock.advance(3000)
  await pick($, 'moonlight')
  await world.clock.advance(20_000)
  expect((await picker($)).button).toBe('Moonlight')
  expect(world.painted).toHaveLength(7)
})

test('a pick that cannot be saved still counts here, and says so', async ($, on) => {
  const told: string[] = []
  on('ui.log', () => ({ value: undefined }))
  on('ui.toast', (_, e) => {
    told.push(e.text)
    return { value: undefined }
  })
  // Frozen: every write to it fails, as one to a locked store does.
  const { painted, clock } = stage(on, Object.freeze({ look: 'sakura' }))
  await $.session.start(START)
  await pick($, 'moonlight')
  await clock.advance(20_000)
  expect(painted).toHaveLength(7)
  expect((await picker($)).button).toBe('Moonlight')
  expect(told).toEqual(['Moonlight is on here, but could not be saved for your other sessions.'])
})

test('/switch-theme goes to the next theme, or to the one it is given', async ($, on) => {
  const { painted, saved, clock } = stage(on)
  await $.session.start(START)
  const run = async (args: string) => {
    const { text, isTextDisplayOnly } = await $.command.run({
      command: 'switch-theme',
      args,
      origin: { kind: 'composer' },
      presentation: { isFullscreen: false, columns: 80 },
    })
    // For the person alone: a change of theme is nothing to tell the model.
    expect(isTextDisplayOnly).toBe(true)
    return text
  }

  // Once around, back to the first.
  for (const name of [...NAMES.slice(1), ...NAMES.slice(0, 1)]) {
    expect(await run('')).toBe(`${name} is on.`)
  }
  expect(await run(' MoonLight ')).toBe('Moonlight is on.')
  expect(saved).toEqual({ look: 'moonlight' })
  await clock.advance(CHANGED_MS)
  expect(painted.at(-1)?.colors).toEqual(LOOKS.moonlight.theme.colors)

  expect(await run('lagoon')).toBe(`There is no theme called lagoon. Pick one of these: ${NAMES.join(', ')}.`)
  expect(await picker($)).toEqual({ button: 'Moonlight', rows: [] })
})

test("another mod's backdrop is left alone", async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  const ui = await $.ui.mount({ ...BACKDROP, props: { ...BACKDROP.props, plugin: 'lagoon' } })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('theirs')
  expect(await ui.find({ type: 'Shader' })).toBeUndefined()
  await ui.unmount()
})
