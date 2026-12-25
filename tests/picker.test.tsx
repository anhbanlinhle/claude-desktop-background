import type { Engine } from 'claude-code/testing'
import { expect, test } from 'claude-code/testing'

import { LOOK_IDS, LOOKS } from '../hooks/looks'
import { fit } from '../hooks/menu'
import { BACKDROP, BESIDE, CHANGED_MS, FOOTER, HINT, onRow, pick, pressButton, stage, START } from './stage'

/** What the picker's button says, and which themes its menu names while that is open. */
async function picker($: Engine): Promise<{ button: string | undefined; rows: string[] }> {
  const footer = await $.ui.mount(FOOTER)
  const button = (await footer.find({ key: 'theme' }))?.text.trim()
  await footer.unmount()
  const beside = await $.ui.mount(BESIDE)
  const isOpen = (await beside.find({ type: 'Client' })) !== undefined
  const texts = isOpen ? (await beside.findAll({ type: 'Text', in: 'themes' })).map(text => text.text) : []
  await beside.unmount()
  return { button, rows: texts.filter(text => NAMES.includes(text)) }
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

test('the button opens a menu of every theme, with the one that is on marked', async ($, on) => {
  stage(on)
  await $.session.start(START)
  await pressButton($)
  expect((await picker($)).rows).toEqual(NAMES)

  const beside = await $.ui.mount(BESIDE)
  const texts = (await beside.findAll({ type: 'Text', in: 'themes' })).map(text => text.text)
  expect(texts).toEqual(LOOK_IDS.flatMap(id => [LOOKS[id].name, LOOKS[id].about, id === 'sakura' ? '✓' : ' ']))
  await beside.unmount()
})

test('the row under the pointer lights up, and with none there the theme that is on', async ($, on) => {
  stage(on)
  await $.session.start(START)
  await pressButton($)
  const beside = await $.ui.mount(BESIDE)
  const lit = async () => {
    const rows = (await beside.findAll({ type: 'Box', in: 'themes' })).filter(box => box.key !== undefined)
    return rows.filter(row => String(row.props.backgroundColor).startsWith('rgba')).map(row => row.key)
  }
  expect(await lit()).toEqual(['sakura'])
  // The app doesn't say where the pointer comes in, so that alone lights nothing else.
  await beside.pointer({ type: 'enter', x: 0, y: 8 })
  expect(await lit()).toEqual(['sakura'])
  for (const id of LOOK_IDS) {
    await beside.pointer({ type: 'move', ...onRow(id) })
    expect(await lit()).toEqual([id])
  }
  await beside.pointer({ type: 'leave', x: 0, y: 0 })
  expect(await lit()).toEqual(['sakura'])
  await beside.unmount()
})

test('the menu fits the lines the app gives it, however many themes there are', () => {
  for (let count = 1; count <= 24; count++) {
    for (let lines = 3; lines <= 14; lines++) {
      const { down, height } = fit(count, lines)
      // Its edges take a line, and a row lower than this cuts its letters.
      expect(Math.min(count, down) * height + 1 <= lines).toBe(true)
      expect(height >= 1.4).toBe(true)
    }
  }
  expect([4, 5, 9, 10].map(count => fit(count, 14).says)).toEqual(['under', 'under', 'beside', 'name'])
})

test('with few lines the menu puts the names in columns, and each can still be picked', async ($, on) => {
  const { saved } = stage(on)
  await $.session.start(START)
  const lines = 5
  const { down, height, says } = fit(LOOK_IDS.length, lines)
  expect(says).toBe('name')
  for (const [i, id] of LOOK_IDS.entries()) {
    await pressButton($)
    const beside = await $.ui.mount({ ...BESIDE, props: { ...BESIDE.props, floatRows: lines } })
    const columns = (await beside.findAll({ type: 'Box', in: 'themes' })).filter(box => box.key?.startsWith('from '))
    expect(columns).toHaveLength(Math.ceil(LOOK_IDS.length / down))
    const wide = Number(columns[0]?.props.width)
    const x = (Math.floor(i / down) + 0.5) * wide
    const y = ((i % down) + 0.5) * height
    const at = { x: Math.floor(x), y: Math.floor(y), fine: { x, y } }
    await beside.pointer({ type: 'down', button: 'left', ...at })
    await beside.pointer({ type: 'up', button: 'left', ...at })
    await beside.unmount()
    expect(saved).toEqual({ look: id })
  }
})

test('a pick shows its name at once, closes the menu and is saved', async ($, on) => {
  const { saved } = stage(on)
  await $.session.start(START)
  await pick($, 'moonlight')
  expect(await picker($)).toEqual({ button: 'Moonlight', rows: [] })
  expect(saved).toEqual({ look: 'moonlight' })
})

test('the menu closes when the person turns to something else', async ($, on) => {
  const { clock } = stage(on)
  await $.session.start(START)
  const isOpen = async () => {
    await clock.advance(1)
    return (await picker($)).rows.length > 0
  }
  const draw = async (props: object) => {
    const ui = await $.ui.mount({ ...HINT, props: { ...HINT.props, ...props } })
    await ui.unmount()
  }

  await pressButton($)
  expect(await isOpen()).toBe(true)
  await pressButton($)
  expect(await isOpen()).toBe(false)

  // A drawing of the same line closes nothing; the start of a message does, and so does its end.
  await draw({})
  await pressButton($)
  await draw({ isWorking: true })
  expect(await isOpen()).toBe(true)
  await draw({ isDraft: true })
  expect(await isOpen()).toBe(false)
  await pressButton($)
  await draw({ isDraft: true })
  expect(await isOpen()).toBe(true)
  await draw({})
  expect(await isOpen()).toBe(false)
})

test('the menu closes a moment after the pointer has left it', async ($, on) => {
  stage(on)
  await $.session.start(START)
  await pressButton($)
  const beside = await $.ui.mount(BESIDE)
  const isOpen = async () => (await beside.find({ type: 'Client' })) !== undefined
  // Never been there: it waits.
  await beside.advance(10_000)
  expect(await isOpen()).toBe(true)
  await beside.pointer({ type: 'move', ...onRow('moonlight') })
  await beside.pointer({ type: 'leave', x: 2, y: 4 })
  await beside.advance(1000)
  // Back in time.
  await beside.pointer({ type: 'enter', x: 2, y: 4 })
  await beside.advance(10_000)
  expect(await isOpen()).toBe(true)
  await beside.pointer({ type: 'leave', x: 2, y: 4 })
  await beside.advance(1600)
  expect(await isOpen()).toBe(false)
  await beside.unmount()
})

test('what others draw in the same places stays', async ($, on) => {
  stage(on)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  await $.session.start(START)
  const texts = async (target: typeof FOOTER | typeof BESIDE | typeof HINT) => {
    const ui = await $.ui.mount(target)
    const found = (await ui.findAll({ type: 'Text' })).map(text => text.text)
    await ui.unmount()
    return found
  }
  expect(await texts(FOOTER)).toEqual(['theirs', '\u00a0\u00a0\u00a0Sakura\u00a0\u00a0\u00a0'])
  expect(await texts(BESIDE)).toEqual(['theirs'])
  expect(await texts(HINT)).toEqual(['theirs'])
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
  const beside = await $.ui.mount({ ...BESIDE, surface: 'terminal' })
  expect(await beside.find({ type: 'Client' })).toBeUndefined()
  await beside.unmount()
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
