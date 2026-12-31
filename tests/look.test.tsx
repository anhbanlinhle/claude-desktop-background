import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { blend } from '../hooks/blend'
import { LOOK_IDS, LOOKS } from '../hooks/looks'
import { checkColors } from '../hooks/make-colors.js'
import { CRATER } from '../hooks/lava-still'
import { MAPLE } from '../hooks/leaves-still'
import { NIGHT } from '../hooks/night'
import { VAULT } from '../hooks/ooze-still'
import { RAIN } from '../hooks/rain-still'
import { SNOW, SNOW_AT_REST } from '../hooks/snow-still'
import { MEADOW } from '../hooks/sunflowers-still'
import { BACKDROP, nameOf, stage, START } from './stage'

const SCENES = {
  sakura: { file: 'hooks/petals.ts', still: NIGHT },
  moonlight: { file: 'hooks/rain.ts', still: RAIN },
  snowfall: { file: 'hooks/snow.ts', still: SNOW },
  autumn: { file: 'hooks/leaves.ts', still: MAPLE },
  radioactive: { file: 'hooks/ooze.ts', still: VAULT },
  inferno: { file: 'hooks/lava.ts', still: CRATER },
  sunflower: { file: 'hooks/sunflowers.ts', still: MEADOW },
} as const

/** The words by which Desktop tells a scene that moves. */
const MOTION = /animation|transition|@keyframes|<animate|<set/i

/** Every tag of a picture without its inline style, where the motion's timing is. */
const shapes = (svg: string) => svg.replace(/<style>[^]*?<\/style>/, '').replace(/ style="[^"]*"/g, '').match(/<[^>]*>/g) ?? []

/** A picture as Desktop writes it out again: no tag closes itself. */
const rewritten = (svg: string) => svg.replace(/<([\w-]+)((?:"[^"]*"|[^">])*)\/>/g, '<$1$2></$1>')

/** What would keep Desktop from painting some colors, or leave one of them without use. */
const refused = (colors: ThemeSetArgs['colors']) =>
  checkColors(colors).filter(line => /won't paint|paints nothing|nothing paints/.test(line))

for (const id of LOOK_IDS) {
  const { file, still } = SCENES[id]

  test(`${id}: the session starts dark, with nothing frosted over its scene`, async ($, on) => {
    const { painted } = stage(on, { look: id })
    await $.session.start(START)

    expect(painted).toHaveLength(1)
    const look = painted[0]
    expect(look?.overrideColorScheme).toBe('dark')
    expect(Object.keys(look?.colors?.inputs ?? {})).toEqual(['dark'])
    expect(look?.backdrop).toMatchObject({ glass: { blur: 0, opacity: 0 } })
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
    expect(sets[0]).toEqual(LOOKS[id].theme)
  })

  test(`${id}: its live scene plays over its own still one in both apps`, async ($, on) => {
    const { painted } = stage(on, { look: id })
    await $.session.start(START)
    const stillOn = async (surface: 'desktop' | 'mobile') => {
      const ui = await $.ui.mount({ ...BACKDROP, surface, props: { ...BACKDROP.props, scene: nameOf(painted.at(-1)) } })
      expect((await ui.find({ type: 'Shader' }))?.props).toMatchObject({ module: file, values: { awake: 1 } })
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
    // Desktop writes a scene that shows still out again, and drops one of over 131,072 characters.
    expect(rewritten(still).length < 120_000).toBe(true)
    // Nothing slow to draw: it may have to stand in for the live one at any moment.
    expect(/<filter|<mask/.test(still)).toBe(false)
  })
}

test('moonlight: lightning in the still picture never flashes too often, and none shows at rest', () => {
  const strikes = [...RAIN.matchAll(/animation-duration:(\d+)s;animation-delay:(\d+)s/g)]
  const times = strikes
    .flatMap(([, every, after]) => Array.from({ length: 200 }, (_, i) => Number(after) + i * Number(every)))
    .sort((a, b) => a - b)
  const gaps = times.slice(1).map((time, i) => time - (times[i] ?? 0))

  expect(strikes).toHaveLength(3)
  // An app stops a picture that flashes too often: a strike is two flashes, so two must not come at once.
  expect(Math.min(...gaps) >= 2).toBe(true)
  expect(RAIN.includes('.f{opacity:0;transform:scale(0);')).toBe(true)
})

test('every theme is one Desktop paints, and so is every step from one to another', () => {
  for (const from of LOOK_IDS) {
    expect(refused(LOOKS[from].theme.colors)).toEqual([])
    expect(LOOKS[from].problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
    for (const to of LOOK_IDS) {
      for (const part of [0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9]) {
        expect(refused(blend(LOOKS[from].theme.colors, LOOKS[to].theme.colors, part))).toEqual([])
      }
    }
  }
  // The newer ones have no advice left open either, but for some that is let be. On the menus of Autumn and Inferno a
  // strong border and a switch that is off are 1.87:1, where 1.9:1 is asked. Desktop paints them all the same, as it
  // does Sakura's at 1.88:1, and only browner menus would get them there. And a switch has one white knob for on and
  // off: on Sunflower's yellow it stands out less, but a dark one would be lost on the dark track of a switch that is off.
  const isLetBe = {
    warm: (line: string) => Number(/^(?:border-strong|switch-track) on surface-3 is ([\d.]+):1 /.exec(line)?.[1]) >= 1.85,
    yellow: (line: string) => /^switch-knob on fill-accent(?:-hover)? is /.test(line),
  }
  const letBe = { moonlight: null, snowfall: null, autumn: isLetBe.warm, radioactive: null, inferno: isLetBe.warm, sunflower: isLetBe.yellow }
  for (const [id, isFine] of Object.entries(letBe) as [keyof typeof letBe, ((line: string) => boolean) | null][]) {
    const { problems, theme } = LOOKS[id]
    expect([...problems, ...checkColors(theme.colors)].filter(line => !isFine?.(line))).toEqual([])
  }
})

test('autumn is orange and not brown: what is dark in it leans to red, and what stands out is a full orange', () => {
  const { backdrop, colors } = LOOKS.autumn.theme
  const named = colors?.inputs.dark ?? {}
  // Those of some colors that are not mixed right, told by their red, green and blue, each 0 to 255.
  const wrong = (hexes: (string | undefined)[], isRight: (red: number, green: number, blue: number) => boolean) =>
    hexes.filter((hex = '') => {
      const [red = 0, green = 0, blue = 0] = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16))
      return !isRight(red, green, blue)
    })

  // Orange that is only darkened is brown. So every surface has at most half as much green as red, and so has
  // the tint of the sidebar and the message box.
  const surfaces = Object.keys(named).filter(name => /^gray-(8\d0|900)$/.test(name))
  const darks = [JSON.stringify(backdrop).match(/#\w{6}/)?.[0], ...surfaces.map(name => named[name])]
  expect(darks).toHaveLength(12)
  expect(wrong(darks, (red, green) => green <= red / 2)).toEqual([])

  // The buttons and your own messages: neither red nor yellow, next to no blue, and too bright for a brown.
  const oranges = ['role-accent-fill', 'role-accent-fill-hover', 'bg-user-message'].map(name => named[name])
  expect(wrong(oranges, (red, green, blue) => red > 120 && green > red / 3 && green < red * 0.55 && blue < red / 5)).toEqual([])
})

// The way back passes the same colors, so each two themes are looked at once. One test for each two
// of them: all in one would run out of time as themes are added.
for (const [i, from] of LOOK_IDS.entries()) {
  for (const to of LOOK_IDS.slice(i + 1)) {
    test(`so is every step of a change that starts halfway between ${from} and ${to}`, () => {
      const steps = [1, 2, 3, 4, 5].map(step => step / 6)
      for (const half of steps) {
        const middle = blend(LOOKS[from].theme.colors, LOOKS[to].theme.colors, half)
        for (const next of LOOK_IDS) {
          expect(steps.flatMap(part => refused(blend(middle, LOOKS[next].theme.colors, part)))).toEqual([])
        }
      }
    })
  }
}

test('every theme names the same colors and the same style, so each of them has something to cross over to', () => {
  const names = (value: unknown): unknown =>
    typeof value === 'object' && value !== null && !Array.isArray(value)
      ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, names(inner)]).sort())
      : typeof value
  for (const id of LOOK_IDS) {
    expect(names(LOOKS[id].theme)).toEqual(names(LOOKS.sakura.theme))
    expect(names(LOOKS[id].style)).toEqual(names(LOOKS.sakura.style))
  }
  // The sidebar and the message box take the theme's color from here, so each has its own.
  expect(new Set(LOOK_IDS.map(id => JSON.stringify(LOOKS[id].theme.backdrop))).size).toBe(LOOK_IDS.length)
})

test('every scene goes by a name of its own, so that the app can give one up and still show the others', () => {
  // When the graphics chip restarts under a scene, the app stops showing the scene of that name.
  expect(LOOK_IDS.map(id => nameOf(LOOKS[id].theme))).toEqual([...LOOK_IDS])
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

test('the maple is whole without its motion, and its leaves run from deep red to orange', () => {
  const held = MAPLE.replace(/<style>[^]*?<\/style>/, '')
  const falling = held.match(/<g class="f"[^>]*>/g) ?? []
  expect(falling.length >= 20).toBe(true)
  expect(falling.every(tag => tag.includes(' opacity=".85"') && tag.includes('animation-delay:-'))).toBe(true)

  const inks = [...held.matchAll(/<use [^>]*fill="#(\w\w)(\w\w)(\w\w)"/g)].map(ink => ink.slice(1).map(part => parseInt(part, 16)))
  const [greenest, reddest] = [Math.max, Math.min].map(pick => pick(...inks.map(([red = 1, green = 0]) => green / red)))
  // Every one is warm: more red than green, more green than blue or close to it.
  expect(inks.length > 100).toBe(true)
  expect(inks.every(([red = 0, green = 0, blue = 0]) => red > 1.5 * green && red > 2 * blue)).toBe(true)
  expect((reddest ?? 1) < 0.27 && (greenest ?? 0) > 0.45).toBe(true)
  expect(new Set(inks.map(String)).size > 80).toBe(true)
})

test('the vault is whole without its motion, with a drop in plain sight at each leak', () => {
  const held = VAULT.replace(/<style>[^]*?<\/style>/, '')
  const drops = held.match(/<g class="d"[^>]*>/g) ?? []
  const rings = held.match(/<ellipse class="o"[^>]*>/g) ?? []
  expect(drops).toHaveLength(3)
  expect(drops.every(tag => tag.includes('--d:') && tag.includes('animation-delay:-'))).toBe(true)
  // Each has its ring where it lands, which keeps time with it.
  const pace = (tag: string) => tag.match(/animation-duration:[^"]*/)?.[0]
  expect(rings.map(pace)).toEqual(drops.map(pace))
  expect(held.includes(' opacity="0"')).toBe(false)

  // The wall, the water and the light on them are green: only the things in it have other colors.
  const light = held.match(/<(?:linear|radial)Gradient id="(?:wall|light|halo|deep)"[^]*?<\/(?:linear|radial)Gradient>/g) ?? []
  const wall = light.join('') + held.slice(held.indexOf('</defs>'), held.indexOf('class="corner"'))
  const inks = [...wall.matchAll(/(?:fill|stroke|stop-color)="#(\w\w)(\w\w)(\w\w)"/g)].map(ink => ink.slice(1).map(part => parseInt(part, 16)))
  const greens = inks.filter(([, green = 0]) => green > 24)
  expect(light).toHaveLength(4)
  expect(greens.length > 8).toBe(true)
  expect(greens.filter(([red = 0, green = 0, blue = 0]) => green < red || green < blue)).toEqual([])
})

/** The colors named in a piece of a picture: red, green and blue, each 0 to 255. */
const inksOf = (svg: string) =>
  [...svg.matchAll(/(?:fill|stroke|stop-color)="#(\w\w)(\w\w)(\w\w)"/g)].map(ink => ink.slice(1).map(part => parseInt(part, 16)))

test('the volcano is whole without its motion, with its fires lit, and it is red all through', () => {
  const held = CRATER.replace(/<style>[^]*?<\/style>/, '')
  expect(held.match(/<use class="f[^"]*" href="#flame"/g)).toHaveLength(5)
  expect((held.match(/<circle class="e /g) ?? []).length >= 10).toBe(true)
  expect(held.includes(' opacity="0"')).toBe(false)

  // Orange that is only darkened is brown. So all but the hottest lava has less than half as much green as red.
  const inks = inksOf(held)
  expect(inks.length > 300).toBe(true)
  expect(inks.filter(([red = 0, green = 0, blue = 0]) => green > red * (red > 240 ? 0.65 : 0.5) || blue > red * 0.4)).toEqual([])
})

test('the sunflowers are whole without their motion, golden under a cool night', () => {
  const held = MEADOW.replace(/<style>[^]*?<\/style>/, '')
  expect((held.match(/<circle class="y /g) ?? []).length >= 10).toBe(true)
  expect(held.includes(' opacity="0"')).toBe(false)

  // Each large flower has a group of its own, so that it can be smaller where there is little room for it.
  for (const flower of ['r1', 'r2', 'r3', 'r4', 'l1', 'l2']) {
    const [, group = ''] = held.split(`<g class="${flower}">`)
    // The bee asleep on the largest one has a group within it, and colors of its own.
    const petals = inksOf(group.slice(0, group.search(/<\/?g[ >]/))).filter(([red = 0]) => red > 110)
    expect(petals.length > 5).toBe(true)
    // Neither orange nor lemon, and next to no blue.
    expect(petals.filter(([red = 0, green = 0, blue = 0]) => green < red * 0.55 || green > red * 0.9 || blue > red * 0.35)).toEqual([])
    expect(MEADOW.split(`.${flower}{transform:`).length > 5).toBe(true)
  }
  // Yellow that is only darkened is olive. So the night over them is a cool one, down to the last light.
  const sky = inksOf(held.match(/<linearGradient id="sky"[^]*?<\/linearGradient>/)?.[0] ?? '')
  expect(sky.slice(0, 5).every(([red = 0, green = 0, blue = 0]) => blue > green && green > red)).toBe(true)
  expect(sky.slice(-3).every(([red = 0, green = 0, blue = 0]) => red > green && green > 1.8 * blue)).toBe(true)
})

test('snowfall: in a window of any size the still picture shows each part of the night once', () => {
  const rules = SNOW_AT_REST.match(/<style>([^]*?)<\/style>/)?.[1] ?? ''
  // What a window of this size does with a class: the last rule that holds there wins.
  const isShown = (name: string, wide: number, high: number) => {
    const holds = (condition: string) => {
      const parts = condition.match(/^\((min|max)-(width|height|aspect-ratio):(\d+)(?:px)?(?:\/(\d+))?\)$/) ?? []
      const [, bound, what, a = '0', b = '1'] = parts
      const value = what === 'width' ? wide : what === 'height' ? high : wide / high
      return bound === 'min' ? value >= Number(a) / Number(b) : value <= Number(a) / Number(b)
    }
    const inForce = [...rules.matchAll(/^(?:@media (.+?)\{(.*)\}|(\..*))$/gm)]
      .filter(([, when]) => when === undefined || when.split(',').some(either => either.split(' and ').every(holds)))
      .map(([, , conditional, always]) => conditional ?? always ?? '')
      .join('')
    const itsOwn = [...inForce.matchAll(/([^{}]+)\{display:(\w+)\}/g)].filter(([, names = '']) => names.split(',').includes(name))
    return itsOwn.at(-1)?.[2] !== 'none'
  }
  for (const size of ['1512x945', '1920x1080', '900x640', '1440x700', '1200x1200', '900x1600', '749x1000', '700x900', '390x844']) {
    const [wide = 0, high = 0] = size.split('x').map(Number)
    const [large, small, squeezed, cropped] = ['.n', '.z', '.w', '.h'].map(name => isShown(name, wide, high))
    expect(large).toBe(wide > 749 && high > 736)
    expect(small).toBe(!large)
    expect(cropped).toBe(wide <= 700)
    expect(squeezed).toBe(!cropped)
  }
})

test('snowfall: the snow on phones falls without a jump, as each depth of it moves by one of its tiles', () => {
  const tiles = [...SNOW.matchAll(/<pattern id="j(\d)"[^>]* height="(\d+)" patternTransform="skewX\((-?[\d.]+)\)"/g)]
  expect(tiles).toHaveLength(3)
  for (const [, depth, height, lean] of tiles) {
    const falls = SNOW.split(`@keyframes s${depth}{0%{transform:translate(0,0)}100%{transform:translate(`)[1]
    const [, across, down] = falls?.match(/^(-?\d+)px,(\d+)px\)/) ?? []
    expect(down).toBe(height)
    expect(Math.abs(Number(across) - Number(height) * Math.tan((Number(lean) * Math.PI) / 180)) < 0.5).toBe(true)
  }
})
