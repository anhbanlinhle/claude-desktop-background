const HEX = /^#[0-9a-f]{6}$/i

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const between = (from: number, to: number, part: number): number => from + (to - from) * part

const channels = (hex: string): readonly number[] => [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16))

function mixedColor(from: string, to: string, part: number): string {
  const ends = channels(to)
  // Dark text on one theme's button and light text on the other's: gray would show on neither, and
  // the app refuses a whole theme for one text it can't read. So the one takes over from the other.
  if (channels(from).every((value, i) => Math.abs(value - (ends[i] ?? 0)) > 128)) {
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
    return Object.fromEntries(Object.entries(to).map(([key, value]) => [key, mixed(from[key], value, part)]))
  }
  return to
}

/**
 * What lies between two things of the same shape: at 0 the first, at 1 the second. Colors and
 * numbers move from one to the other; whatever has no middle is the second's at once.
 */
export function blend<T>(from: T, to: T, part: number): T {
  return mixed(from, to, part) as T
}
