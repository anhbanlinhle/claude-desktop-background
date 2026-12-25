/** The themes to pick from. */
export type LookId = 'sakura' | 'moonlight' | 'snowfall'

declare module 'claude-code' {
  interface PluginState {
    sakura: {
      /** The theme that is on, or that the app is going over to. */
      look: LookId
      /**
       * The scene behind the app. Not awake, it melts away to its plain night, to make room for
       * the next one. Rising, it starts from there and brings its own in.
       */
      scene: { look: LookId; isAwake: boolean; isRising: boolean }
      /** Whether the list of themes is open above the message box. */
      isListed: boolean
    }
  }
}
