/** The themes to pick from. */
export type LookId = 'sakura' | 'moonlight'

declare module 'claude-code' {
  interface PluginState {
    sakura: { look: LookId }
  }
}
