import type { ClientModule } from 'claude-code'

/** One theme in the menu. */
export type Row = { id: string; name: string; about: string; isOn: boolean }

/** What the menu posts to be closed without a pick. */
export const CLOSE = 'close'

type State = {
  /** The row under the pointer. */
  lit?: number
  /** Calls off the closing that is due. */
  stay?: () => void
}

/** The menu's own edges and the gap under it, in lines. */
const FRAME = 1.05

/** What a column of names adds to the longest of them, in columns. */
const COLUMN = 6

/** How the menu lays out its rows. */
export type Fit = {
  /** How many stand above each other before the next column starts. */
  down: number
  /** The height of each, in lines. */
  height: number
  /** What a row says: the name with a few words under it, the two side by side, or the name alone. */
  says: 'under' | 'beside' | 'name'
  /** The width of the whole menu, in columns. */
  wide: number
}

/** The room a menu has, in lines and in columns. */
export type Room = { lines: number; columns: number }

const longest = (words: string[]): number => Math.max(...words.map(word => word.length))

/** What stands beside the words of a row, in columns: the menu's edges, the row's own, and the check mark. */
const EDGES = 7

/** The width of the narrowest menu that says every name in full, in columns. */
export const narrowest = (rows: { name: string }[]): number => longest(rows.map(({ name }) => name)) + EDGES

/**
 * Fits the themes into the room there is. The app cuts off what goes over it, and tells a mod of no
 * wheel to scroll by. So the rows get lower as themes are added, and say less where the room is narrow.
 */
export function fit(rows: { name: string; about: string }[], { lines, columns }: Room): Fit {
  const count = rows.length
  const names = longest(rows.map(({ name }) => name))
  const abouts = longest(rows.map(({ about }) => about))
  const each = (lines - FRAME) / count
  const under = Math.max(names, abouts) + EDGES
  if (each >= 2.4 && under <= columns) {
    return { down: count, height: Math.min(each, 2.9), says: 'under', wide: under }
  }
  const beside = names + 2 + abouts + EDGES
  if (each >= 1.4 && beside <= columns) {
    return { down: count, height: Math.min(each, 2), says: 'beside', wide: beside }
  }
  if (each >= 1.4) {
    return { down: count, height: Math.min(each, 1.75), says: 'name', wide: names + EDGES }
  }
  const down = Math.max(1, Math.floor((lines - FRAME) / 1.5))
  return { down, height: 1.5, says: 'name', wide: Math.ceil(count / down) * (names + COLUMN) + 2 }
}

/** How long the menu stays once the pointer has left it. A click on the conversation isn't told to a mod. */
const LINGER_MS = 1500

// As the app lights the rows of its own menus: a little of the light text color, over any theme.
const LIT = 'rgba(255, 255, 255, 0.13)'
// The menu's own color, so it doesn't show. The pointer goes right through a part with no color, and
// then only the letters of a row could be clicked.
const UNLIT = 'composerSidebarBackground'
const CLEAR = 'rgba(255, 255, 255, 0)'

/** The menu of themes. The row under the pointer lights up, and a click on it is a pick. */
const Menu: ClientModule<{ rows: Row[]; layout: Fit }, State> = ({ rows, layout }, surface) => {
  const { Box, Text } = surface.elements
  const { lit, stay } = surface.state ?? {}
  const { down, height, says } = layout
  const names = longest(rows.map(({ name }) => name))
  /** The width of a column of names. */
  const wide = names + COLUMN
  const columns = Array.from({ length: Math.ceil(rows.length / down) }, (_, i) => rows.slice(i * down, (i + 1) * down))

  surface.onPointer(event => {
    stay?.()
    if (event.type === 'leave') {
      const stop = surface.every(LINGER_MS, () => {
        stop()
        surface.post(CLOSE)
      })
      surface.setState({ stay: stop })
      return
    }
    // An `enter` doesn't say where the pointer is. The `move` right behind it does.
    const { x, y } = event.fine ?? event
    const over = Math.floor(y / height) + (columns.length > 1 ? down * Math.floor(x / wide) : 0)
    const at = event.type === 'enter' ? lit : over
    if (stay !== undefined || at !== lit) {
      surface.setState({ lit: at })
    }
    const row = at === undefined ? undefined : rows[at]
    if (event.type === 'up' && event.button === 'left' && row !== undefined) {
      surface.post(row.id)
    }
  })

  // With no pointer on the menu, the theme that is on is the one lit.
  const shown = lit ?? rows.findIndex(row => row.isOn)
  return (
    <Box>
      {columns.map(column => (
        <Box key={`from ${column[0]?.id}`} flexDirection="column" {...(columns.length > 1 && { width: wide })}>
          {column.map(row => (
            <Box
              key={row.id}
              height={height}
              paddingX={1.1}
              // Left out, the border brings some of its own, and low rows come out higher than asked.
              paddingY={0}
              columnGap={2}
              justifyContent="space-between"
              alignItems="center"
              backgroundColor={rows.indexOf(row) === shown ? LIT : UNLIT}
              borderStyle="round"
              borderColor={CLEAR}
            >
              <Box flexDirection={says === 'under' ? 'column' : 'row'} columnGap={2}>
                <Box width={names}>
                  <Text color="text" weight="medium">
                    {row.name}
                  </Text>
                </Box>
                {says !== 'name' && <Text color="subtle">{row.about}</Text>}
              </Box>
              <Text color="suggestion" weight="bold">
                {row.isOn ? '✓' : ' '}
              </Text>
            </Box>
          ))}
        </Box>
      ))}
    </Box>
  )
}

export default Menu
