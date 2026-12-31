import { atom, read, update } from 'claude-code'
import type { EngineInterface, ThemeStyle } from 'claude-code'

import type { LookId } from '../types'
import { blend } from './blend'
import { isLookId, LOOKS } from './looks'
import type { SceneTheme } from './looks'

const worn = atom({ plugin: 'desktop-background', key: 'look' } as const, 'sakura')
const scene = atom({ plugin: 'desktop-background', key: 'scene' } as const, { look: 'sakura', isAwake: true, isRising: false })

/** The theme that is on in this session. What draws it is drawn again when it changes. */
export async function lookOn($: EngineInterface): Promise<LookId> {
  return read($, worn)
}

/**
 * The scene the app asks for by its name, and what its shader goes by: `shown` there says how it
 * takes them. The app may still ask for the old scene when the next one is due: that one has
 * melted by then, and stays so.
 */
export async function sceneBy($: EngineInterface, name: string): Promise<{ look: LookId; values: { awake: number; rises: number } }> {
  const { look, isAwake, isRising } = await read($, scene)
  if (isLookId(name) && name !== look) {
    return { look: name, values: { awake: 0, rises: 0 } }
  }
  return { look, values: { awake: isAwake ? 1 : 0, rises: isRising ? 1 : 0 } }
}

/**
 * The app takes a new look at most this often. When the scene changes, it holds the old one still
 * for a good second while it loads the next, and nothing can be drawn over it. So the old scene
 * melts away to a plain night first, and the new one rises out of its own.
 */
const BEAT_MS = 500

/** A little less than a beat, to be in time for it. The old scene has melted by then. */
const MELT_MS = 450

/** The colors cross over one step a beat, in as many as it takes until the new scene shows. */
const STEPS = 6

/** The step at which the new scene takes over from the old one. */
const SWAP = 2

/** From the last step until the new scene has surely risen. */
const RISE_MS = 2500

/** What the app paints: a theme's own colors, or some between two while they change. */
type Paint = { theme: SceneTheme; style: ThemeStyle }

/** The same paint over another scene. */
const over = (look: LookId, { theme, style }: Paint): Paint => ({ theme: { ...theme, backdrop: { ...theme.backdrop, scene: look } }, style })

let painted: Paint | undefined
let isDrawn = false

/** Counts the changes, so that one still under way can tell that a newer one took over. */
let latest = 0

async function paint($: EngineInterface, { theme, style }: Paint): Promise<void> {
  painted = { theme, style }
  try {
    ;({ isDrawn } = await $.theme.set({ ...theme, style }))
  } catch (error) {
    // An older build takes no `style`: keep the colors and the scene.
    $.ui.log(String(error))
    ;({ isDrawn } = await $.theme.set(theme))
  }
}

/** Puts a theme on at once, as a session starts. */
export async function wear($: EngineInterface, id: LookId): Promise<void> {
  latest += 1
  await Promise.all([
    update($, worn, () => id),
    update($, scene, () => ({ look: id, isAwake: true, isRising: false })),
  ])
  await paint($, LOOKS[id])
}

/**
 * Goes over to a theme, gently. A pick made meanwhile starts from whatever shows by then. Answers
 * whether an app here draws themes; the rest of the change goes on by itself.
 */
export async function changeTo($: EngineInterface, id: LookId): Promise<boolean> {
  latest += 1
  const mine = latest
  const from = painted ?? LOOKS[id]
  const { look: old } = await read($, scene)
  const isSame = old === id
  await Promise.all([
    update($, worn, () => id),
    update($, scene, now => ({ ...now, isAwake: isSame })),
  ])
  if (isSame && from.theme === LOOKS[id].theme) {
    return isDrawn
  }

  const take = async (step: number): Promise<void> => {
    if (mine !== latest) {
      return
    }
    if (step === SWAP && !isSame) {
      await update($, scene, () => ({ look: id, isAwake: true, isRising: true }))
    }
    if (step > STEPS) {
      // Should the app load this scene again, as for a session you come back to, it shows at once.
      await update($, scene, now => ({ ...now, isRising: false }))
      return
    }
    $.clock.after(step === 1 ? MELT_MS : step === STEPS ? RISE_MS : BEAT_MS, () => take(step + 1))
    const next = step === STEPS ? LOOKS[id] : blend<Paint>(from, LOOKS[id], step / STEPS)
    await paint($, step < SWAP ? over(old, next) : next)
  }
  await take(1)
  return isDrawn
}
