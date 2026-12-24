import { expect, test } from 'claude-code/testing'

import { MENU, stage, START } from './stage'

test('the first start is Sakura', async ($, on) => {
  const { worn, saved } = stage(on)
  await $.session.start(START)

  expect(worn.map(theme => theme.backdrop)).toMatchObject([{ scene: 'petals' }])
  // Nothing is saved until a person picks.
  expect(saved).toEqual({})
})

test('a session starts in the theme picked last', async ($, on) => {
  const { worn } = stage(on, { look: 'moonlight' })
  await $.session.start(START)

  expect(worn.map(theme => theme.backdrop)).toMatchObject([{ scene: 'rain' }])
  const ui = await $.ui.mount(MENU)
  expect((await ui.find({ key: 'moonlight' }))?.text).toBe('✓ Moonlight')
  await ui.unmount()
})

test('a saved name that means nothing here gives Sakura', async ($, on) => {
  const { worn } = stage(on, { look: 'lagoon' })
  await $.session.start(START)
  expect(worn.map(theme => theme.backdrop)).toMatchObject([{ scene: 'petals' }])
})

test('the menu shows both names and marks the one that is on, both ways', async ($, on) => {
  const { worn, saved } = stage(on)
  await $.session.start(START)
  const ui = await $.ui.mount(MENU)
  const names = async () => (await ui.findAll({ type: 'Button' })).map(button => button.text)
  expect(await names()).toEqual(['✓ Sakura', 'Moonlight'])

  await ui.press({ key: 'moonlight' })
  expect(await names()).toEqual(['Sakura', '✓ Moonlight'])
  expect(worn.at(-1)?.backdrop).toMatchObject({ scene: 'rain' })
  expect(saved).toEqual({ look: 'moonlight' })

  await ui.press({ key: 'sakura' })
  expect(await names()).toEqual(['✓ Sakura', 'Moonlight'])
  expect(worn.at(-1)?.backdrop).toMatchObject({ scene: 'petals' })
  expect(saved).toEqual({ look: 'sakura' })
  await ui.unmount()
})

test('a narrow window gets one button, which goes back and forth', async ($, on) => {
  const { worn, saved } = stage(on)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...MENU, viewport: { columns: 60, rows: 50 } })
  const names = async () => (await ui.findAll({ type: 'Button' })).map(button => button.text)
  expect(await names()).toEqual(['⇄ Sakura'])

  await ui.press({ key: 'other' })
  expect(await names()).toEqual(['⇄ Moonlight'])
  expect(worn.at(-1)?.backdrop).toMatchObject({ scene: 'rain' })
  await ui.press({ key: 'other' })
  expect(await names()).toEqual(['⇄ Sakura'])
  expect(saved).toEqual({ look: 'sakura' })
  await ui.unmount()

  const wide = await $.ui.mount({ ...MENU, viewport: { columns: 97, rows: 50 } })
  expect(await wide.findAll({ type: 'Button' })).toHaveLength(2)
  await wide.unmount()
})

test('what another mod draws beside the menu stays', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  const ui = await $.ui.mount(MENU)
  expect((await ui.find({ type: 'Text', text: 'theirs' }))?.text).toBe('theirs')
  expect(await ui.findAll({ type: 'Button' })).toHaveLength(2)
  await ui.unmount()
})

test('a terminal gets no menu, since it draws no theme', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  const ui = await $.ui.mount({ ...MENU, surface: 'terminal' })
  expect(await ui.find({ type: 'Button' })).toBeUndefined()
  await ui.unmount()
})

test('a session follows a pick made in another one, once', async ($, on) => {
  const { worn, saved, clock } = stage(on)
  await $.session.start(START)
  const ui = await $.ui.mount(MENU)

  saved.look = 'moonlight'
  await clock.advance(10_000)
  expect(worn.map(theme => theme.backdrop)).toMatchObject([{ scene: 'petals' }, { scene: 'rain' }])
  expect((await ui.find({ key: 'moonlight' }))?.text).toBe('✓ Moonlight')
  await ui.unmount()
})

test('a pick made here is not undone by an older one still being read', async ($, on) => {
  const world = stage(on, { look: 'sakura' })
  await $.session.start(START)
  const ui = await $.ui.mount(MENU)

  world.readMs = 500
  await world.clock.advance(3000)
  await ui.press({ key: 'moonlight' })
  await world.clock.advance(500)
  expect(world.worn.map(theme => theme.backdrop)).toMatchObject([{ scene: 'petals' }, { scene: 'rain' }])
  expect((await ui.find({ key: 'moonlight' }))?.text).toBe('✓ Moonlight')
  await ui.unmount()
})

test('a pick that cannot be saved still counts here, and says so', async ($, on) => {
  const told: string[] = []
  on('ui.log', () => ({ value: undefined }))
  on('ui.toast', (_, e) => {
    told.push(e.text)
    return { value: undefined }
  })
  // Frozen: every write to it fails, as one to a locked store does.
  const { worn, clock } = stage(on, Object.freeze({ look: 'sakura' }))
  await $.session.start(START)
  const ui = await $.ui.mount(MENU)

  await ui.press({ key: 'moonlight' })
  await clock.advance(10_000)
  expect(worn.map(theme => theme.backdrop)).toMatchObject([{ scene: 'petals' }, { scene: 'rain' }])
  expect(told).toEqual(['Moonlight is on here, but could not be saved for your other sessions.'])
  await ui.unmount()
})

test('/switch-theme goes to the other theme, or to the one it is given', async ($, on) => {
  const { worn, saved } = stage(on)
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

  expect(await run('')).toBe('Moonlight is on.')
  expect(worn.at(-1)?.backdrop).toMatchObject({ scene: 'rain' })
  expect(await run('')).toBe('Sakura is on.')
  expect(await run(' Sakura ')).toBe('Sakura is on.')
  expect(await run('moonlight')).toBe('Moonlight is on.')
  expect(saved).toEqual({ look: 'moonlight' })
})
