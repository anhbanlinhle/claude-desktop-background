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

/** How the menu lays out its rows. */
export type Fit = {
  /** How many stand above each other before the next column starts. */
  down: number
  /** The height of each, in lines. */
  height: number
  /** What a row says: the name with a few words under it, the two side by side, or the name alone. */
  says: 'under' | 'beside' | 'name'
}

/**
 * Fits a number of themes into the lines the app gives a menu, which are 14 at most: it cuts off what
 * goes over, and tells a mod of no wheel to scroll by. So the rows get lower as themes are added.
 */
export function fit(count: number, lines: number): Fit {
  const each = (lines - FRAME) / count
  if (each >= 2.4) {
    return { down: count, height: Math.min(each, 2.9), says: 'under' }
  }
  if (each >= 1.4) {
    return { down: count, height: Math.min(each, 2), says: 'beside' }
  }
  return { down: Math.max(1, Math.floor((lines - FRAME) / 1.5)), height: 1.5, says: 'name' }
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
const Menu: ClientModule<{ rows: Row[]; lines: number }, State> = ({ rows, lines }, surface) => {
  const { Box, Text } = surface.elements
  const { lit, stay } = surface.state ?? {}
  const { down, height, says } = fit(rows.length, lines)
  const longest = Math.max(...rows.map(({ name }) => name.length))
  /** The width of a column of names. */
  const wide = longest + 7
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
              columnGap={3}
              justifyContent="space-between"
              alignItems="center"
              backgroundColor={rows.indexOf(row) === shown ? LIT : UNLIT}
              borderStyle="round"
              borderColor={CLEAR}
            >
              <Box flexDirection={says === 'under' ? 'column' : 'row'} columnGap={2}>
                <Box width={longest}>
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
