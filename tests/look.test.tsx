import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { LOOK_IDS, LOOKS } from '../hooks/looks'
import { checkColors } from '../hooks/make-colors.js'
import { NIGHT } from '../hooks/night'
import { RAIN } from '../hooks/rain-still'
import { stage, START } from './stage'

const SCENES = [
  { id: 'sakura', scene: 'petals', file: 'hooks/petals.ts', still: NIGHT },
  { id: 'moonlight', scene: 'rain', file: 'hooks/rain.ts', still: RAIN },
] as const

/** The words by which Desktop tells a scene that moves. */
const MOTION = /animation|transition|@keyframes|<animate|<set/i

/** Every tag of a picture without its inline style, where the motion's timing is. */
const shapes = (svg: string) => svg.replace(/<style>[^]*?<\/style>/, '').replace(/ style="[^"]*"/g, '').match(/<[^>]*>/g)

const BACKDROP = {
  plugin: 'sakura',
  component: 'Backdrop',
  requestId: 'backdrop',
  props: { scene: 'petals', plugin: 'sakura', glass: { blur: 0, tint: '#170f16', opacity: 0 }, overrideColorScheme: 'dark' },
} as const

for (const { id, scene, file, still } of SCENES) {
  test(`${id}: the session starts dark, over its own scene, with nothing frosted between`, async ($, on) => {
    const { worn } = stage(on, { look: id })
    await $.session.start(START)

    expect(worn).toHaveLength(1)
    const look = worn[0]
    expect(look?.overrideColorScheme).toBe('dark')
    expect(Object.keys(look?.colors?.inputs ?? {})).toEqual(['dark'])
    expect(look?.backdrop).toMatchObject({ scene, glass: { blur: 0, opacity: 0 } })
    expect(look?.style?.UserMessage).toBeDefined()
  })

  test(`${id}: a build that takes no style still gets the colors and the scene`, async ($, on) => {
    const sets: ThemeSetArgs[] = []
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('ui.log', () => ({ value: undefined }))
    on('store.get', () => ({ value: id }))
    on('theme.set', (_, e) => {
      if (e.style !== undefined) {
        throw Error('unknown attribute style')
      }
      sets.push(e)
      return { value: { isDrawn: true, requestId: 'backdrop' } }
    })

    await $.session.start(START)

    expect(sets).toHaveLength(1)
    expect(sets[0]?.backdrop).toMatchObject({ scene })
    expect(sets[0]?.colors).toBeDefined()
  })

  test(`${id}: its live scene plays over its own still one in both apps`, async $ => {
    const stillOn = async (surface: 'desktop' | 'mobile') => {
      const ui = await $.ui.mount({ ...BACKDROP, surface, props: { ...BACKDROP.props, scene } })
      expect((await ui.find({ type: 'Shader' }))?.props.module).toBe(file)
      const source = String((await ui.find({ type: 'Svg' }))?.props.source)
      await ui.unmount()
      return source
    }

    // Phones play no live scene, so there the still one moves.
    expect(await stillOn('mobile')).toBe(still)
    expect(MOTION.test(still)).toBe(true)

    // Desktop would redraw a moving one under the live scene for as long as that plays.
    const atRest = await stillOn('desktop')
    expect(MOTION.test(atRest)).toBe(false)
    // Only the motion is gone: every shape is still there, and so is what fits it to the window.
    expect(shapes(atRest)).toEqual(shapes(still))
    expect(atRest.split('@media').length).toBe(still.split('@media').length)
  })

  test(`${id}: the still scene is small and light enough to always be drawn`, () => {
    // Desktop rewrites a scene that shows still and drops one that grows too long. Under
    // about 55,000 characters it is safe whatever the scene is made of.
    expect(still.length < 55000).toBe(true)
    // Nothing slow to draw: it may have to stand in for the live one at any moment.
    expect(/<filter|<mask/.test(still)).toBe(false)
  })
}

test('the colors of both themes are ones Desktop paints', () => {
  for (const id of LOOK_IDS) {
    const found = [...LOOKS[id].problems, ...checkColors(LOOKS[id].theme.colors)]
    // Nothing misnamed, and nothing that would make Desktop refuse the palette.
    expect(found.filter(line => /won't paint|paints nothing|nothing paints/.test(line))).toEqual([])
  }
  // Moonlight has no advice left open either.
  expect([...LOOKS.moonlight.problems, ...checkColors(LOOKS.moonlight.theme.colors)]).toEqual([])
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

test('the cherry bough is whole without its motion', () => {
  const held = NIGHT.replace(/<style>[^]*?<\/style>/, '')
  const petals = held.match(/<g class="f"[^>]*>/g) ?? []
  expect(petals.length >= 20).toBe(true)
  // Each petal rests in plain sight, and is already falling when the motion starts.
  expect(petals.every(tag => tag.includes(' opacity=".85"') && tag.includes('animation-delay:-'))).toBe(true)
  expect(held.includes(' opacity="0"')).toBe(false)
  expect(held.includes('class="tree"')).toBe(true)
})
