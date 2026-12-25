import type { ClientModule } from 'claude-code'

/** What the button posts when it is pressed. */
export const PRESS = 'press'

/** What the button is told: which theme is on, whether its menu is open, and what is under it. */
export type ButtonProps = { name: string; isOpen: boolean; isOverText: boolean }

/** How high the button is, in lines: as the model's own beside it, or higher where it stands alone. */
const HEIGHT = { beside: 1.5, above: 1.75 }

// Steps of light like those the app gives the model's button: at rest, under the pointer, and while open.
const REST = 'rgba(255, 255, 255, 0.06)'
const LIT = 'rgba(255, 255, 255, 0.11)'
const OPEN = 'rgba(255, 255, 255, 0.16)'
/** Too faint to see. The pointer goes right through a part with no color at all. */
const UNSEEN = 'rgba(0, 0, 0, 0.01)'
const CLEAR = 'rgba(255, 255, 255, 0)'

/** The picker's button. The mouse going down on it is the press, so a hand that slips off still made one. */
const PickerButton: ClientModule<ButtonProps, { isLit: boolean }> = ({ name, isOpen, isOverText }, surface) => {
  const { Box, Text } = surface.elements
  const isLit = surface.state?.isLit === true

  surface.onPointer(event => {
    const isOver = event.type !== 'leave'
    if (isOver !== isLit) {
      surface.setState({ isLit: isOver })
    }
    if (event.type === 'down' && event.button === 'left') {
      surface.post(PRESS)
    }
  })

  const face = (
    <Box
      height={isOverText ? HEIGHT.above : HEIGHT.beside}
      paddingX={1}
      // Left out, the border brings some of its own, and the button comes out higher than asked.
      paddingY={0}
      alignItems="center"
      backgroundColor={isOpen ? OPEN : isLit ? LIT : REST}
      // Its corners are nearer to those of the model's button than "round" ones.
      borderStyle="single"
      borderColor={CLEAR}
    >
      <Text color="text">{name}</Text>
    </Box>
  )
  return isOverText ? (
    <Box
      paddingX={0}
      paddingY={0}
      backgroundColor="composerSidebarBackground"
      borderStyle="single"
      borderColor="promptBorder"
    >
      {face}
    </Box>
  ) : (
    // Some room around it that takes the click too.
    <Box paddingX={0.5} paddingTop={0.75} backgroundColor={UNSEEN}>
      {face}
    </Box>
  )
}

export default PickerButton
