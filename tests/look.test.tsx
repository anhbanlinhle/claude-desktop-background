import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { checkColors } from '../hooks/make-colors.js'
import { NIGHT } from '../hooks/night'

const BACKDROP = {
  plugin: 'sakura',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: {
    scene: 'petals',
    plugin: 'sakura',
    glass: { blur: 0, tint: '#170f16', opacity: 0 },
    overrideColorScheme: 'dark',
  },
} as const

test('the session starts in the dark sakura look', async ($, on) => {
  const sets: ThemeSetArgs[] = []
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    sets.push(e)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(sets.length).toBe(1)
  const look = sets[0]
  expect(look?.overrideColorScheme).toBe('dark')
  expect(Object.keys(look?.colors?.inputs ?? {})).toEqual(['dark'])
  expect(look?.backdrop?.scene).toBe('petals')
  expect(look?.style?.UserMessage).toBeDefined()
  // Nothing frosted between the scene and the conversation.
  expect(look?.backdrop?.glass).toEqual({ blur: 0, tint: '#170f16', opacity: 0 })
  // Nothing misnamed, and nothing that would make Desktop refuse the palette.
  const refused = checkColors(look?.colors).filter(line => /won't paint|paints nothing|nothing paints/.test(line))
  expect(refused).toEqual([])
})

test('a build that takes no style still gets the colors and the petals', async ($, on) => {
  const sets: ThemeSetArgs[] = []
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('ui.log', () => ({ value: undefined }))
  on('theme.set', (_, e) => {
    if (e.style !== undefined) {
      throw Error('unknown attribute style')
    }
    sets.push(e)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  expect(sets.length).toBe(1)
  expect(sets[0]?.backdrop?.scene).toBe('petals')
})

test('the petals play over the still scene in both apps', async $ => {
  for (const surface of ['desktop', 'mobile'] as const) {
    const ui = await $.ui.mount({ ...BACKDROP, surface })
    expect(await ui.find({ type: 'Shader' })).toBeDefined()
    expect(await ui.find({ type: 'Svg' })).toBeDefined()
    await ui.unmount()
  }
})

test("another mod's backdrop is left alone", async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>theirs</Text>
  })
  const ui = await $.ui.mount({ ...BACKDROP, surface: 'desktop', props: { ...BACKDROP.props, plugin: 'lagoon' } })
  expect((await ui.find({ type: 'Text' }))?.text).toBe('theirs')
  expect(await ui.find({ type: 'Shader' })).toBeUndefined()
  await ui.unmount()
})

test('the still scene is small enough to always be drawn', () => {
  // Desktop rewrites a scene that shows still and drops one that grows too long. Under
  // about 55,000 characters it is safe whatever the scene is made of.
  expect(NIGHT.length < 55000).toBe(true)
  // Nothing slow to draw: it may have to stand in for the live one at any moment.
  expect(/<filter|<mask/.test(NIGHT)).toBe(false)
})

test('the still scene is whole without its motion', () => {
  const held = NIGHT.replace(/<style>[^]*?<\/style>/, '')
  const petals = held.match(/<g class="f"[^>]*>/g) ?? []
  expect(petals.length >= 20).toBe(true)
  // Each petal rests in plain sight, and is already falling when the motion starts.
  expect(petals.every(tag => tag.includes(' opacity=".85"') && tag.includes('animation-delay:-'))).toBe(true)
  expect(held.includes(' opacity="0"')).toBe(false)
  expect(held.includes('class="tree"')).toBe(true)
})
