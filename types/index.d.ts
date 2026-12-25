/** The themes to pick from. */
export type LookId = 'sakura' | 'moonlight' | 'snowfall' | 'autumn' | 'radioactive' | 'inferno' | 'sunflower'

declare module 'claude-code' {
  interface PluginState {
    'desktop-background': {
      /** The theme that is on, or that the app is going over to. */
      look: LookId
      /**
       * The scene behind the app. Not awake, it melts away to its plain background, to make room for
       * the next one. Rising, it starts from there and brings its own in.
       */
      scene: { look: LookId; isAwake: boolean; isRising: boolean }
      /** Whether the menu of themes is open. */
      isMenuOpen: boolean
    }
  }
}
