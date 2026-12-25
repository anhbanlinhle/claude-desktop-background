const HEX = /^#[0-9a-f]{6}$/i

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const between = (from: number, to: number, part: number): number => from + (to - from) * part

const channels = (hex: string): readonly number[] => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16))

/** Dark text on one theme's button and light text on the other's: gray in between would show on neither. */
const areOpposite = (from: string, to: string): boolean => {
  const ends = channels(to)
  return channels(from).every((value, i) => Math.abs(value - (ends[i] ?? 0)) > 128)
}

function mixedColor(from: string, to: string, part: number): string {
  const ends = channels(to)
  // The app refuses a whole theme for one text it can't read, so the one takes over from the other.
  if (areOpposite(from, to)) {
    return part < 0.5 ? from : to
  }
  const middle = channels(from).map((value, i) => Math.round(between(value, ends[i] ?? 0, part)))
  return `#${middle.map(value => value.toString(16).padStart(2, '0')).join('')}`
}

function mixed(from: unknown, to: unknown, part: number): unknown {
  if (typeof from === 'number' && typeof to === 'number') {
    return Math.round(between(from, to, part) * 100) / 100
  }
  if (typeof from === 'string' && typeof to === 'string' && HEX.test(from) && HEX.test(to)) {
    return mixedColor(from, to, part)
  }
  if (Array.isArray(from) && Array.isArray(to) && from.length === to.length) {
    return to.map((item, i) => mixed(from[i], item, part))
  }
  if (isRecord(from) && isRecord(to)) {
    const middle = Object.fromEntries(Object.entries(to).map(([key, value]) => [key, mixed(from[key], value, part)]))
    return Object.fromEntries(Object.entries(middle).map(([key, value]) => [key, wordsOn(key, middle, from[key], to[key]) ?? value]))
  }
  return to
}

/** How bright a color looks, 0 to 1, as WCAG has it. */
const brightness = (hex: string): number => {
  const [red = 0, green = 0, blue = 0] = channels(hex).map(value => (value <= 10 ? value / 3294.6 : ((value / 255 + 0.055) / 1.055) ** 2.4))
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

const contrast = (one: string, other: string): number => {
  const [low = 0, high = 0] = [brightness(one), brightness(other)].sort((a, b) => a - b)
  return (high + 0.05) / (low + 0.05)
}

/**
 * The words on a button go from dark to light when the light ones are easier to read on it, and not
 * just halfway: a yellow button takes dark words until it is nearly red.
 */
function wordsOn(key: string, colors: Readonly<Record<string, unknown>>, from: unknown, to: unknown): string | undefined {
  const fills = ['fill', 'fill-hover'].map(name => colors[key.replace(/on$/, name)]).filter(fill => typeof fill === 'string' && HEX.test(fill)) as string[]
  if (!key.endsWith('-on') || !fills.length || typeof from !== 'string' || typeof to !== 'string' || !HEX.test(from) || !HEX.test(to) || !areOpposite(from, to)) {
    return undefined
  }
  const worst = (words: string) => Math.min(...fills.map(fill => contrast(words, fill)))
  return worst(from) > worst(to) ? from : to
}

/**
 * What lies between two things of the same shape: at 0 the first, at 1 the second. Colors and
 * numbers move from one to the other; whatever has no middle is the second's at once.
 */
export function blend<T>(from: T, to: T, part: number): T {
  return mixed(from, to, part) as T
}
