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

/** The height of a row, in lines: a name, a few words about it, and room above and below. */
const ROW = 2.9

/** How long the menu stays once the pointer has left it. A click on the conversation isn't told to a mod. */
const LINGER_MS = 1500

// As the app lights the rows of its own menus: a little of the light text color, over any theme.
const LIT = 'rgba(255, 255, 255, 0.13)'
// The menu's own color, so it doesn't show. The pointer goes right through a part with no color, and
// then only the letters of a row could be clicked.
const UNLIT = 'composerSidebarBackground'
const CLEAR = 'rgba(255, 255, 255, 0)'

/** The menu of themes. The row under the pointer lights up, and a click on it is a pick. */
const Menu: ClientModule<{ rows: Row[] }, State> = ({ rows }, surface) => {
  const { Box, Text } = surface.elements
  const { lit, stay } = surface.state ?? {}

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
    const at = event.type === 'enter' ? lit : Math.floor((event.fine?.y ?? event.y) / ROW)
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
    <Box flexDirection="column">
      {rows.map(({ id, name, about, isOn }, i) => (
        <Box
          key={id}
          height={ROW}
          paddingX={1.1}
          columnGap={3}
          justifyContent="space-between"
          alignItems="center"
          backgroundColor={i === shown ? LIT : UNLIT}
          borderStyle="round"
          borderColor={CLEAR}
        >
          <Box flexDirection="column">
            <Text color="text" weight="medium">
              {name}
            </Text>
            <Text color="subtle">{about}</Text>
          </Box>
          <Text color="suggestion" weight="bold">
            {isOn ? '✓' : ' '}
          </Text>
        </Box>
      ))}
    </Box>
  )
}

export default Menu
