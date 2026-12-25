import type { Engine } from 'claude-code/testing'
import { expect, test } from 'claude-code/testing'

import { LOOK_IDS, LOOKS } from '../hooks/looks'
import { fit, narrowest } from '../hooks/menu'
import { BACKDROP, BESIDE, CHANGED_MS, HINT, onRow, pick, pressButton, SQUEEZED, stage, START, WORDS } from './stage'

/** What the picker's button says, and which themes its menu names while that is open. */
async function picker($: Engine): Promise<{ button: string | undefined; rows: string[] }> {
  const beside = await $.ui.mount(BESIDE)
  const button = (await beside.find({ type: 'Text', in: 'theme' }))?.text
  const isOpen = (await beside.find({ type: 'Client', key: 'themes' })) !== undefined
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

  // Beside the words of a wide window there is room to say a little about each, else only for the names.
  for (const [maxColumns, isWide] of [[45, true], [29, false]] as const) {
    const beside = await $.ui.mount({ ...BESIDE, props: { ...BESIDE.props, maxColumns } })
    const texts = (await beside.findAll({ type: 'Text', in: 'themes' })).map(text => text.text)
    expect(texts).toEqual(LOOK_IDS.flatMap(id => [LOOKS[id].name, ...(isWide ? [LOOKS[id].about] : []), id === 'sakura' ? '✓' : ' ']))
    await beside.unmount()
  }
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
  await beside.pointer({ type: 'enter', x: 0, y: 8, in: 'themes' })
  expect(await lit()).toEqual(['sakura'])
  for (const id of LOOK_IDS) {
    await beside.pointer({ type: 'move', ...onRow(id) })
    expect(await lit()).toEqual([id])
  }
  await beside.pointer({ type: 'leave', x: 0, y: 0, in: 'themes' })
  expect(await lit()).toEqual(['sakura'])
  await beside.unmount()
})

test('the menu fits the room the app gives it, however many themes there are', () => {
  const some = (count: number) => Array.from({ length: count }, (_, i) => WORDS[i % WORDS.length]!)
  for (let count = 1; count <= 24; count++) {
    for (let lines = 3; lines <= 14; lines++) {
      for (let columns = narrowest(WORDS); columns <= 60; columns++) {
        const rows = some(count)
        const { down, height, says, wide } = fit(rows, { lines, columns })
        // Its edges take a line, and a row lower than this cuts its letters.
        expect(Math.min(count, down) * height + 1 <= lines).toBe(true)
        expect(height >= 1.4).toBe(true)
        // Names in columns need more room than any window is sure to have. Everything else fits.
        expect(wide <= columns || (says === 'name' && down < count)).toBe(true)
      }
    }
  }
  const says = (count: number, columns: number) => fit(some(count), { lines: 14, columns }).says
  expect([4, 5, 6, 9, 10].map(count => says(count, 29))).toEqual(['under', 'under', 'name', 'name', 'name'])
  expect([4, 5, 6, 9, 10].map(count => says(count, 60))).toEqual(['under', 'under', 'beside', 'beside', 'name'])
})

test('with few lines the menu puts the names in columns, and each can still be picked', async ($, on) => {
  const { saved } = stage(on)
  await $.session.start(START)
  const room = { lines: 5, columns: 60 }
  const { down, height, says } = fit(WORDS, room)
  expect(says).toBe('name')
  for (const [i, id] of LOOK_IDS.entries()) {
    await pressButton($)
    const beside = await $.ui.mount({
      ...BESIDE,
      props: { ...BESIDE.props, floatRows: room.lines, maxColumns: room.columns },
    })
    const columns = (await beside.findAll({ type: 'Box', in: 'themes' })).filter(box => box.key?.startsWith('from '))
    expect(columns).toHaveLength(Math.ceil(LOOK_IDS.length / down))
    const wide = Number(columns[0]?.props.width)
    const x = (Math.floor(i / down) + 0.5) * wide
    const y = ((i % down) + 0.5) * height
    const at = { x: Math.floor(x), y: Math.floor(y), fine: { x, y }, in: 'themes' }
    await beside.pointer({ type: 'down', button: 'left', ...at })
    await beside.pointer({ type: 'up', button: 'left', ...at })
    await beside.unmount()
    expect(saved).toEqual({ look: id })
  }
})

test('a menu too wide for the room beside the message box opens above it', async ($, on) => {
  stage(on)
  await $.session.start(START)
  await pressButton($)
  for (const [maxColumns, isAbove] of [[75, false], [29, true]] as const) {
    const ui = await $.ui.mount({ ...BESIDE, props: { ...BESIDE.props, maxColumns, floatRows: 5 } })
    const floats = (await ui.findAll({ type: 'Box' })).filter(box => box.props.position === 'absolute')
    expect(floats.map(box => box.props.anchor === 'above')).toEqual([isAbove])
    await ui.unmount()
  }
})

test('the button is as high as the model\'s, and lights up under the pointer and while its menu is open', async ($, on) => {
  stage(on)
  await $.session.start(START)
  const beside = await $.ui.mount(BESIDE)
  /** The part of it that can be seen. */
  const face = async () => (await beside.findAll({ type: 'Box', in: 'theme' })).find(box => box.props.height !== undefined)
  const light = async () => String((await face())?.props.backgroundColor)
  // 24 of the app's pixels: a line is 16. With a padding of its own, the letters would lose room.
  expect((await face())?.props).toMatchObject({ height: 1.5, paddingY: 0 })

  const rest = await light()
  await beside.pointer({ type: 'enter', x: 0, y: 0, in: 'theme' })
  const lit = await light()
  await beside.pointer({ type: 'down', button: 'left', x: 2, y: 1, in: 'theme' })
  const open = await light()
  expect(new Set([rest, lit, open]).size).toBe(3)
  await beside.pointer({ type: 'leave', x: 0, y: 0, in: 'theme' })
  expect(await light()).toBe(open)
  await beside.pointer({ type: 'down', button: 'left', x: 2, y: 1, in: 'theme' })
  await beside.pointer({ type: 'leave', x: 0, y: 0, in: 'theme' })
  expect(await light()).toBe(rest)

  // Another mouse button is no press.
  await beside.pointer({ type: 'down', button: 'right', x: 2, y: 1, in: 'theme' })
  expect(await beside.find({ type: 'Client', key: 'themes' })).toBeUndefined()
  await beside.unmount()
})

test('with no room beside the message box the picker floats above it, and works there too', async ($, on) => {
  const { saved } = stage(on)
  await $.session.start(START)
  const squeezed = await $.ui.mount(SQUEEZED)
  const boxes = () => squeezed.findAll({ type: 'Box' })
  const floats = async () => (await boxes()).filter(box => box.props.anchor === 'above')
  // The cell itself has no width: a wider one would not fit, and the app leaves out what doesn't.
  expect((await boxes()).some(box => box.props.width === 0)).toBe(true)
  expect(await floats()).toHaveLength(1)
  await squeezed.pointer({ type: 'down', button: 'left', x: 2, y: 1, in: 'theme' })
  expect(await floats()).toHaveLength(2)
  const { height } = fit(WORDS, { lines: 12, columns: 68 })
  const y = 1.5 * height
  await squeezed.pointer({ type: 'up', button: 'left', x: 2, y: Math.floor(y), fine: { x: 2.5, y }, in: 'themes' })
  expect(saved).toEqual({ look: 'moonlight' })
  expect(await floats()).toHaveLength(1)
  await squeezed.unmount()
})

test('a pick never moves the button from one place to the other', async ($, on) => {
  stage(on)
  await $.session.start(START)
  const isBeside = async (maxColumns: number) => {
    const ui = await $.ui.mount({ ...BESIDE, props: { ...BESIDE.props, maxColumns } })
    const boxes = await ui.findAll({ type: 'Box' })
    await ui.unmount()
    return boxes.every(box => box.props.anchor === undefined)
  }
  for (const id of LOOK_IDS) {
    await pick($, id)
    expect([await isBeside(narrowest(WORDS)), await isBeside(narrowest(WORDS) - 1)]).toEqual([true, false])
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
  const isOpen = async () => (await beside.find({ type: 'Client', key: 'themes' })) !== undefined
  // Never been there: it waits.
  await beside.advance(10_000)
  expect(await isOpen()).toBe(true)
  await beside.pointer({ type: 'move', ...onRow('moonlight') })
  await beside.pointer({ type: 'leave', x: 2, y: 4, in: 'themes' })
  await beside.advance(1000)
  // Back in time.
  await beside.pointer({ type: 'enter', x: 2, y: 4, in: 'themes' })
  await beside.advance(10_000)
  expect(await isOpen()).toBe(true)
  await beside.pointer({ type: 'leave', x: 2, y: 4, in: 'themes' })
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
  for (const target of [{ ...BESIDE, plugin: 'lagoon' }, HINT]) {
    const ui = await $.ui.mount(target)
    expect((await ui.findAll({ type: 'Text' })).map(text => text.text)).toEqual(['theirs'])
    await ui.unmount()
  }
})

test('a terminal gets no picker, since it draws no theme', async ($, on) => {
  stage(on)
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  await $.session.start(START)
  await pressButton($)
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
