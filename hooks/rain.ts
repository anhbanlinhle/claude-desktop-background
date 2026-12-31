// A lake of lotus under a big moon, on a night of warm rain. Every drop that lands draws its rings, the
// leaves gather the rain until they tip it out, and your pointer walks through all of it under a clear
// umbrella. Click the sky, and lightning comes down there.
import {
  PI,
  abs,
  atan,
  buffer,
  clamp,
  composer,
  cos,
  dot,
  dt,
  dx,
  dy,
  exp,
  first,
  floor,
  fract,
  fwidth,
  length,
  log,
  max,
  min,
  mix,
  mod,
  normalize,
  picture,
  pointers,
  pow,
  px,
  shader,
  shapes,
  sign,
  sin,
  size,
  smoothstep,
  sqrt,
  step,
  table,
  time,
  values,
  vec2,
  vec3,
  vec4,
} from 'claude-code/shader'
import type { Buffer, Spot } from 'claude-code/shader'

// `awake` drops to 0 when another theme is picked. `rises` is 1 in a scene that takes over from
// another one. The app holds the old scene still for a good second while it loads the new one, so
// all but the plain night melts away first: a still night doesn't look stuck.
const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the plain night, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3), so this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
/** Smooth noise along a line, 0 to 1. */
const wave = (x: number) => mix(hash(floor(x)), hash(floor(x) + 1), smoothstep(0, 1, fract(x)))
/** Smooth noise, 0 to 1, that comes round again after `wide`. */
const noise = (x: number, y: number, wide: number) => {
  const ix = floor(x)
  const iy = floor(y)
  const ux = smoothstep(0, 1, x - ix)
  const uy = smoothstep(0, 1, y - iy)
  const x0 = mod(ix, wide)
  const x1 = mod(ix + 1, wide)
  const y0 = mod(iy, wide) * 57.31
  const y1 = mod(iy + 1, wide) * 57.31
  return mix(mix(hash(x0 + y0), hash(x1 + y0), ux), mix(hash(x0 + y1), hash(x1 + y1), ux), uy)
}
const scale = () => clamp(size.y / 945, 0.78, 1.25)
/** How many whole times `many` goes into i. A graphics chip may make 1.9999999 of 166 / 83, so i counts half more. */
const whole = (i: number, many: number) => floor((i + 0.5) / many)
const turned = (way: vec2, by: number) => vec2(way.x * cos(by) - way.y * sin(by), way.x * sin(by) + way.y * cos(by))

// Buffers remember. One broken reading (no number at all, or one far off the window) would
// stay for good and black out everything it lights, so readings are checked on their way
// in and again as they are kept. No comparison is true of what is not a number.
const FAR_OFF = 20000
const sound = (a: number, or: number) => (abs(a) < FAR_OFF ? a : or)
const kept = (v: vec4) => vec4(sound(v.x, 0), sound(v.y, 0), sound(v.z, 0), sound(v.w, 0))
/** Whether a pointer is somewhere real. */
const real = (at: vec2, was: vec2) => abs(at.x) < FAR_OFF && abs(at.y) < FAR_OFF && abs(was.x) < FAR_OFF && abs(was.y) < FAR_OFF
/** Seconds since the last frame: never backwards, never a leap. */
const tick = () => (dt > 0 ? min(dt, 0.05) : 0)
/** The prompt box, or nothing where the app names none that makes sense. */
const prompt = () => (composer.x > -0.1 && composer.z > composer.x && composer.z < 1.1 && composer.w > composer.y && composer.w < 1.1 ? composer : vec4(0))

/** A point measured from the window's bottom right corner, in units that grow a little with the window. */
const fromFoot = (x: number, y: number) => vec2(size.x - x * scale(), y * scale())
/** How far from the left, past the app's side panel. */
const fromLeft = (x: number) => 262 + x * scale()

/** 1 where the theme button stands, right of the message box. From there the dark runs on along the window's foot, so that it looks like night and not like a spot. */
const badge = (at: vec2) => {
  const right = prompt().z * size.x
  return smoothstep(112, 30, at.y) * smoothstep(right - 150, right - 10, at.x) * mix(1, 0.3, smoothstep(right + 64, right + 230, at.x)) * step(0.01, prompt().z)
}

/**
 * 1 where the app has words: its title bar, the column over the prompt box, the theme button right of
 * that, and a side panel on either side. It fades out over a long way, so that no edge shows.
 */
const words = (at: vec2) => {
  // Nor does a straight line, where a bright glow is held back.
  const x = at.x + 28 * sin(at.y * 0.0118 + 1.1)
  const bar = smoothstep(size.y - 110, size.y - 34, at.y)
  const box = prompt()
  const left = box.x * size.x
  const right = box.z * size.x
  const tight = smoothstep(110, 30, size.x - right)
  const column = smoothstep(left - 105 - 60 * tight, left + 45 - 70 * tight, x) * smoothstep(right + 66 + 60 * tight, right - 56 + 70 * tight, x)
  // A panel on one side pushes the prompt box to the other: twice as far off center is its width.
  const lean = left + right - size.x
  const panel = lean > 0 ? smoothstep(lean + 40, lean - 44, x) * step(80, lean) : smoothstep(size.x + lean - 40, size.x + lean + 44, x) * step(80, -lean)
  const all = max(bar, max(max(column, badge(at)), panel) * step(0.01, box.z))
  return all * all
}
/** Hold a color back where `behind` is 1 (behind words): what is dark stays nearly as it is, and nothing gets too bright to read on. */
const calm = (color: vec3, behind: number) => {
  const bright = dot(color, vec3(0.2126, 0.7152, 0.0722))
  const over = (behind * bright) / 0.05
  const held = behind * smoothstep(0.012, 0.09, bright)
  // What was pale becomes violet, or it would look brown next to the lake.
  return vec3((color * mix(vec3(1), vec3(0.3, 0.255, 0.4), held)) / sqrt(1 + over * over))
}

/** A little grain, so the dark has no bands. */
const dust = (pixel: vec2) => (fract(sin(dot(pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 170

// ── The lake as you see it ──────────────────────────────────────────────────
/** Where the far shore meets the water. */
const horizon = () => size.y * 0.4
const focal = () => 1000 * scale()
/** The place on the lake that is seen at `at`: across and away, in points as they are at the window's foot, and how near it is, 0 to 1. */
const onLake = (at: vec2) => {
  const near = max(horizon() - at.y, 0.5) / horizon()
  return vec3((at.x - size.x * 0.5) / near, focal() / near, near)
}
/** Where a place on the lake is seen. */
const seenAt = (place: vec2) => {
  const near = focal() / max(place.y, 1)
  return vec2(size.x * 0.5 + place.x * near, horizon() * (1 - near))
}
/** How flat a circle on the water looks, `near` being how near it is. */
const flatness = (near: number) => (near * horizon()) / focal()


// ── The book ────────────────────────────────────────────────────────────────
// All lists of numbers in one, as only so many tables are allowed. Each starts at the row named here.
const SEAS_AT = 0
const TURNS_AT = 20
const SPOTS_AT = 40
const PEAK_AT = 46
const LEAF_AT = 54
const PAD_AT = 64
const BLOOM_AT = 72
const SEAS_MANY = 20
const SPOTS_MANY = 6
const BOOK = table([
  // The moon's seas: middle and half its width and height, in radii. Then their turn and how dark each is.
  [-0.226, 0.542, 0.27, 0.33],
  [0.266, 0.47, 0.165, 0.194],
  [0.515, 0.148, 0.215, 0.25],
  [0.821, 0.292, 0.08, 0.12],
  [0.773, -0.136, 0.13, 0.22],
  [0.56, -0.262, 0.076, 0.096],
  [-0.266, -0.363, 0.18, 0.18],
  [-0.386, -0.174, 0.12, 0.1],
  [-0.568, -0.413, 0.08, 0.112],
  [-0.799, 0.316, 0.15, 0.34],
  [-0.743, 0, 0.15, 0.22],
  [-0.628, 0.643, 0.09, 0.18],
  [-0.509, 0.131, 0.13, 0.16],
  [0.061, 0.23, 0.075, 0.07],
  [-0.15, 0.189, 0.065, 0.06],
  [0.03, 0.042, 0.06, 0.045],
  [-0.21, 0.805, 0.24, 0.04],
  [0.21, 0.82, 0.23, 0.036],
  [-0.101, 0.784, 0.028, 0.018],
  [-0.925, -0.096, 0.02, 0.045],
  [0.9232, 0.3843, 0.95, 0],
  [0.8704, -0.4924, 1, 0],
  [0.9613, 0.2756, 1, 0],
  [0.9421, 0.3355, 1, 0],
  [0.9848, -0.1736, 0.85, 0],
  [0.9063, -0.4226, 0.85, 0],
  [1, 0, 0.75, 0],
  [1, 0, 0.8, 0],
  [0.809, 0.5878, 0.95, 0],
  [0.9304, -0.3665, 0.85, 0],
  [1, 0, 0.8, 0],
  [0.7071, -0.7071, 0.7, 0],
  [0.9703, -0.2419, 0.75, 0],
  [1, 0, 0.7, 0],
  [1, 0, 0.65, 0],
  [1, 0, 0.5, 0],
  [0.9877, 0.1564, 0.6, 0],
  [0.9925, -0.1219, 0.55, 0],
  [1, 0, 0.9, 0],
  [0.9945, 0.1045, 0.9, 0],
  // Its bright craters: middle, size and how bright.
  [-0.144, -0.686, 0.075, 1],
  [-0.339, 0.167, 0.075, 0.75],
  [-0.61, 0.141, 0.045, 0.65],
  [-0.674, 0.402, 0.032, 0.9],
  [0.7, 0.277, 0.03, 0.7],
  [0.865, -0.155, 0.03, 0.5],
  // The mountain at the right, every 24 units from the window's edge: how high it is, as a share of the
  // ledge on which a wolf can stand with the moon behind it.
  [1.13, 1.05, 1.02, 0.992],
  [0.985, 0.98, 0.965, 0.815],
  [0.735, 0.7, 0.625, 0.565],
  [0.55, 0.48, 0.41, 0.39],
  [0.335, 0.27, 0.25, 0.205],
  [0.165, 0.13, 0.115, 0.075],
  [0.05, 0.02, -0.04, -0.1],
  [-0.2, -0.3, 0, 0],
  // The large leaves, far ones first: how far across from the right (below 0: from the left), how high, how
  // large, and how high over the window's foot the water under it is seen. Then which way each one's face
  // leans: to the right, and toward you, and how its rim runs, so that it never folds over itself.
  [30, 262, 92, 150],
  [206, 190, 80, 76],
  [-200, 182, 68, 84],
  [-66, 138, 126, 16],
  [108, 100, 146, 4],
  [0.16, 0.6, 25.3, 0],
  [-0.2, 0.56, 14.1, 0],
  [0.22, 0.56, 3.7, 0],
  [0.1, 0.66, 19.9, 0],
  [-0.06, 0.64, 38.7, 0],
  // Leaves that lie on the water farther out: how far across, how near, how large, and their turn.
  [0.845, 0.2, 74, 2.2],
  [0.79, 0.4, 88, 0.6],
  [0.9, 0.12, 80, 4.1],
  [0.72, 0.31, 80, 5.2],
  [0.2, 0.3, 84, 1.1],
  [0.265, 0.4, 96, 3.6],
  [0.34, 0.25, 70, 0.2],
  [0.56, 0.44, 86, 2.9],
  // The flowers: how far across (from the right, or below 0 from the left), how high, how large, and how far
  // each is open at night.
  [124, 312, 62, 0.5],
  [212, 284, 40, 0.05],
  [-112, 276, 52, 0.42],
  [-222, 232, 34, 0.08],
])


// ── Drawn once ──────────────────────────────────────────────────────────────
/** Smooth noise that comes round again after `across` and `up`. */
const tiled = (x: number, y: number, across: number, up: number) => {
  const ix = floor(x)
  const iy = floor(y)
  const ux = smoothstep(0, 1, x - ix)
  const uy = smoothstep(0, 1, y - iy)
  const x0 = mod(ix, across)
  const x1 = mod(ix + 1, across)
  const y0 = mod(iy, up) * 57.31
  const y1 = mod(iy + 1, up) * 57.31
  return mix(mix(hash(x0 + y0), hash(x1 + y0), ux), mix(hash(x0 + y1), hash(x1 + y1), ux), uy)
}
// Four kinds of noise that repeat: broad clouds, fine ones, long streaks like those of bark, and plain dots.
const grain = buffer({ size: [512, 512], once: true, wrap: 'repeat' }, p => {
  let broad = 0
  let fine = 0
  let long = 0
  let part = 0.5
  let wide = 4
  for (let o = 0; o < 6; o++) {
    broad += part * noise(p.uv.x * wide, p.uv.y * wide + o * 3, wide)
    fine += part * noise(p.uv.x * wide * 5, p.uv.y * wide * 5 + o * 5 + 1, wide * 5)
    long += part * tiled(p.uv.x * wide * 8, p.uv.y * wide + o * 7 + 2, wide * 8, wide)
    part *= 0.5
    wide *= 2
  }
  return vec4(broad, fine, long, hash(p.cell.x + p.cell.y * 57.31))
})
/** How the water leans in a light wind: a tile of small waves that repeats. */
const ripple = buffer({ size: [512, 512], once: true, wrap: 'repeat', filter: 'mipmap', float: 16 }, p => {
  const high = (u: number, v: number) => {
    let sum = 0
    let part = 0.5
    let wide = 5
    for (let o = 0; o < 4; o++) {
      const n = tiled(u * wide, v * wide * 2 + o * 7.3, wide, wide * 2)
      // Sharp crests, broad troughs.
      sum += part * (1 - abs(n * 2 - 1))
      part *= 0.46
      wide *= 2
    }
    return sum
  }
  const step1 = 1.5 / 512
  return vec4((high(p.uv.x + step1, p.uv.y) - high(p.uv.x - step1, p.uv.y)) / (2 * step1), (high(p.uv.x, p.uv.y + step1) - high(p.uv.x, p.uv.y - step1)) / (2 * step1), 0, 1)
})


// ── The moon ────────────────────────────────────────────────────────────────
// The moon, large in the top right corner and cut off by it. Its face is drawn once: how
// bright each place is, with its real seas, its bright craters and their rays.
const TILT = vec2(cos(0.4887), sin(0.4887))
const FACE = 1.06
const moon = buffer({ size: [768, 768], once: true, float: 16 }, p => {
  const q = vec2((p.uv * 2 - 1) * FACE)
  const far = length(q)
  const z = sqrt(max(1 - far * far, 0))
  // On the moon's own map: its north is tilted to the left, as when it has just risen.
  const m = vec2(q.x * TILT.x + q.y * TILT.y, q.y * TILT.x - q.x * TILT.y)
  const rough = noise(m.x * 9 + 40, m.y * 9 + 40, 97) * 0.55 + noise(m.x * 21 + 60, m.y * 21 + 60, 97) * 0.3 + noise(m.x * 47 + 90, m.y * 47 + 90, 197) * 0.15 - 0.5
  const bend = vec2(noise(m.x * 6 + 11, m.y * 6 + 71, 97) - 0.5, noise(m.x * 6 + 53, m.y * 6 + 23, 97) - 0.5)
  const fray = vec2(noise(m.x * 17 + 11, m.y * 17 + 31, 97) - 0.5, noise(m.x * 17 + 73, m.y * 17 + 47, 97) - 0.5)
  const map = vec2(m + bend * 0.17 + fray * 0.06)
  let sea = 0
  for (let k = 0; k < SEAS_MANY; k++) {
    const at = BOOK.at(SEAS_AT + k)
    const how = BOOK.at(TURNS_AT + k)
    const d = vec2(map - at.xy)
    const e = vec2((d.x * how.x + d.y * how.y) / at.z, (d.y * how.x - d.x * how.y) / at.w)
    // A coast as ragged as its sea is large.
    const edge = length(e) + rough * 0.35
    sea = max(sea, how.z * smoothstep(1.45, 0.42, edge))
  }
  // Highlands are pale and pitted, seas smooth and dark.
  const pits = noise(m.x * 34 + 7, m.y * 34 + 7, 151) * 0.6 + noise(m.x * 72 + 7, m.y * 72 + 7, 251) * 0.4 - 0.5
  let light = 0.8 + rough * 0.42 + pits * 0.24
  light = mix(light, 0.25 + rough * 0.18 + pits * 0.04, sea)
  for (let k = 0; k < SPOTS_MANY; k++) {
    const at = BOOK.at(SPOTS_AT + k)
    const d = vec2(m - at.xy)
    const away = length(d)
    const way = vec2(d / max(away, 0.001))
    const glow = exp((-away * away) / (at.z * at.z))
    // Its rays: thin, uneven, broken along their length. Only Tycho's reach far.
    const spread = noise(way.x * 3.4 + 30 + k * 5, way.y * 3.4 + 30, 61) * 0.6 + noise(way.x * 8.3 + 50, way.y * 8.3 + 50 + k * 3, 61) * 0.4
    const ray = smoothstep(0.52, 0.86, spread) * exp(-away / (at.z * (k < 0.5 ? 6 : 1.8))) * smoothstep(at.z * 0.4, at.z * 1.4, away) * (0.55 + 0.9 * (rough + 0.5))
    light += at.w * (0.3 * glow + 0.5 * ray)
  }
  // The sun stands to the lower right: the side by the words falls into shade, softly and unevenly.
  const lit = dot(vec3(q, z), vec3(0.6, -0.3, 0.7416)) + rough * 0.16 * (1 - z) + 0.03
  const sun = (max(lit, 0) * 1.12) / (max(lit, 0) + z * 0.5 + 0.17)
  light = clamp(light, 0, 1.25) * sun * 1.24
  return vec4(light, sea, smoothstep(1 + 0.0145, 1 - 0.0145, far), 1)
})

const DISC = vec3(0.86, 0.77, 1.06)
const SEAS = vec3(0.9, 0.87, 1.06)
/** How large it is, in units. */
const ORB = 172
/** Where it hangs, in points. */
const moonAt = () => vec2(size.x - 100 * scale(), size.y - 156 * scale())
/** How much of its light it keeps: less when the words reach across it, so it dims as a whole. */
const hush = () => {
  const box = prompt()
  const left = moonAt().x - ORB * scale()
  return 1 - 0.58 * smoothstep(left + 10, left + 160, box.z * size.x) * step(0.01, box.z)
}


// ── The shores, drawn once ──────────────────────────────────────────────────
/** How high above the lake the land is drawn, in points, and how far below its far shore. */
const LOW = 34
const high = () => (moonAt().y - horizon()) * 0.86
/** How high a wolf can stand and have the moon behind it, in units above the lake. */
const crest = () => (moonAt().y - horizon()) / scale() - ORB + 13
const landUv = (at: vec2) => vec2(at.x / size.x, (at.y - horizon() + LOW) / (high() + LOW))
/** Rolling ground along a line, about -0.5 to 0.5. */
const roll = (x: number, row: number) => grain.sample(vec2(x, row), 0).x * 0.72 + grain.sample(vec2(x * 3.1, row + 0.31), 0).y * 0.28 - 0.5
/** The mountain's outline at one of the places where it is written down. */
const peak = (i: number) => {
  const row = BOOK.at(PEAK_AT + whole(i, 4))
  const k = mod(i + 0.5, 4)
  return k < 1 ? row.x : k < 2 ? row.y : k < 3 ? row.z : row.w
}
/** Its height above the lake, `far` from the right edge. */
const shoulder = (far: number) => {
  const at = clamp(far / 24, 0, 28.9)
  const i = floor(at)
  const line = mix(peak(i), peak(i + 1), at - i) * crest()
  const free = smoothstep(172, 230, far) * smoothstep(640, 560, far)
  const crag = abs(grain.sample(vec2(far / 520, 0.13), 0).y - 0.5) * 2
  const chips = grain.sample(vec2(far / 150, 0.77), 0).y - 0.5
  return line + (0.24 - crag) * 62 * free + chips * (5 + 15 * free) * smoothstep(660, 600, far)
}
/** Whether a fir stands at a place, 0 to 1: `x` along, `y` above its ground. */
const firs = (x: number, y: number, wide: number, tall: number, seed: number, soft: number) => {
  let sum = 0
  for (let o = -1; o < 2; o++) {
    const cell = floor(x / wide) + o
    const own = hash(cell * 7.31 + seed)
    const high1 = tall * (0.42 + 0.58 * own * own) * step(0.16, hash(cell * 3.7 + seed + 5.1))
    const from = x - (cell + 0.18 + 0.64 * hash(cell * 5.9 + seed + 2.2)) * wide
    const t = (y + 4) / max(high1, 1)
    // Tiers of drooping branches, no two alike.
    const tiers = 6 + 4 * hash(cell * 1.9 + seed)
    const side = from > 0 ? 0.43 : 0
    const tier = fract((1 - t) * tiers + side + 0.3 * sin(t * 17 + cell * 2.7 + side * 5))
    const half = high1 * (0.15 + 0.07 * hash(cell * 2.3 + seed + floor((1 - t) * tiers + side) * 1.7)) * (1.02 - t) * (0.36 + 0.84 * tier) + 0.45
    sum = max(sum, smoothstep(soft, -soft, abs(from) - half) * step(t, 1) * step(0, t))
  }
  return sum
}
/** How far the rock stands out at a place: slanting layers, broken again and again, with gullies washed into them from above. */
const rock = (x: number, y: number) => {
  const bend = noise(x / 74 + 3, y / 74 + 9, 61) - 0.5
  const along = x * 0.86 + y * 0.51
  const over = y * 0.86 - x * 0.51
  let sum = 0
  let part = 0.55
  let fine = 1
  for (let o = 0; o < 4; o++) {
    const n = noise((along / 62) * fine + bend * 1.6 + o * 7.7 + 11, (over / 19) * fine + bend * 2.6 + o * 3.1 + 40, 211)
    sum += part * (1 - abs(n * 2 - 1))
    part *= 0.56
    fine *= 2.07
  }
  const gully = noise((x + y * 0.42) / 23 + bend * 3 + 60, y / 88 + 5, 97)
  return sum + 0.5 * abs(gully * 2 - 1)
}
// How much of the sky the land hides, how deep it lies in mist, how much moonlight lies on its edges.
const land = buffer({ size: [2048, 512], once: true }, p => {
  const k = scale()
  const at = vec2(p.uv.x * size.x, p.uv.y * (high() + LOW) - LOW)
  const x = at.x / k
  const y = at.y / k
  const right = (size.x - at.x) / k
  const left = (at.x - 262) / k
  const soft = 0.75
  let cover = 0
  let mist = 1
  let rim = 0
  const lay = (ground: number, trees: number, deep: number, foot: number, lit: number) => {
    const c = max(smoothstep(-soft, soft, ground - y), trees)
    // Mist lies thickest where the slope meets the water.
    const thick = mix(deep, foot, exp(-max(y, 0) / max(ground * 0.42 + 9, 8)))
    cover = mix(cover, 1, c)
    mist = mix(mist, thick, c)
    rim = mix(rim, lit, c)
  }
  // A far range, almost sky.
  const far = 66 + 104 * roll(x / 1650 + 0.21, 0.63) + 34 * smoothstep(500, 900, x) * smoothstep(1500, 1000, x) + 22 * smoothstep(420, 60, x)
  lay(far, 0, 0.62, 0.94, 0)
  // One in front of it, with a fringe of woods.
  const mid = 34 + 92 * roll(x / 1100 + 0.57, 0.35) + 30 * smoothstep(620, 240, x)
  lay(mid, firs(x, y - mid, 9, 17, 3.1, soft), 0.36, 0.8, 0)
  // The mountain under the moon.
  const hill = shoulder(right)
  const lean = shoulder(right + 2.5) - shoulder(right - 2.5)
  const under = hill - y
  const edge = smoothstep(6, 0, under) * smoothstep(-5, 3, lean) * 0.7
  let lights = edge
  let tone = 0.12
  if (under > -2 && right < 660) {
    // What faces the moon shines a little, the more the closer it is to the top.
    const toMoon = normalize(vec2(right - 100, (moonAt().y - horizon()) / k - y))
    const plane = rock(x, y) - rock(x + toMoon.x * 3, y + toMoon.y * 3)
    lights = max(edge, smoothstep(0.04, 0.42, plane) * 0.34 * exp(-under / 120))
    tone = 0.075 + 0.17 * smoothstep(-0.3, 0.36, plane)
  }
  lay(hill, 0, tone, 0.72, lights)
  // Firs along its edge and down its slope, darker than the rock.
  for (let row = 0; row < 5; row++) {
    const deep = row < 0.5 ? 0 : 0.17 * row - 0.04
    const line = hill * (1 - deep) - (row < 0.5 ? 2 : 10) + (row < 0.5 ? 0 : 13 * sin(right * 0.021 + row * 2.1))
    const wood = firs(right + row * 5, y - line, 15 + row * 2, 40 + row * 7, 21.3 + row * 9.1, soft) * smoothstep(186, 214, right + row * 16) * smoothstep(6, 60, line) * step(right, 640)
    cover = max(cover, wood)
    mist = mix(mist, 0.045 + 0.02 * row + 0.5 * exp(-max(y, 0) / 26), wood)
    rim = mix(rim, 0, wood)
  }
  // A dark spit of land at the left, close by, with tall firs. Its foot lies below the far shore.
  const spit = (13 + 30 * roll(left / 420 + 0.12, 0.88)) * smoothstep(318, 190, left) + 14 * smoothstep(200, 40, left) - 11 * smoothstep(250, 330, left) - 4
  const bank = smoothstep(-soft, soft, y + 7 + 2.5 * sin(left * 0.05) + 9 * smoothstep(180, 330, left)) * step(left, 336)
  const near = max(smoothstep(-soft, soft, spit - y) * bank, max(firs(left + 400, y - spit + 3, 25, 132, 41.7, soft), firs(left + 411, y - spit + 3, 17, 88, 57.7, soft)) * smoothstep(262, 214, left) * step(0, y - spit + 6))
  cover = max(cover, near)
  mist = mix(mist, 0.03 + 0.2 * exp(-max(y + 6, 0) / 9), near)
  rim = mix(rim, 0, near)
  return vec4(cover, mist, clamp(rim, 0, 1), 1)
})


// ── What the lotus is made of, drawn once ───────────────────────────────────
/** The face of a leaf, 1 being its rim: its tone, how it is raised to either side, and where its veins are. */
const skin = buffer({ size: [512, 512], once: true, filter: 'mipmap' }, p => {
  const relief = (q: vec2) => {
    const r = length(q)
    const bend = noise(q.x * 3 + 7, q.y * 3 + 7, 61) - 0.5
    const lane = (atan(q.y, q.x) / (2 * PI) + 0.5 + bend * 0.012 * r) * 21
    const off = (fract(lane) - 0.5) * (r / 21) * 2 * PI
    // Every vein forks on its way to the rim.
    const fork = 0.062 * smoothstep(0.42, 1.05, r) * (0.7 + 0.6 * hash(floor(lane) * 1.7))
    const near = abs(abs(off) - fork)
    const wide = 0.0125 * (1.15 - 0.75 * r)
    const vein = exp((-near * near) / (wide * wide)) * smoothstep(0.03, 0.09, r)
    // Fine ones run across from vein to vein.
    const net = noise(q.x * 26 + bend * 4, q.y * 26 + 3, 127)
    const mesh = smoothstep(0.14, 0, abs(net - 0.5)) * 0.35
    return vec3(vein + mesh * 0.25, sin(min(near / 0.075, 1.57)) * 0.7 - vein * 0.2 + noise(q.x * 11, q.y * 11, 97) * 0.5, bend)
  }
  const q = vec2((p.uv * 2 - 1) * 1.06)
  const step1 = 2.4 / 512
  const here = relief(q)
  const slope = vec2(relief(vec2(q + vec2(step1, 0))).y - here.y, relief(vec2(q + vec2(0, step1))).y - here.y)
  const heart = smoothstep(0.075, 0.05, length(q))
  const tone = 0.62 + 0.36 * noise(q.x * 5 + 20, q.y * 5 + 20, 97) + 0.22 * (noise(q.x * 34, q.y * 34, 131) - 0.5) + 0.2 * heart
  return vec4(tone, clamp(slope.x * 1.1 + 0.5, 0, 1), clamp(slope.y * 1.1 + 0.5, 0, 1), max(here.x, heart * 0.8))
})
/** Small beads of water that stand on a leaf: which way each spot leans from its bead's middle, how far inside it is, and how wet the leaf must be for it to show. */
const dew = buffer({ size: [512, 512], once: true, wrap: 'repeat', filter: 'mipmap' }, p => {
  let best = vec4(0.5, 0.5, 0, 1)
  for (let l = 0; l < 2; l++) {
    const cells = l < 0.5 ? 26 : 13
    const g = vec2(p.uv * cells)
    const home = vec2(floor(g))
    for (let y = -1; y < 2; y++) {
      for (let x = -1; x < 2; x++) {
        const c = vec2(mod(home + vec2(x, y), cells))
        const key = c.x + c.y * 61.7 + l * 917.3
        const middle = vec2(home + vec2(x + 0.2 + 0.6 * hash(key), y + 0.2 + 0.6 * hash(key + 0.37)))
        const wide = 0.06 + 0.24 * pow(hash(key + 0.71), 2)
        const q = vec2((g - middle) / wide)
        const deep = 1 - length(q)
        if (deep > best.z && hash(key + 1.9) < 0.6) {
          best = vec4(q * 0.5 + 0.5, deep, hash(key + 2.7) * 0.9)
        }
      }
    }
  }
  return best
})


// ── The animals, modelled once ──────────────────────────────────────────────
// Reliefs: how far each spot stands out toward you, and from that, which way it faces. A frog that sits, the
// same in a leap, a wolf without its head, and that head. Each has a square of its own, 128 units wide.
const merge = (a: number, b: number, soft: number) => {
  const h = clamp(0.5 + (0.5 * (a - b)) / soft, 0, 1)
  return mix(b, a, h) + soft * h * (1 - h)
}
const dome = (s: number) => (s > 0 ? sqrt(s) : 3 * s)
/** A round body: its middle, half its size, and how far its middle stands out. */
const ball = (q: vec2, x: number, y: number, rx: number, ry: number, rz: number, z: number) => {
  const a = vec2((q.x - x) / rx, (q.y - y) / ry)
  return z + rz * dome(1 - dot(a, a))
}
/** A limb from a to b that gets thinner. */
const limb = (q: vec2, ax: number, ay: number, bx: number, by: number, ra: number, rb: number, z: number) => {
  const go = vec2(bx - ax, by - ay)
  const t = clamp(((q.x - ax) * go.x + (q.y - ay) * go.y) / dot(go, go), 0, 1)
  const off = vec2(q.x - ax - go.x * t, q.y - ay - go.y * t)
  const r = mix(ra, rb, t)
  return z + r * dome(1 - dot(off, off) / (r * r))
}
/** A hand or foot of a frog: three long toes with round tips. */
const toes = (q: vec2, x: number, y: number, long: number, z: number) => {
  let high1 = -99
  for (let i = -1; i < 2; i++) {
    const turn1 = -1.35 + i * 0.62
    const tip = vec2(x + cos(turn1) * long * 1.25, y + sin(turn1) * long * 0.62)
    high1 = max(high1, max(limb(q, x, y, tip.x, tip.y, 2.4, 1.5, z), ball(q, tip.x, tip.y, 3, 2.5, 2.6, z)))
  }
  return high1
}
const kin = buffer({ size: [1024, 256], once: true, filter: 'mipmap' }, p => {
  const cell = floor(p.uv.x * 4)
  const q0 = vec2((fract(p.uv.x * 4) - 0.5) * 128, (p.uv.y - 0.5) * 128)
  const rough = noise(q0.x / 5 + 40, q0.y / 5 + 40, 97) - 0.5
  const fine = noise(q0.x / 1.9 + 90, q0.y / 1.9 + 90, 197) - 0.5
  let high1 = -99
  let pale = 0
  if (cell < 0.5) {
    // It is the same on both sides, nearly.
    const q = vec2(abs(q0.x), q0.y + 6)
    const body = merge(ball(q, 0, -10, 33, 29, 24, 0), ball(q, 0, 15, 32, 18, 25, 6), 7)
    const brow = merge(body, ball(q, 19, 27, 13, 11, 13, 9), 5)
    const eye = ball(q, 20, 30, 10.5, 10.5, 12, 13)
    const arm = merge(limb(q, 21, -6, 33, -25, 9, 6.5, 15), limb(q, 33, -25, 24, -42, 6.5, 4.6, 17), 3)
    const thigh = merge(ball(q, 38, -20, 17, 19, 14, 1), limb(q, 47, -14, 41, -41, 8, 5.5, 6), 4)
    const feet = max(toes(q, 23, -43, 12, 17), toes(q, 47, -42, 13, 7))
    const lip = 6 + 6.5 * (q.x / 27) * (q.x / 27)
    const skin1 = brow - 2.6 * exp(-(q.y - lip) * (q.y - lip) * 0.7) * smoothstep(30, 24, q.x)
    high1 = max(max(merge(skin1, arm, 2.5), thigh), max(feet, eye))
    pale = smoothstep(lip + 1.5, lip - 3, q.y + rough * 5) * smoothstep(25, 17, q.x + rough * 6) * step(max(max(arm, thigh), feet), skin1)
    high1 += (rough * 1.3 + fine * 0.8) * (1 - pale) * step(eye, high1 - 0.1)
  } else if (cell < 1.5) {
    // Leaping to the left, legs stretched out behind.
    const q = q0
    const trunk = merge(limb(q, -20, 12, 14, -3, 15, 11, 0), ball(q, -30, 17, 17, 12.5, 14, 2), 6)
    const near = merge(limb(q, 14, -4, 35, -11, 9.5, 6.5, 8), limb(q, 35, -11, 50, -25, 5.6, 3.6, 8), 3)
    const other = merge(limb(q, 13, 1, 36, 1, 8, 5.5, -7), limb(q, 36, 1, 53, -9, 5, 3.4, -7), 3)
    const foot = max(limb(q, 50, -25, 60, -38, 3.2, 1.6, 8), limb(q, 53, -9, 62, -20, 3, 1.5, -7))
    const arms = merge(limb(q, -16, 3, -30, -10, 5.6, 4, 9), limb(q, -30, -10, -43, -7, 3.8, 2.4, 9), 2)
    const eye = ball(q, -33, 27, 7.5, 7.5, 9, 8)
    high1 = max(max(merge(trunk, near, 3), other), max(max(foot, arms), eye))
    pale = smoothstep(8, 2, q.y + q.x * 0.36 + rough * 4) * step(max(near, max(arms, foot)), trunk) * step(other, trunk)
    high1 += rough * 1.6 * step(eye, high1 - 0.1)
  } else if (cell < 2.5) {
    // Its coat makes the outline rough.
    const q = vec2(q0 + vec2(rough * 5 + fine * 2.4, rough * 4))
    const back1 = merge(ball(q, 19, -26, 23, 25, 14, 0), limb(q, 13, -10, -7, 24, 20, 14, 2), 8)
    const chest = merge(back1, ball(q, -10, 9, 13, 21, 12, 5), 5)
    const legs = max(max(limb(q, -13, -4, -16, -46, 7, 4, 8), limb(q, -3, -6, -5, -46, 6.6, 4, 2)), max(ball(q, -19, -47, 6.5, 3.6, 4, 8), ball(q, -8, -47, 6, 3.4, 4, 2)))
    const tail = merge(limb(q, 33, -39, 48, -46, 7, 7.5, 0), limb(q, 48, -46, 60, -42, 7, 2, 0), 4)
    high1 = max(max(merge(chest, legs, 4), tail), merge(limb(q, -5, 20, -8, 42, 16, 11.5, 4), ball(q, 34, -44, 12, 6, 5, 3), 1))
  } else {
    // Its head turns on the neck, at the middle of its square.
    const q = vec2(q0 + vec2(rough * 2.4 + fine, rough * 2.4))
    const skull = merge(ball(q, -3, 5, 13.5, 11.5, 10, 0), limb(q, -10, 3, -30, -2.5, 7.6, 3.6, 2), 5)
    const jaw = limb(q, -8, -3, -25, -10, 5, 2.4, 1)
    const ears = max(limb(q, 4, 11, 9, 26, 5.6, 0.8, -2), limb(q, -4, 12, -2, 26, 5, 0.8, 3))
    // The back of its neck goes with it, but nothing that would swing out before its chest.
    const nape = limb(q, 2, 3, 8, -7, 11, 10, -2)
    high1 = max(merge(merge(skull, jaw, 2), ears, 2), nape)
  }
  // How it leans, from how high its neighbours are: four texels to two units.
  const lean = vec2(vec2(dx(high1), dy(high1)) * -1.7)
  const n = vec2(lean / sqrt(dot(lean, lean) + 1))
  const cover = smoothstep(-14, -9, high1)
  return vec4(clamp(n * 0.5 + 0.5, 0, 1), pale, cover)
})


// ── What happens ────────────────────────────────────────────────────────────
// One texel each. 0 the hand that holds the umbrella: its eased place, whether it is there, how many
// presses there have been. 1 how fast it moves (eased), seconds since it last did, and whether it is over
// the app. 2 a clock that comes round after DAY seconds, how far the hand has gone over the water, which
// ring of its wake comes next, and whether it comes now. 3 seconds the moon stays clear after a press on
// it, how clear it is, how hard it rains. 4 to 6 the last three presses: where, seconds since, and what
// they hit, as `whatIs` tells it.
const DAY = 512
const WAKE = 14
const UMBRELLA = vec2(84, 50)
/** Where the middle of the umbrella's rim is. */
const canopy = () => vec2(mind(0).xy + vec2(0, 34) * scale())
/** How much of the umbrella there is. */
const isOpen = () => mind(0).z * shown()
const clock = () => mind(2).x
/** A thing that comes round again and again, every `long` seconds or so: how often it has, and how far it is now, 0 to 1. */
const beat = (i: number, long: number) => {
  const at = (clock() / DAY) * floor(DAY / long) + hash(i * 3.17 + 0.7)
  return vec2(floor(at), fract(at))
}
/** How far it is blown aside for each point it falls. */
const slant = () => 0.075 + 0.045 * sin((clock() / DAY) * 2 * PI * 9) + 0.03 * sin((clock() / DAY) * 2 * PI * 23 + 1)
/** What lies at a place: 1 water, 2 sky, 3 the moon, 4 a leaf or a flower, 5 the frog or the wolf. */
const whatIs = (at: vec2) => {
  const isUnder = frog(0).y > 2.5 && frog(0).z >= 1
  const isKin = (!isUnder && length(vec2(at - frog(1).xy)) < 40 * scale()) || length(vec2(at - wolfFoot() - vec2(0, 20 * scale()))) < 32 * scale()
  let isPlant = false
  for (let i = 0; i < LEAVES; i++) {
    const gap = vec2((at - leafAt(i)) / leafWide(i))
    isPlant = isPlant || length(vec2(gap.x, gap.y / 0.68)) < 1
  }
  for (let f = 0; f < BLOOMS; f++) {
    isPlant = isPlant || length(vec2(at - bloomAt(f) - vec2(0, bloomWide(f) * 0.25))) < bloomWide(f) * 0.95
  }
  return isKin ? 5 : isPlant ? 4 : length(vec2(at - moonAt())) < ORB * scale() ? 3 : at.y < horizon() - 4 ? 1 : 2
}

const minding = (i: number) => {
  const now = tick()
  const me = mind(i)
  const hand = mind(0)
  const way = mind(1)
  let place = vec2(hand.xy)
  let there = 0
  let over = way.w
  let presses = hand.w
  let pace = vec2(0)
  let pressed = vec4(0)
  let isNew = false
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    if (q.gone <= 0 && q.down < 0.5) {
      there = 1
      isNew = isNew || q.age <= 0
      over = q.over
      place = hand.z < 0.02 ? q.at : vec2(mix(place, q.at, 1 - exp(-now * 16)))
      pace = vec2(((q.at - q.was) * step(0.0001, q.age)) / max(now, 0.004))
    }
    if (q.down > 0.5 && q.age <= 0) {
      presses = mod(presses + 1, 12)
      pressed = vec4(q.at, 1, q.over)
    }
  }
  // The frog dives with a splash like that of a press.
  const isDive = dives()
  if (isDive) {
    presses = mod(presses + 1, 12)
    pressed = vec4(frog(1).xy, 1, 0)
  }
  if (first) {
    return i === 2 ? vec4(3, 0, 0, 0) : i > 3.5 ? vec4(0, 0, 99, 0) : i === 1 ? vec4(0, 0, 99, 0) : vec4(0)
  }
  if (i < 0.5) {
    // The app forgets a pointer that rests. The umbrella stays for a while, and is folded when you read on.
    const edge = min(min(place.x, size.x - place.x), min(place.y, size.y - place.y))
    const stays = there > 0.5 ? step(way.z, 24) : step(way.z, 24) * step(12, edge) * step(0.05, hand.z)
    return kept(vec4(place, clamp(mix(hand.z, stays, 1 - exp(-now * (stays > hand.z ? 5 : 1.6))), 0, 1), presses))
  }
  if (i < 1.5) {
    const moved = length(pace)
    return kept(vec4(mix(way.xy, vec2(clamp(pace.x, -2600, 2600), clamp(pace.y, -2600, 2600)), 1 - exp(-now * 9)), moved > 12 || isNew ? 0 : min(way.z + now, 99), over))
  }
  if (i < 2.5) {
    const isOver = place.y < horizon() - 8 && there > 0.5
    const gone = me.y + (isOver ? length(vec2(place - hand.xy)) : 0)
    const comes = gone > 26 * scale()
    return kept(vec4(mod(me.x + now, DAY), comes ? 0 : gone, comes ? mod(me.z + 1, WAKE) : me.z, comes ? 1 : 0))
  }
  if (i < 3.5) {
    const hit = pressed.z > 0.5 && abs(whatIs(vec2(pressed.xy)) - 3) < 0.5
    const clear = hit ? 11 : max(me.x - now, 0)
    const falls = (0.72 + 0.28 * wave(me.w * 0.06)) * (1 - 0.62 * me.y)
    return kept(vec4(clear, mix(me.y, step(0.5, clear), 1 - exp(-now * 1.1)), mix(me.z, falls, 1 - exp(-now * 2)), mod(me.w + now, DAY)))
  }
  if (i < 6.5) {
    const isMine = pressed.z > 0.5 && abs(mod(presses, 3) - (i - 4)) < 0.5
    return isMine ? vec4(pressed.xy, 0, (isDive ? 1 : whatIs(vec2(pressed.xy))) + 0.5 * pressed.w) : kept(vec4(me.xy, min(me.z + now, 99), me.w))
  }
  return vec4(0)
}

// Rings that something made: 14 of the hand's wake, then those of presses, then guests'. Where on the lake,
// seconds since, how hard.
const RINGS = 24
const spreading = (i: number) => {
  const me = rings(i)
  const now = tick()
  if (first) {
    return vec4(0, 1000, 99, 0)
  }
  if (i < WAKE - 0.5) {
    const run = mind(2)
    if (run.w > 0.5 && abs(run.z - i) < 0.5) {
      const hand = mind(0)
      const way = mind(1)
      return kept(vec4(onLake(vec2(hand.xy)).xy, 0, min(length(vec2(way.xy)) / 900, 1) * 0.8 * shown()))
    }
  } else if (i < WAKE + 2.5) {
    const hit = mind(4 + i - WAKE)
    if (hit.z <= 0 && hit.w < 1.9) {
      return kept(vec4(onLake(vec2(hit.xy)).xy, 0, (hit.w > 1.2 ? 1.5 : 2.6) * shown()))
    }
  } else if (i < WAKE + 2.5 + LEAVES) {
    // Under a leaf that pours, one after the other.
    const j = i - WAKE - 3
    const pours = pond(j, 2)
    if (pours.y > 0.2 && me.z > 0.4) {
      const from = lip(j)
      const foot = BOOK.at(LEAF_AT + j).w * scale()
      const at = vec2(from.x + pours.z * 26 * sqrt(max(from.y - foot, 20) / 450), foot)
      return kept(vec4(onLake(at).xy, 0, (0.5 + 0.9 * pours.y) * shown()))
    }
  } else if (me.z > 1) {
    // Where a petal comes down.
    for (let j = 0; j < LOOSE; j++) {
      const a = petal(j, 0)
      if (abs(mod(j, 2) - (i - WAKE - 3 - LEAVES)) < 0.5 && a.y <= petal(j, 1).w + 0.5 && a.w < -22 && leafUnder(vec2(a.xy)) < 0) {
        return kept(vec4(onLake(vec2(a.xy)).xy, 0, 0.8 * shown()))
      }
    }
  }
  return kept(vec4(me.xy, min(me.z + now, 99), me.w))
}


// ── The storm ───────────────────────────────────────────────────────────────
/** How bright a strike is at its age. It comes in two or three strokes, each gone in a blink: `long`
 *  says how long one lasts. Never more than three, as quick flashes are hard on the eyes. */
const strokes = (age: number, seed: number, long: number) => {
  const second = 0.11 + 0.1 * hash(seed + 2.1)
  const third = second + 0.13 + 0.16 * hash(seed + 2.3)
  const again = (0.45 + 0.45 * hash(seed + 2.5)) * step(second, age) * exp(-max(age - second, 0) / long)
  const once = (0.3 + 0.4 * hash(seed + 2.7)) * step(0.45, hash(seed + 2.9)) * step(third, age) * exp(-max(age - third, 0) / long)
  // Some are further off than others.
  return min(0.9 * exp(-age / long) + again + once + 0.1 * exp(-age / 0.28), 1) * (0.74 + 0.26 * hash(seed + 3.1))
}
/** A line with corners, the first of them wide apart and each next kind half as wide: how far aside
 *  it is at `t`, from 0 where it starts. */
const jagged = (t: number, seed: number, kinds: number) => {
  let sum = 0
  let part = 1
  let steps = 4
  for (let o = 0; o < kinds; o++) {
    const x = t * steps
    const n = floor(x) + seed * 83.1 + o * 19.7
    sum += part * (mix(hash(n), hash(n + 1), fract(x)) - 0.5)
    part *= 0.6
    steps *= 2
  }
  return sum * min(t * 12, 1)
}
/** Where a bolt comes down: on the far water. */
const ground = () => horizon() - 7 * scale()
/** How far a bolt runs, from where it leaves its cloud. */
const reach = (place: vec4) => max(place.y - ground(), 40)
/** How far aside of its straight way a bolt is, `down` of the way. */
const stray = (place: vec4, seed: number, down: number, kinds: number) => jagged(down, seed, kinds) * 0.15 * reach(place) * mix(1, 0.75, down)
// Four texels. The seconds until the next strike, the age of the last one, a number from 0 to 1 that all
// else about it follows from, and luck: gathered from the times between frames, which are never quite the
// same, so no two nights are alike. Then where it leaves its cloud, where it comes down, and whether it
// shows itself or only lights the clouds from inside. Then the same for those who draw its light, with how
// bright it is: below 0 where there is no bolt to see. Last where a press called one: it comes as soon as
// two are not too close, since quick flashes are hard on the eyes.
const REST = 1.6
const brewing = (i: number) => {
  const last = storm(0)
  const now = tick()
  const luck = fract(last.w * 7.31 + now * 971.7)
  let wait = last.x - now
  let age = last.y > 94 ? 95 : min(last.y + now, 90)
  let seed = last.z
  let place = storm(1)
  let call = storm(3)
  const k = scale()
  if (first) {
    return i < 0.5 ? vec4(3, 95, 0, 0) : vec4(0)
  }
  for (const q of pointers) {
    if (q.down > 0.5 && q.age <= 0 && real(q.at, q.at) && whatIs(q.at) === 2) {
      call = vec4(q.at, 1, q.over)
    }
  }
  if (call.z > 0.5 && age > REST) {
    wait = 0
  }
  if (wait <= 0) {
    if (last.y > 94 && call.z < 0.5) {
      // Luck has gathered by now: it says when the first one comes.
      wait = 2 + 5 * luck
      age = 90
    } else {
      seed = luck
      age = 0
      // Mostly many seconds apart, now and then two close together.
      const far = hash(seed + 0.21)
      wait = hash(seed + 0.43) < 0.16 ? 1.7 + 1.5 * far : 8 + 32 * far * far
      // It comes down beside the words where there is room, and not across the moon.
      const box = prompt()
      const isNamed = box.z > 0.01
      const left = isNamed ? box.x * size.x : size.x * 0.5
      const right = isNamed ? box.z * size.x : size.x * 0.5
      const lean = isNamed ? left + right - size.x : 0
      const from = max(lean, 0)
      const to = size.x + min(lean, 0)
      const across = 0.18 + 0.64 * hash(seed + 0.61)
      const isBolt = last.y > 89 || hash(seed + 0.93) < 0.64
      let x = mix(from, to, across)
      if (max(left - from, to - right) > 90) {
        const isRight = left - from < 90 || (to - right > 90 && hash(seed + 0.77) < 0.35)
        x = isRight ? mix(right, to, across) : mix(from, left, across)
      }
      const high1 = min(size.y * (isBolt ? 0.74 + 0.16 * hash(seed + 1.13) : 0.6 + 0.3 * hash(seed + 1.13)), 1100)
      place = vec4(x, x > size.x - 290 * k ? min(high1, size.y - 320 * k) : high1, x + (hash(seed + 1.31) - 0.5) * 130 * k, isBolt ? 1 : 0)
      if (call.z > 0.5) {
        // One that was called goes right through the place it was called to. Over the app it stays in the clouds.
        const y = clamp(call.y + (110 + 120 * hash(seed + 1.7)) * k, call.y + 40 * k, size.y - 46 * k)
        const slip = (hash(seed + 1.31) - 0.5) * 90 * k
        const down = (y - call.y) / max(y - ground(), 40)
        const start = call.x - slip * down - stray(vec4(0, y, 0, 0), seed, down, 5)
        place = vec4(start, y, start + slip, call.w > 0.5 ? 0 : 1)
        call = vec4(0)
      }
    }
  }
  if (i > 2.5) {
    return kept(call)
  }
  if (i > 1.5) {
    return kept(vec4(place.xyz, place.w > 0.5 ? strokes(age, seed, 0.085) : -0.85 * strokes(age, seed, 0.15)))
  }
  return kept(i < 0.5 ? vec4(wait, age, seed, luck) : place)
}
/** How bright the storm lights the land and all on the lake now. */
const flash = () => {
  const strike = storm(2)
  return abs(strike.w) * (strike.w > 0 ? 1 : 0.6) * shown()
}

// Drawn in pieces of eight short lines each, so that all of it is equally fine: eight pieces run
// from the cloud to the lake, two make each limb, and the rest are twigs on the limbs.
const PIECES = 28
/** How broad and bright a piece is: 1 for the trunk, less for its limbs and least for the twigs. */
const rank = (i: number) => (i < 7.5 ? 1 : i < 19.5 ? 0.5 : 0.3)
// Where each piece runs, with one spot more at either end to see its direction. Then how bright it
// is there, dimmed by words in front.
const running = (at0: number, i: number) => {
  const place = storm(2)
  if (place.w < 0.01) {
    return vec4(0)
  }
  const last = storm(0)
  const age = last.y
  const seed = last.z
  const spot = (at0 - 1) / 8
  const long = reach(place)
  const way = vec2(place.z - place.x, -long)
  const trunk = (u: number) => vec2(place.xy + way * u + vec2(stray(place, seed, u, 5), 0))
  const done = (at: vec2, light: number) => vec4(at, light * rank(i) * (1 - 0.84 * words(at)) * shown(), 1)
  if (i < 7.5) {
    // It comes out of its cloud slowly.
    const t = (i + spot) / 8
    return done(trunk(t), strokes(age, seed, 0.07) * smoothstep(0, 0.16, t) * (0.75 + 0.5 * wave(t * 9 + seed * 40)))
  }
  const isTwig = i > 19.5
  const k = isTwig ? mod(i - 20, 6) : floor((i - 8 + 0.5) / 2)
  const own = hash(seed * 31.7 + k * 5.3)
  const side = mod(k, 2) * 2 - 1
  const from = 0.1 + 0.1 * k + 0.09 * hash(seed * 23.3 + k * 7.7)
  const dir = turned(vec2(way / long), side * (0.4 + 0.55 * own))
  const limb = long * (1 - 0.8 * from) * (0.16 + 0.36 * hash(seed * 17.9 + k * 3.1))
  const bent = (u: number) => vec2(trunk(from) + dir * u * limb + vec2(-dir.y, dir.x) * jagged(u, own, 4) * limb * 0.16)
  // The limbs light up in the first stroke only: the next ones go down the trunk alone.
  const lit = exp(-age / 0.08) * step(0.14, own)
  if (!isTwig) {
    const t = (mod(i, 2) + spot) / 2
    return done(bent(t), lit * smoothstep(1, 0.3, t))
  }
  const other = hash(seed * 41.3 + i * 2.9)
  const fork = turned(dir, (hash(i * 3.3 + seed * 9.1) < 0.7 ? -side : side) * (0.3 + 0.5 * other))
  const twig = limb * (0.2 + 0.3 * hash(seed * 13.7 + i * 4.3))
  return done(vec2(bent(0.2 + 0.5 * other) + fork * spot * twig + vec2(-fork.y, fork.x) * jagged(spot, other, 3) * twig * 0.18), lit * smoothstep(1, 0.2, spot))
}
/** The bolt, then its trunk once more in the lake, where the waves draw it long and break it up. */
const bolt = shapes(
  { count: 18, instances: PIECES + 8, cover: 0.12, draw: 'strip', blend: 'add' },
  (vertex, n) => {
    const isMirror = n > PIECES - 0.5
    const i = isMirror ? n - PIECES : n
    const k = floor(vertex / 2)
    const at = path(k + 1, i)
    if (at.z < 0.002) {
      return { hide: true }
    }
    const run = vec2(path(k + 2, i).xy - path(k, i).xy)
    const wide = (1.8 + 3.4 * rank(i)) * scale() * (isMirror ? 2.6 : 1)
    const aside = (mod(vertex, 2) * 2 - 1) * wide
    let spot = vec2(at.xy + (vec2(-run.y, run.x) / max(length(run), 0.01)) * aside)
    if (isMirror) {
      const below = (at.y - ground()) * 0.62 + 5
      spot = vec2(at.x + aside + sin(below * 0.23 + time * 7 + i) * min(below * 0.05, 9), ground() - below)
    }
    return {
      at: (spot / size) * 2 - 1,
      a: vec4(aside, at.z * (isMirror ? 0.3 : 1), max((0.4 + 0.75 * rank(i)) * scale() * (isMirror ? 3.4 : 1), 0.6 * px), wide),
    }
  },
  s => {
    const far = abs(s.a.x)
    const core = exp((-far * far) / (s.a.z * s.a.z))
    const halo = exp(-far / 2) * smoothstep(s.a.w, s.a.w * 0.4, far)
    return vec4(vec3((vec3(0.95, 0.92, 1) * core + vec3(0.3, 0.24, 0.5) * halo) * s.a.y), 0)
  },
)


// ── The lotus leaves ────────────────────────────────────────────────────────
// Each holds the rain in its hollow. The water rolls where the leaf leans, its weight leans the leaf
// further, and when there is too much of it the leaf tips and pours it into the lake.
const LEAVES = 5
const PADS = 8
const BLOOMS = 4
/** Large leaves are smaller where there is little room beside the words. */
const room = () => {
  const box = prompt()
  return box.z > 0.01 ? mix(0.66, 1, smoothstep(60, 200, (size.x - box.z * size.x) / scale())) : 1
}
const fromSide = (across: number, up: number) => vec2(across > 0 ? size.x - across * scale() : fromLeft(-across), up * scale())
/** Where a large leaf's middle is, swaying on its stalk. */
const leafAt = (i: number) => {
  const own = BOOK.at(LEAF_AT + i)
  const tilt = pond(i, 0).xy
  const breath = vec2(sin(time * (0.5 + 0.07 * i) + i * 2), 0.4 * sin(time * (0.66 + 0.05 * i) + i)) * 2.4
  return vec2(fromSide(own.x, own.y) + (breath * shown() + tilt * vec2(own.z * 0.3, own.z * 0.12) + vec2(0, -7 * pond(i, 2).x)) * scale())
}
const leafWide = (i: number) => BOOK.at(LEAF_AT + i).z * scale() * room()
/** Which large leaf lies under a place, or -1. */
const leafUnder = (at: vec2) => {
  let found = -1
  for (let i = 0; i < LEAVES; i++) {
    const gap = vec2((at - leafAt(i)) / leafWide(i))
    found = length(vec2(gap.x, gap.y / 0.62)) < 0.93 ? i : found
  }
  return found
}
/** Which way its face looks now: to the right, up, and toward you. */
const leafFace = (i: number) => {
  const own = BOOK.at(LEAF_AT + LEAVES + i)
  const tilt = pond(i, 0).xy
  const lean = clamp(own.y - tilt.y * 0.8, 0.4, 1.25)
  return normalize(vec3(own.x + tilt.x * 0.8, cos(lean), sin(lean)))
}
/** How a leaf is hollowed at a place on it, and how steep that is to either side. */
const hollow = (q: vec2, own: number, deep: number) => {
  const z2 = vec2(q.x * q.x - q.y * q.y, 2 * q.x * q.y)
  const z3 = vec2(z2.x * q.x - z2.y * q.y, z2.x * q.y + z2.y * q.x)
  const z4 = vec2(z2.x * z2.x - z2.y * z2.y, 2 * z2.x * z2.y)
  const z5 = vec2(z4.x * q.x - z4.y * q.y, z4.x * q.y + z4.y * q.x)
  // Its rim runs in waves, three wide ones and five lesser.
  const a = vec2(vec2(cos(own * 2.3), sin(own * 2.3)) * 0.055)
  const b = vec2(vec2(cos(own * 4.1), sin(own * 4.1)) * 0.032)
  const high1 = deep * dot(q, q) + a.x * z3.x - a.y * z3.y + b.x * z5.x - b.y * z5.y
  return vec4(
    high1,
    2 * deep * q.x + 3 * (a.x * z2.x - a.y * z2.y) + 5 * (b.x * z4.x - b.y * z4.y),
    2 * deep * q.y - 3 * (a.x * z2.y + a.y * z2.x) - 5 * (b.x * z4.y + b.y * z4.x),
    1 + 0.9 * (b.x * z5.x - b.y * z5.y) - 0.5 * (a.x * z3.y + a.y * z3.x),
  )
}
// Three texels a leaf. How it leans (across and away) and how fast that changes; where its water lies and
// how fast it rolls; how much there is, how hard it pours, and where over the rim.
const pooling = (i: number, row: number) => {
  const now = tick()
  const sway = pond(i, 0)
  const pool = pond(i, 1)
  const full = pond(i, 2)
  const own = hash(i * 3.3 + 0.2)
  if (first) {
    return row < 0.5 ? vec4(0) : row < 1.5 ? vec4(0, -0.12, 0, 0) : vec4(0.3 + 0.4 * own, 0, 0, -1)
  }
  let push = vec2(0)
  const wide = leafWide(i)
  const face = leafFace(i)
  for (const q of pointers) {
    if (!real(q.at, q.was) || q.gone > 0) {
      continue
    }
    const gap = vec2((q.at - leafAt(i)) / wide)
    const on = vec2(gap.x, gap.y / max(face.z, 0.3))
    const inside = smoothstep(1.2, 0.85, length(on))
    const way = vec2(on / max(length(on), 0.35) + vec2(0, -0.5))
    if (q.down > 0.5 && q.age <= 0) {
      push = vec2(push + way * inside * mix(4.4, 2.6, q.over))
    } else if (q.down < 0.5) {
      push = vec2(push + way * inside * min(length(vec2(q.at - q.was)) / (90 * scale()), 0.5) * step(0.0001, q.age))
    }
    // A stone in the lake rocks every leaf a little.
    if (q.down > 0.5 && q.age <= 0 && whatIs(q.at) < 1.5) {
      push = vec2(push + vec2(sign(-gap.x), 0.6) * 0.8 * exp(-length(gap) * 0.45))
    }
  }
  push = vec2(push + (vec2(hash(i + time), hash(i * 2.1 + time * 1.31)) - 0.5) * now * 3)
  // The frog has some weight, and more when it lands or leaves.
  const guest = frog(0)
  const seat = guest.y < 0.5 ? 4 : guest.y < 1.5 ? 1 : guest.y < 2.5 ? 0 : -1
  const isSeat = abs(seat - i) < 0.5 && guest.z >= 1 ? 1 : 0
  const side = seat > 3.5 ? vec2(-0.75, 0.3) : vec2(-0.3, 0.3)
  if (isSeat > 0.5 && guest.w <= 0) {
    push = vec2(push + side * 2.9)
  }
  const load = vec2(pool.xy * full.x * 0.5 + vec2((own - 0.5) * 0.05, -0.045) + side * 0.09 * isSeat)
  const go = vec2((sway.zw + (load - sway.xy) * now * 26) * exp(-now * 2.3) + push)
  const lean = vec2(sway.xy + go * now)
  const most = max(length(lean) / 0.72, 1)
  if (row < 0.5) {
    return kept(vec4(lean / most, go / most))
  }
  let run = vec2((pool.zw + (lean * 48 - pool.xy * 22) * now) * exp(-now * 1.7))
  let at = vec2(pool.xy + run * now)
  const far = length(at)
  if (far > 0.9) {
    at = vec2((at / far) * 0.9)
    run = vec2(run * 0.7)
  }
  if (row < 1.5) {
    return kept(vec4(at, run))
  }
  const pours = smoothstep(0.78, 0.9, far) * step(0.02, full.x)
  const mass = clamp(full.x + now * (0.014 + 0.012 * own) * mind(3).z - pours * now * (0.25 + 0.75 * full.x), 0, 1)
  const strong = mix(full.y, pours * smoothstep(0, 0.12, full.x), 1 - exp(-now * (pours > full.y ? 14 : 5)))
  return kept(vec4(mass, strong, pours > 0.05 ? at / max(far, 0.01) : full.zw))
}
/** The two ways along a face that looks to `n`. */
const alongOf = (n: vec3) => normalize(vec3(1 - n.x * n.x, -n.x * n.y, -n.x * n.z))
const acrossOf = (n: vec3, u: vec3) => vec3(n.y * u.z - n.z * u.y, n.z * u.x - n.x * u.z, n.x * u.y - n.y * u.x)
/** How a leaf's rim runs. Those that lie on the water have a number of their own. */
const waves = (i: number) => (i > LEAVES - 0.5 ? i * 1.7 : BOOK.at(LEAF_AT + LEAVES + i).z)
/** Where the water runs over a leaf's rim, in points. */
const lip = (i: number) => {
  const n = leafFace(i)
  const u = alongOf(n)
  const v = acrossOf(n, u)
  const q = vec2(pond(i, 2).zw * 0.99)
  const high1 = hollow(q, waves(i), 0.2).x
  return vec2(leafAt(i) + (u.xy * q.x + v.xy * q.y + n.xy * high1) * leafWide(i))
}
/** Where the moonlight comes from at a place: from behind, over the right shoulder of the mountain. */
const moonFrom = (at: vec2) => normalize(vec3((moonAt() - at) / (640 * scale()), -0.5))
const LEAFY = vec3(0.12, 0.2, 0.21)
const VEIL = vec3(0.075, 0.19, 0.15)
const NIGHT = vec3(0.034, 0.026, 0.075)
const leaves = shapes(
  { count: 4, instances: PADS + LEAVES, cover: 0.29, draw: 'strip' },
  (vertex, n0) => {
    const k = scale()
    const isPad = n0 < PADS - 0.5
    const i = isPad ? n0 : n0 - PADS
    const pad = BOOK.at(PAD_AT + i)
    const place = vec2(pad.x * size.x, horizon() * (1 - pad.y))
    const rocks = swell.sample(vec2(place.x / size.x, place.y / horizon()), 0).xy
    const flat = flatness(pad.y)
    const face = isPad ? normalize(vec3(rocks.x * 0.5, 1, flat + 0.03 + rocks.y * 0.35)) : leafFace(i)
    const at = isPad ? place : leafAt(i)
    const wide = isPad ? pad.z * pad.y * k * 1.25 : leafWide(i)
    const deep = isPad ? 0.03 : 0.2
    const corner = vec2(mod(vertex, 2), floor(vertex / 2))
    // As large as it can look: a disc that leans, its rim a bit higher or lower than the rest.
    const broad = 1.06 * sqrt(1 - face.x * face.x) + 0.02
    const tall = 1.06 * sqrt(1 - face.y * face.y) + 0.02
    const least = isPad ? 0 : deep - 0.1
    const most = isPad ? deep : deep + 0.12
    const spot = vec2(
      mix(min(face.x * least, face.x * most) - broad, max(face.x * least, face.x * most) + broad, corner.x),
      mix(face.y * least - tall, face.y * most + tall, corner.y),
    )
    return {
      at: vec2(((at + spot * wide) / size) * 2 - 1),
      a: vec4(spot, (isPad ? n0 + LEAVES : i) + (isPad ? 0.12 : pond(i, 2).x) * 0.9, words(at)),
      b: vec4(face.xy, isPad ? vec2(pad.w, 0) : pond(i, 1).xy),
      hide: shown() < 0.01,
    }
  },
  s => {
    const k = scale()
    const i = floor(s.a.z)
    const mass = (s.a.z - i) / 0.9
    const isPad = i > LEAVES - 0.5
    const n = vec3(s.b.xy, sqrt(max(1 - dot(s.b.xy, s.b.xy), 0.0004)))
    const u = alongOf(n)
    const v = acrossOf(n, u)
    const deep = isPad ? 0.03 : 0.2
    // Where on the leaf you look: found in a few steps, as it is hollow.
    const run = waves(i)
    const lift = isPad ? 0.25 : 1
    let q = vec2(0)
    let own = vec4(0, 0, 0, 1)
    let miss = vec2(0)
    for (let turn1 = 0; turn1 < 5; turn1++) {
      miss = vec2(s.a.xy - u.xy * q.x - v.xy * q.y - n.xy * own.x * lift)
      if (turn1 > 3.5) {
        break
      }
      const a = vec2(u.xy + n.xy * own.y * lift)
      const b = vec2(v.xy + n.xy * own.z * lift)
      const area = max(a.x * b.y - b.x * a.y, 0.16)
      q = vec2(clamp(q + vec2(miss.x * b.y - b.x * miss.y, a.x * miss.y - miss.x * a.y) / area, -1.3, 1.3))
      own = hollow(q, run, deep)
    }
    const r = length(q)
    const fine = max(fwidth(r), 0.002)
    if (r > own.w + fine * 2) {
      return vec4(0)
    }
    let cover = smoothstep(own.w + fine * 0.6, own.w - fine * 0.6, r) * smoothstep(0.03, 0.012, length(miss))
    if (isPad) {
      // A leaf that lies on the water has a cut from its rim to its stalk.
      const cut = turned(q, s.b.z)
      cover *= 1 - smoothstep(0.13 * cut.x + fine, 0.13 * cut.x - fine, abs(cut.y)) * step(0.02, cut.x)
    }
    const print = skin.sample(vec2(q * vec2(mod(i, 2) * 2 - 1, 1) * 0.4717 + 0.5))
    const bump = vec2((print.y - 0.5) * (mod(i, 2) * 2 - 1), print.z - 0.5) * 1.5
    const lean = vec2(own.yz + bump)
    const up = normalize(vec3(n - u * lean.x - v * lean.y))
    const light = moonFrom(vec2(s.point))
    const facing = dot(up, light)
    const half = normalize(vec3(light + vec3(0, 0, 1)))
    const here = shown()
    const bolt1 = s.b.w * 0 + flash()
    const shade = mix(0.62, 1, smoothstep(0.1, 0.9, r))
    let color = vec3(LEAFY * print.x * (SILVER * (0.95 * max(facing, 0) + 0.05) + NIGHT * (0.75 + 0.6 * up.y) + STRIKE * bolt1 * 4 * (0.4 + 0.6 * up.y)) * shade)
    // Light that comes through from behind, with the veins dark in it; on the lit side they are pale.
    color = vec3(color * (1 + print.w * 0.55) + VEIL * max(-facing, 0) * 0.34 * (1 - 0.6 * print.w) * print.x)
    color = vec3(color + SILVER * pow(max(dot(up, half), 0), 22) * 0.12)
    // A pale seam along the rim.
    const thin = min((fine / px) * k * 0.95, 0.03)
    const seam = smoothstep(1, 0.2, abs(own.w - r - thin * 0.55) / thin) * (0.16 + 0.84 * pow(clamp(dot(q, vec2(light.x, 0.75)), 0, 1), 1.5))
    color = vec3(color + SILVER * seam * 0.17)
    // Beads of rain.
    const bead = dew.sample(vec2(q * (isPad ? 0.6 : 0.8) + i * 0.37))
    const round1 = vec2(bead.xy * 2 - 1)
    const wet = smoothstep(0.02, 0.22, bead.z) * smoothstep(bead.w, bead.w + 0.08, 0.16 + 0.75 * mass)
    const water = (lean1: vec2, under: vec3, flatter: number) => {
      const skin1 = normalize(vec3(mix(up, vec3(0, 0.93, 0.36), flatter) + (u * lean1.x + v * lean1.y)))
      const back1 = vec3(2 * skin1.z * skin1 - vec3(0, 0, 1))
      const spark = max(dot(back1, light), 0)
      const rim = pow(1 - clamp(skin1.z, 0, 1), 3)
      return vec3(under * 0.72 + mix(vec3(0.006, 0.004, 0.014), vec3(0.075, 0.06, 0.15), smoothstep(-0.3, 0.9, back1.y)) * (0.35 + 0.9 * rim) + vec3(1, 0.95, 1.12) * (pow(spark, 60) * 1.3 + pow(spark, 9) * 0.12) + STRIKE * bolt1 * 0.8)
    }
    color = vec3(mix(color, water(vec2(round1 * 1.5 * dot(round1, round1)), color, 0), wet))
    if (!isPad) {
      // The pool, silver where it is steep, like quicksilver.
      const wide = 0.42 * pow(mass, 0.42)
      const off = vec2(q - s.b.zw)
      const wave1 = 1 + 0.07 * sin(atan(off.y, off.x) * 3 + time * 2.1 + i) * (0.4 + 0.6 * mass)
      const at = vec2(off / max(wide * wave1, 0.02))
      const far = length(at)
      const pool = smoothstep(1 + fine / max(wide, 0.05), 1 - fine / max(wide, 0.05), far) * step(0.02, mass)
      color = vec3(color * (1 - 0.35 * smoothstep(1.35, 1, far) * (1 - pool)))
      const bent = vec2(at * pow(min(far, 1), 4) * 1.5 + vec2(sin(at.y * 5 + time * 2.3), cos(at.x * 4 - time * 1.9)) * 0.035)
      color = vec3(mix(color, water(bent, color, 1), pool))
    }
    const show = cover * here
    return vec4(vec3(sqrt(calm(color, max(s.a.w, badge(vec2(s.point))))) * show), show)
  },
)
// Stalks, then their mirror images: from a leaf down to the water.
const stalks = shapes(
  { count: 14, instances: (LEAVES + BLOOMS) * 2, cover: 0.05, draw: 'strip' },
  (vertex, n) => {
    const i0 = mod(n + 0.5, LEAVES + BLOOMS) - 0.5
    const isMirror = n > LEAVES + BLOOMS - 0.5
    const k = scale()
    const isBloom = i0 > LEAVES - 0.5
    const i = isBloom ? i0 - LEAVES : i0
    const flower = BOOK.at(BLOOM_AT + i)
    const own = isBloom ? vec4(flower.xy, flower.z * 1.5, 40 + 34 * i) : BOOK.at(LEAF_AT + i)
    const from = isBloom ? bloomAt(i) : leafAt(i)
    const foot = vec2(fromSide(own.x + (own.x > 0 ? 14 : 10), own.w - 34))
    const t = floor(vertex / 2) / 6
    const side = mod(vertex, 2) * 2 - 1
    const bow = sin(t * PI) * own.z * 0.12 * (own.x > 0 ? 1 : -1) * k
    let at = vec2(mix(from, foot, t) + vec2(bow, 0))
    if (isMirror) {
      at = vec2(at.x + sin(at.y * 0.35 + time * 3) * 2.5 * (1 - t), 2 * foot.y - at.y)
    }
    const wide = own.z * 0.026 * k
    return { at: vec2(((at + vec2(side * wide, 0)) / size) * 2 - 1), a: vec4(side, t, isMirror ? 0.4 : 1, words(at)), hide: shown() < 0.01 }
  },
  s => {
    const round1 = sqrt(max(1 - s.a.x * s.a.x, 0))
    const lit = smoothstep(0.2, 1, s.a.x) * 0.5 + 0.12 * round1
    const color = vec3(LEAFY * (NIGHT * 1.4 + SILVER * lit * 0.5 + STRIKE * flash() * 2))
    const show = shown() * s.a.z * smoothstep(1, 0.9, abs(s.a.x))
    return vec4(vec3(sqrt(calm(color, s.a.w)) * show), show)
  },
)


// ── The lotus flowers ───────────────────────────────────────────────────────
// Each is built of petals that bend, in three rings. They are half shut at night, open to your pointer and
// to a clear moon, and carry a light in their hearts. A click shakes a petal loose, which floats on the lake.
const PETALS = 24
const PARTS = PETALS + 2
const LOOSE = 5
/** How a flower stands: how far it leans, how fast that changes, how far it is open, seconds since it was clicked. */
const bloom = (f: number) => memory.at(vec2(8 + f, 2))
/** A petal that fell: its place and speed; then its turn, seconds since, its size, and the height of the water under it. */
const petal = (i: number, row: number) => memory.at(vec2(12 + i, 2 + row))
const bloomWide = (f: number) => BOOK.at(BLOOM_AT + f).z * scale() * room()
const bloomAt = (f: number) => {
  const own = BOOK.at(BLOOM_AT + f)
  const lean = bloom(f).x
  return vec2(fromSide(own.x, own.y) + vec2(lean * own.z * 1.5 + 1.8 * sin(time * 0.62 + f * 2.4) * shown(), -abs(lean) * own.z * 0.3) * scale())
}
/** Which flower was clicked in this frame, or -1. */
const pickedBloom = () => {
  let hit = -1
  for (const q of pointers) {
    if (q.down > 0.5 && q.age <= 0 && real(q.at, q.at)) {
      for (let f = 0; f < BLOOMS; f++) {
        if (length(vec2(q.at - bloomAt(f) - vec2(0, bloomWide(f) * 0.25))) < bloomWide(f) * 0.95 && q.over < 0.5) {
          hit = f
        }
      }
    }
  }
  return hit
}
const blooming = (f: number) => {
  const now = tick()
  const me = bloom(f)
  const own = BOOK.at(BLOOM_AT + f)
  if (first) {
    return vec4(0, 0, own.w, 99)
  }
  const hand = mind(0)
  const at = bloomAt(f)
  const wide = bloomWide(f)
  const near = smoothstep(wide * 4.6, wide * 1.3, length(vec2(hand.xy - at))) * hand.z
  const isHit = abs(pickedBloom() - f) < 0.5
  const wish = clamp(own.w + (1 - own.w) * max(max(near, mind(3).y * 0.9), step(me.w, 6)), 0, 1)
  let push = (hash(f * 3.7 + time) - 0.5) * now * 1.6
  const pass = vec2(hand.xy - at)
  push += clamp(mind(1).x / 2600, -1, 1) * exp(-dot(pass, pass) / (wide * wide * 2.2)) * hand.z * now * 9
  if (isHit) {
    push += (hash(time) < 0.5 ? -1 : 1) * 1.5
  }
  const go = (me.y - me.x * now * 30) * exp(-now * 1.9) + push
  return kept(vec4(clamp(me.x + go * now, -0.5, 0.5), go, mix(me.z, wish, 1 - exp(-now * (wish > me.z ? 1.5 : 0.4))), isHit ? 0 : min(me.w + now, 99)))
}
const falling = (i: number, row: number) => {
  const now = tick()
  const a = petal(i, 0)
  const b = petal(i, 1)
  if (first) {
    return row < 0.5 ? vec4(0) : vec4(0, 99, 1, 0)
  }
  const f = pickedBloom()
  if (f > -0.5 && abs(mod(mind(0).w, LOOSE) - i) < 0.5) {
    const wide = bloomWide(f)
    const from = vec2(bloomAt(f) + vec2((hash(time) - 0.5) * wide, wide * 0.2))
    return kept(row < 0.5 ? vec4(from, (hash(time + 0.3) - 0.5) * 70, 46) : vec4(hash(time + 0.7) * 6.28, 0, wide, horizon() * (0.12 + 0.3 * hash(time + 0.9))))
  }
  const isAfloat = a.y <= b.w + 0.5
  // It rocks to and fro on its way down, and then drifts with the wind.
  const swing = sin(b.y * 3.1 + i) * 46
  // On a leaf it stays, until the leaf tips and it slides off.
  const under = leafUnder(vec2(a.xy))
  const tilt = under > -0.5 ? pond(under, 0).x : 0
  const drift = under > -0.5 ? 420 * (tilt - clamp(tilt, -0.16, 0.16)) : -7 - 3 * sin(b.y * 0.7)
  const speed = vec2(mix(a.zw, isAfloat ? vec2(drift * scale(), 0) : vec2(swing, -58 * scale()), 1 - exp(-now * (!isAfloat ? 2.4 : under > -0.5 ? 6 : 1.2))))
  if (row < 0.5) {
    return kept(vec4(a.x + speed.x * now, max(a.y + speed.y * now, b.w), speed))
  }
  return kept(vec4(b.x + now * (isAfloat ? 0.05 : 0.9 * cos(b.y * 3.1 + i)), min(b.y + now, 99), b.zw))
}

/** How broad a petal is on its way from foot to tip, 0 to 1. */
const breadthOf = (v: number) => pow(sin(PI * pow(clamp(v, 0, 1), 0.82)), 0.72) * (1 - 0.18 * v)
const flowers = shapes(
  { count: 14, instances: BLOOMS * PARTS + LOOSE, cover: 0.17, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const side = mod(vertex, 2) * 2 - 1
    // Fewer steps while the picture is not sharp yet: the app counts a rim around every triangle.
    const steps = px > 0.85 ? 3 : 6
    const t = min(floor(vertex / 2), steps) / steps
    if (n > BLOOMS * PARTS - 0.5) {
      // One that fell.
      const i = n - BLOOMS * PARTS
      const a = petal(i, 0)
      const b = petal(i, 1)
      const isAfloat = smoothstep(b.w + 14 * k, b.w, a.y)
      const near = max(1 - a.y / horizon(), 0.05)
      const roll1 = sin(b.y * 3.1 + i) * (1 - 0.85 * isAfloat)
      const across = vec2(cos(b.x), sin(b.x))
      const flat = mix(0.55 + 0.35 * roll1, flatness(near) + 0.1, isAfloat)
      const long = b.z * 0.92
      const spot = vec2(across * (t - 0.5) * long + vec2(-across.y, across.x) * side * breadthOf(t) * long * 0.32)
      const curl = (t - 0.5) * (t - 0.5) * long * 0.7 * (0.4 + 0.6 * isAfloat)
      const light = smoothstep(0, 0.3, b.y) * smoothstep(26, 19, b.y)
      return {
        at: vec2((vec2(a.xy + vec2(spot.x, spot.y * flat + curl)) / size) * 2 - 1),
        a: vec4(side, t, 1, light),
        b: vec4(normalize(vec3(across.x * (t - 0.5) * -1.2 - across.y * side * 0.5, 1 - 0.3 * roll1, 0.55 + 0.4 * roll1)), words(vec2(a.xy))),
        hide: light < 0.01,
      }
    }
    const f = whole(n, PARTS)
    const order = n - f * PARTS
    const pose = bloom(f)
    const open = pose.z
    const wide = bloomWide(f)
    const at = bloomAt(f)
    const tremble = exp(-pose.w * 2.2) * sin(pose.w * 34) * 0.12
    // It faces up, and a little toward you.
    const axis = normalize(vec3((BOOK.at(BLOOM_AT + f).x > 0 ? -0.22 : 0.2) + pose.x * 1.5 + tremble, 1, 0.62))
    const u = alongOf(vec3(axis.x, axis.z, -axis.y))
    const flatU = normalize(vec3(u.x, 0, u.z))
    const a1 = normalize(vec3(flatU - axis * dot(flatU, axis)))
    const a2 = vec3(axis.y * a1.z - axis.z * a1.y, axis.z * a1.x - axis.x * a1.z, axis.x * a1.y - axis.y * a1.x)
    if (abs(order - PETALS * 0.5) < 0.5) {
      // Its heart, between the petals behind and those before it.
      const x = side
      const y = t * 2 - 1
      const up1 = vec3(axis * 0.3 * wide)
      const spot = vec3(up1 + (a1 * x + a2 * y) * wide * 0.3 * (0.55 + 0.45 * open))
      return { at: vec2((vec2(at + spot.xy) / size) * 2 - 1), a: vec4(x, y, 2, shown()), b: vec4(axis, open), hide: shown() < 0.01 }
    }
    if (abs(order - PETALS * 0.5 - 1) < 0.5) {
      // The cup in which all petals stand.
      const spot = vec2(axis.xy * 0.1 * wide + vec2(side * 0.25, (t * 2 - 1) * 0.2) * wide)
      return { at: vec2((vec2(at + spot) / size) * 2 - 1), a: vec4(side, t * 2 - 1, 3, shown()), b: vec4(0, 0, 0, words(at)), hide: shown() < 0.01 }
    }
    // Petals behind come first, from the outer ring to the inner one; then those before it, the other way round.
    const j0 = order > PETALS * 0.5 ? order - 2 : order
    const isFront = j0 > PETALS * 0.5 - 0.5
    const j = isFront ? PETALS - 1 - j0 : j0
    const ring = j < 4.5 ? 0 : j < 8.5 ? 1 : 2
    const many = ring < 0.5 ? 5 : ring < 1.5 ? 4 : 3
    const place = j - (ring < 0.5 ? 0 : ring < 1.5 ? 5 : 9)
    const own = hash(j0 * 1.77 + f * 13.1)
    const round1 = ((place + 0.5 + 0.3 * (own - 0.5) + ring * 0.31) / many) * PI + (isFront ? PI : 0)
    const spread = clamp(open * (1.12 - 0.1 * ring) + 0.07 * (own - 0.5), 0, 1.1)
    const start = mix(1.02 + 0.12 * ring, 0.04 + 0.44 * ring + 0.2 * (own - 0.5), spread)
    const bend = mix(1.02 - 0.1 * ring, 0.95 - 0.12 * ring + 0.3 * (fract(own * 7.3) - 0.5), spread)
    const long = wide * (1.02 - 0.13 * ring) * (0.92 + 0.16 * fract(own * 3.9))
    const v = t
    const angle = start + bend * v
    const out = vec3(a1 * cos(round1) + a2 * sin(round1))
    const aside = vec3(a2 * cos(round1) - a1 * sin(round1))
    const from = wide * (0.13 - 0.02 * ring)
    const spine = vec3(out * (from + (long * (sin(angle) - sin(start))) / bend) + axis * ((long * (cos(start) - cos(angle))) / bend + wide * 0.05 * ring))
    const inward = vec3(axis * cos(angle) - out * sin(angle))
    const half = breadthOf(v) * long * (0.33 - 0.02 * ring) + 0.3 * px * k
    const spot = vec3(spine + aside * side * half + inward * half * 0.36)
    const face = normalize(vec3(inward - aside * side * 0.85))
    return {
      at: vec2((vec2(at + spot.xy) / size) * 2 - 1),
      a: vec4(side, v, ring * 0.1 + 0.05, shown() * (0.86 + 0.28 * fract(own * 5.7))),
      b: vec4(face, words(at) * 0.94 + floor(open * 20)),
      hide: shown() < 0.01,
    }
  },
  s => {
    const light = moonFrom(vec2(s.point))
    const r0 = length(vec2(s.a.xy))
    if (s.a.z > 2.5) {
      const round1 = vec3(s.a.x, s.a.y * 0.8, sqrt(max(1 - r0 * r0, 0)))
      const color = vec3(vec3(0.62, 0.42, 0.52) * (SILVER * 0.5 * max(dot(round1, light), 0) + NIGHT * (1.2 + 0.8 * round1.y) + vec3(0.29, 0.17, 0.17) * (0.75 + 0.35 * round1.y) + STRIKE * flash()))
      const show = smoothstep(1, 0.86, r0) * s.a.w
      return vec4(vec3(sqrt(calm(color, s.b.w)) * show), show)
    }
    const n = normalize(vec3(s.b.xyz))
    if (s.a.z > 1.5) {
      // The heart: a green pod in a ring of gold.
      const r = length(vec2(s.a.xy))
      const angle = atan(s.a.y, s.a.x)
      const threads = 0.5 + 0.5 * sin(angle * 23 + sin(r * 9 + time * 0.4) * 1.5)
      const gold = smoothstep(0.42, 0.55, r) * smoothstep(1, 0.72, r + threads * 0.16)
      const pod = smoothstep(0.5, 0.43, r)
      const seeds = smoothstep(0.1, 0.05, abs(length(vec2(fract(s.a.xy * 3.2) - 0.5)) - 0.2))
      const color = vec3(vec3(0.42, 0.25, 0.06) * gold * (0.5 + 0.7 * threads) + vec3(0.13, 0.14, 0.05) * pod * (1 - 0.4 * seeds) + vec3(0.2, 0.1, 0.05) * pod)
      const show = max(gold, pod) * s.a.w * smoothstep(0.2, 0.6, s.b.w)
      return vec4(vec3(sqrt(vec3(color * (0.4 + 0.9 * s.b.w))) * show), show)
    }
    const isLoose = s.a.z > 0.9
    const open = isLoose ? 0 : floor(s.b.w) / 20
    const behind = isLoose ? s.b.w : fract(s.b.w)
    const u = s.a.x
    const v = s.a.y
    // Do you look into it, or at its back?
    const outer = smoothstep(0.12, -0.12, n.z)
    const up = vec3(mix(n, vec3(-n.x, -n.y, -n.z), outer))
    const veins = 0.86 + 0.14 * sin(u * 21 + sin(v * 5) * 1.5) * (1 - v * 0.8)
    const tint = mix(vec3(0.7, 0.62, 0.88), vec3(0.56, 0.1, 0.43), smoothstep(0.16, 1.1, v + 0.12 * abs(u) + 0.08 * outer))
    const facing = dot(up, light)
    const inside = s.a.z * 2
    // Moonlight on it, moonlight through it, and the night around.
    let color = vec3(tint * veins * (SILVER * 1.25 * max(facing, 0) + tint * 0.62 * max(-facing, 0) + NIGHT * (0.75 + 0.75 * up.y) + STRIKE * flash() * 1.6))
    color = vec3(color * mix(mix(0.2 + 0.3 * inside, 0.62, outer), 1, smoothstep(0, 0.75, v)) * (1 - 0.3 * outer * (1 - v)) * (0.72 + 0.28 * abs(u)) * min(s.a.w, 1.2))
    // The light in its heart.
    const glow = mix(1, 0.45, outer) * exp(-v * 2.1) * (0.16 + 0.84 * open)
    color = vec3(color + mix(vec3(0.56, 0.3, 0.34), vec3(0.34, 0.06, 0.26), v) * glow * veins * 0.8)
    // A thin pale edge.
    color = vec3(color + SILVER * 0.13 * smoothstep(0.78, 0.97, abs(u)) * (0.3 + 0.7 * max(up.y, 0)) * smoothstep(0.1, 0.5, v))
    const show = smoothstep(1, 1 - max(fwidth(u) * 1.1, 0.02), abs(u)) * min(s.a.w, 1)
    return vec4(vec3(sqrt(calm(color, behind)) * show), show)
  },
)


// ── The frog and the wolf ───────────────────────────────────────────────────
// The frog sits on a leaf and keeps an eye on you. Click it, and it leaps to the next leaf, or into the lake,
// and climbs out again after a while. The wolf stands before the moon, and howls when you click it or by itself.
// Something in the woods answers.
/** 0: where it leaps from and to, how far it is on its way (1: it sits), seconds since it came. 1: its place, and where it looks. 2: seconds to its next leap, leaps so far, its lids (1: shut), how much its throat swells. */
const frog = (row: number) => memory.at(vec2(17, 2 + row))
/** 0: seconds since it began to howl, how high it holds its head, seconds to its next howl, which way it looks. */
const wolf = () => memory.at(vec2(18, 2))
const SEATS = 4
const FROG = 0.6
/** A frog's seat: the leaf by the right corner, the two behind it, and the open water. */
const seatAt = (s: number) => {
  if (s > 2.5) {
    return fromFoot(266, 266)
  }
  const i = s < 0.5 ? 4 : s < 1.5 ? 1 : 0
  const q = s < 0.5 ? vec2(-0.5, 0.36) : s < 1.5 ? vec2(-0.12, 0.3) : vec2(-0.34, 0.2)
  const n = leafFace(i)
  const u = alongOf(n)
  const v = acrossOf(n, u)
  return vec2(leafAt(i) + (u.xy * q.x + v.xy * q.y + n.xy * 0.06) * leafWide(i) + vec2(0, 20 * FROG * scale()))
}
/** How it leaps: how long, and how high over the straight way. */
const LEAP = 0.62
const wolfFoot = () => vec2(size.x - 113 * scale(), horizon() + (crest() * 0.984 - 1) * scale())
const guesting = (i: number, row: number) => {
  const now = tick()
  const k = scale()
  const hand = mind(0)
  if (i > 0.5) {
    if (i > 1.5 || row > 0.5) {
      return vec4(0)
    }
    if (first) {
      return vec4(99, 0, 26, 0)
    }
    const me = wolf()
    let isHit = me.z <= 0
    for (const q of pointers) {
      if (q.down > 0.5 && q.age <= 0 && real(q.at, q.at) && length(vec2((q.at - wolfFoot() - vec2(0, 20 * k)) / vec2(30 * k, 34 * k))) < 1) {
        isHit = true
      }
    }
    const since = isHit && me.x > 5 ? 0 : min(me.x + now, 99)
    const wish = since < 3.6 ? 1 : 0
    const toHand = vec2(hand.xy - wolfFoot())
    const look = hand.z * clamp(toHand.y / max(length(toHand), 1) + 0.35, -0.5, 0.6)
    return kept(vec4(since, mix(me.y, wish, 1 - exp(-now * (wish > 0.5 ? 2.6 : 1.7))), isHit ? 55 + 60 * hash(time) : me.z - now, mix(me.w, look, 1 - exp(-now * 2))))
  }
  if (first) {
    return row < 0.5 ? vec4(0, 0, 1, 99) : row < 1.5 ? vec4(seatAt(0), 0, 0) : vec4(38, 0, 0, 0)
  }
  const a = frog(0)
  const b = frog(1)
  const c = frog(2)
  const sits = a.z >= 1
  let isHit = false
  for (const q of pointers) {
    if (q.down > 0.5 && q.age <= 0 && real(q.at, q.at) && length(vec2(q.at - b.xy)) < 44 * FROG * k * 1.5) {
      isHit = true
    }
  }
  const isUnder = sits && a.y > 2.5
  // Under water it waits some seconds; on a leaf it moves on by itself now and then.
  const goes = sits && (isUnder ? a.w > 6 : isHit || c.x <= 0)
  const next = isUnder ? 0 : mod(c.y, 4) > 2.5 ? 3 : mod(a.y + 1, 3)
  if (row < 0.5) {
    if (goes) {
      return kept(vec4(a.y, next, 0, 0))
    }
    const t = min(a.z + now / LEAP, 1)
    return kept(vec4(a.xy, t, sits ? min(a.w + now, 99) : t >= 1 ? 0 : a.w))
  }
  if (row < 1.5) {
    const from = seatAt(a.x)
    const to = seatAt(a.y)
    const t = a.z
    const high1 = 4 * t * (1 - t) * (70 * k + 0.16 * length(vec2(to - from)))
    const gap = vec2(hand.xy - b.xy)
    const look = vec2((gap / max(length(gap), 1)) * min(length(gap) / (60 * k), 1) * hand.z)
    return kept(vec4(sits ? to : vec2(mix(from, to, t) + vec2(0, high1)), mix(b.zw, look, 1 - exp(-now * 7))))
  }
  // It blinks now and then, and shuts its eyes at lightning.
  const blink = step(fract(time / 4.3), 0.035) + step(abs(fract(time / 11.7) - 0.5), 0.008) + step(0.35, flash())
  return kept(vec4(goes ? 34 + 40 * hash(time) : c.x - now, goes ? c.y + 1 : c.y, mix(c.z, min(blink, 1), 1 - exp(-now * 22)), 0.5 + 0.5 * sin(time * 5.2) * smoothstep(-0.2, 0.4, sin(time * 0.7))))
}
/** Whether the frog drops into the lake in this frame. */
const dives = () => {
  const a = frog(0)
  return a.y > 2.5 && a.z >= 1 && a.w <= 0
}

const PUFFS = 6
const guests = shapes(
  { count: 4, instances: 3 + PUFFS + 2, cover: 0.03, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
    if (n < 0.5) {
      const a = frog(0)
      const b = frog(1)
      const sits = a.z >= 1
      const from = seatAt(a.x)
      const to = seatAt(a.y)
      const isRight = to.x > from.x
      // In the air it points along its way.
      const slope = ((to.y - from.y) + 4 * (1 - 2 * a.z) * 90 * k) / max(abs(to.x - from.x), 60 * k)
      const land1 = sits ? exp(-a.w * 9) * smoothstep(0, 0.05, a.w) * 0.22 : 0
      const spot = vec2(corner * vec2(64 * (1 + land1), 64 * (1 - land1)) * FROG * k)
      const lean = sits ? (a.y < 0.5 ? -0.06 : 0.05) : -clamp(slope, -0.9, 0.9) * 0.7
      const flip = !sits && isRight ? -1 : 1
      const placed1 = turned(vec2(spot.x, spot.y), lean * flip)
      const isGone = sits && a.y > 2.5
      return {
        at: vec2(((vec2(b.xy) + placed1) / size) * 2 - 1),
        a: vec4(corner.x * 64 * flip, corner.y * 64, sits ? 0 : 1, flip),
        b: vec4(b.zw, frog(2).z, words(vec2(b.xy))),
        hide: isGone || shown() < 0.01,
      }
    }
    const foot = wolfFoot()
    const grown = 0.44 * k
    const me = wolf()
    const howl = smoothstep(0, 1, me.y)
    const turn1 = -1.02 * howl - 0.25 * me.w * (1 - howl) + 0.1 + 0.03 * sin(time * 0.4)
    const neck = vec2(foot + vec2(-9 - 1 * howl, 93 + 9 * howl) * grown)
    if (n < 2.5) {
      const isHead = n > 1.5
      const at = isHead ? vec2(neck + turned(vec2(corner * 64), turn1) * grown) : vec2(foot + (corner * 64 + vec2(0, 50)) * grown)
      return { at: vec2((at / size) * 2 - 1), a: vec4(corner * 64, isHead ? 3 : 2, isHead ? turn1 : 0), b: vec4(0, 0, 0, words(foot)), hide: shown() < 0.01 }
    }
    if (n < 2.5 + PUFFS) {
      // Its breath in the cold air.
      const i = n - 3
      const t = (me.x - 0.45 - i * 0.42) / 1.9
      const mouth = vec2(neck + turned(vec2(-31, -6), turn1) * grown)
      const at = vec2(mouth + vec2(-16 * t - 8 * t * t, 13 * t + 5 * t * t) * k)
      const wide = (2.5 + 9 * t) * k
      const light = step(0, t) * smoothstep(1, 0.2, t) * smoothstep(0, 0.12, t) * 0.34
      return { at: vec2(((at + corner * wide) / size) * 2 - 1), a: vec4(corner, 4, light * shown()), b: vec4(0, 0, 0, words(foot)), hide: light < 0.003 }
    }
    // Two pairs of eyes in the woods at the left open when it has howled, one after the other.
    const i = n - 3 - PUFFS
    const since = me.x - 4.2 - i * 1.6
    const open = smoothstep(0, 0.4, since) * smoothstep(6.5 - i, 6 - i, since) * (1 - step(abs(since - 2.6 - i * 0.7), 0.09)) * (1 - step(abs(since - 4.4), 0.08))
    const at = vec2(fromLeft(i < 0.5 ? 84 : 176), horizon() + (i < 0.5 ? 19 : 14) * k)
    return { at: vec2(((at + corner * vec2(10, 5) * k) / size) * 2 - 1), a: vec4(corner * vec2(10, 5), 5, open * shown() * (me.x < 20 ? 1 : 0)), b: vec4(0, 0, 0, words(at)), hide: open < 0.01 || me.x > 20 }
  },
  s => {
    const kind = s.a.z
    const q = vec2(s.a.xy)
    if (kind > 4.5) {
      const left = vec2(q - vec2(-3.4, 0))
      const right = vec2(q - vec2(3.4, 0))
      const glow = exp(-dot(left, left) * 0.9) + exp(-dot(right, right) * 0.9) + 0.12 * exp(-dot(q, q) / 16)
      return vec4(vec3(vec3(0.95, 0.72, 0.3) * glow * s.a.w * (1 - 0.6 * s.b.w)), 0)
    }
    if (kind > 3.5) {
      const r2 = dot(q, q)
      const soft = exp(-r2 * 3) * smoothstep(1, 0.6, r2) * s.a.w
      return vec4(vec3(vec3(0.96, 0.92, 1) * soft), soft * 0.9)
    }
    const look = kin.sample(vec2((kind + 0.5 + clamp(q.x, -63.5, 63.5) / 128) / 4, q.y / 128 + 0.5))
    const flip = kind < 0.5 || kind > 1.5 ? 1 : s.a.w
    const n0 = vec2(look.xy * 2 - 1)
    let n = vec3(n0.x * flip, n0.y, sqrt(max(1 - dot(n0, n0), 0.02)))
    const light = moonFrom(vec2(s.point))
    let show = look.a * shown()
    if (kind > 1.5) {
      // Before the moon it is black, with light only along its coat.
      const rim = pow(1 - n.z, 2.2)
      const color = vec3(ROCK * 0.7 + SILVER * rim * 0.085 * (0.5 + 0.5 * n.y) + STRIKE * flash() * 0.05)
      return vec4(vec3(sqrt(color) * show * (1 - 0.55 * s.b.w)), show * (1 - 0.55 * s.b.w))
    }
    // The frog: wet green skin with darker spots, a pale throat, and golden eyes.
    const spots = smoothstep(0.1, 0.75, sin(q.x * 0.21 + sin(q.y * 0.19) * 2.1) * sin(q.y * 0.24 + sin(q.x * 0.13) * 1.7 + 1))
    let skin1 = vec3(mix(vec3(0.062, 0.165, 0.098) * (1 - 0.55 * spots), vec3(0.3, 0.31, 0.27), look.z))
    // What turns away from you is darker: under its chin, between its limbs.
    skin1 = vec3(skin1 * mix(0.35, 1.1, smoothstep(0.2, 0.95, n.z)) * mix(0.55, 1, smoothstep(-52, 2, q.y)))
    const half = normalize(vec3(light + vec3(0, 0, 1)))
    let gloss = pow(max(dot(n, half), 0), 34) * 1.1 + pow(max(n.y * 0.86 + n.z * 0.5, 0), 18) * 0.16
    let glow = vec3(0)
    const eyes = kind < 0.5 ? vec2(abs(q.x) - 20, q.y - 24) : vec2(q.x + 33, q.y - 27)
    const wide = kind < 0.5 ? 10.5 : 7.5
    const r = length(eyes)
    if (r < wide) {
      // Each looks at your pointer; lids close over it from above.
      const own = vec2(kind < 0.5 ? vec2(sign(q.x) * eyes.x, eyes.y) - s.b.xy * 2.6 : eyes)
      const iris = length(own)
      const lid = smoothstep(0.5, -0.5, eyes.y - wide * (1.05 - 2.1 * s.b.z))
      const pupil = smoothstep(1.15, 0.85, length(vec2(own / vec2(4.6, 2.5))))
      const gold = vec3(0.85, 0.5, 0.09) * (0.55 + 0.45 * smoothstep(8, 3, iris)) * (0.8 + 0.2 * sin(atan(own.y, own.x) * 17))
      const isOpen1 = lid * smoothstep(wide, wide - 1.6, r)
      skin1 = vec3(mix(skin1, vec3(gold * (1 - pupil) * smoothstep(9.2, 7.6, iris)), isOpen1))
      glow = vec3(gold * (1 - pupil) * smoothstep(9.2, 7.6, iris) * isOpen1 * 0.14)
      const spark = vec2(eyes - vec2(3, 3.6))
      gloss += isOpen1 * exp(-dot(spark, spark) * 0.55) * 1.4
    }
    const rim = pow(1 - n.z, 2) * max(n.x * 0.6 + n.y * 0.8, 0)
    const color = vec3(skin1 * (SILVER * (1.7 * max(dot(n, light), 0) + 0.2) + NIGHT * (1.6 + 1.6 * n.y) + STRIKE * flash() * 3) + glow + SILVER * (gloss * 0.42 + rim * 0.22))
    // It throws a soft shadow on its leaf.
    const under = vec2(q.x / 52, (q.y + 48) / 11)
    const shadow = kind < 0.5 ? smoothstep(1.25, 0.2, length(under)) * 0.62 * shown() * (1 - look.a) : 0
    return vec4(vec3(sqrt(calm(color, s.b.w)) * show), show + shadow)
  },
)


// ── The memory ──────────────────────────────────────────────────────────────
// All that is remembered from one frame to the next, row by row: what the hand does and what was pressed,
// the rings on the lake, three rows for the leaves and flowers, the storm, and from row 8 on where its bolt runs.
const mind = (i: number) => memory.at(vec2(i, 0))
const rings = (i: number) => memory.at(vec2(i, 1))
const pond = (i: number, row: number) => memory.at(vec2(i, 2 + row))
const storm = (i: number) => memory.at(vec2(i, 5))
const path = (at: number, i: number) => memory.at(vec2(at, 8 + i))
const memory: Buffer = buffer({ size: [24, 36], float: 32, filter: 'nearest' }, p => {
  const i = floor(p.cell.x)
  const row = floor(p.cell.y)
  if (row < 0.5) {
    return minding(i)
  }
  if (row < 1.5) {
    return spreading(i)
  }
  if (row < 4.5) {
    if (i > 16.5) {
      return guesting(i - 17, row - 2)
    }
    if (i > 7.5) {
      return i < 11.5 ? (row < 2.5 ? blooming(i - 8) : vec4(0)) : i < 16.5 && row < 3.5 ? falling(i - 12, row - 2) : vec4(0)
    }
    return pooling(min(i, LEAVES - 1), row - 2)
  }
  if (row < 5.5) {
    return brewing(i)
  }
  return row > 7.5 ? running(i, row - 8) : vec4(0)
})


// ── The night ───────────────────────────────────────────────────────────────
const SILVER = vec3(0.62, 0.55, 0.86)
const HALO = vec3(0.112, 0.071, 0.225)
// The most light a strike throws into the clouds: under a tenth of white, but for the spot where it
// leaves them. It should light up a dark room, not dazzle.
const STRIKE = vec3(0.094, 0.071, 0.192)
// Clouds drift before the moon, lit by it at their edges. Its fourth lane says how clear the sky is there.
// Kept as roots, so that eight bits are enough for the dark.
const sky = buffer({ scale: 0.37 }, p => {
  const up = p.uv.y
  const k = scale()
  const gap = vec2((p.point - moonAt()) / k)
  const far = length(gap)
  const wind = time * 0.0011
  const open = mind(3).y
  const bend = grain.sample(vec2(gap / vec2(900, 560) + vec2(wind * 0.7, 0.2))).xy
  const lie = vec2(gap.x + (bend.x - 0.5) * 84, gap.y + (bend.y - 0.5) * 60)
  const banks = grain.sample(vec2(lie.x / 760 + wind * 1.9, lie.y / 300 + 0.37))
  const thick = bend.x * 0.5 + banks.x * 0.36 + banks.y * 0.14
  // What lies between a place and the moon shades it; what does not is lit.
  const toward = vec2(-gap / max(far, 1))
  const ahead = grain.sample(vec2((lie.x + toward.x * 46) / 760 + wind * 1.9, (lie.y + toward.y * 46) / 300 + 0.37))
  const relief = clamp((banks.x - ahead.x) * 2.6 + (banks.y - ahead.y) * 0.9, -1, 1)
  const veil = smoothstep(0.44, 0.63, thick) * (1 - 0.8 * open * smoothstep(420, 150, far))
  let color = vec3(mix(vec3(0.0098, 0.0062, 0.0285), vec3(0.0058, 0.0035, 0.0184), smoothstep(0.4, 1, up)))
  color = vec3(color + vec3(0.0135, 0.0084, 0.036) * exp(-max(p.point.y - horizon(), 0) / (150 * k)))
  // Thin cloud takes light near the moon and hides it where it is thick.
  const rim = max(far - ORB, 0)
  const glow = shown() * (0.62 * exp(-rim / 13) + 0.62 * exp(-rim / 60) + 0.2 * exp(-rim / 210)) + 0.2 * exp((-rim * rim) / 90000)
  const lining = veil * (1 - veil) * 4
  // Toward the words the clouds take less of it, or their glow would end there all of a sudden.
  const words1 = prompt().z * size.x
  const aside1 = mix(0.4, 1, prompt().z > 0.01 ? smoothstep(words1 - 100 * k, words1 + 200 * k, p.point.x) : 1)
  const lit = glow * (0.3 + 0.95 * veil * (0.8 + 0.62 * relief) + 0.55 * lining) * (1 + 0.5 * open) * aside1
  // Before its face they are dark.
  const before = 1 - 0.72 * smoothstep(ORB + 3, ORB - 26, far)
  color = vec3(color * (1 + veil * (0.8 + 0.8 * max(relief, 0) + 0.3 * lining)) + HALO * max(lit, 0) * before)
  // A ring of light around the moon, when it has come out.
  const bow = (far - 318) / 13
  color = vec3(color + mix(vec3(0.05, 0.026, 0.09), vec3(0.018, 0.036, 0.085), smoothstep(-1.4, 1.4, bow)) * exp(-bow * bow * 0.5) * open * shown() * (1 - 0.5 * veil))
  const strike = storm(2)
  const power = abs(strike.w)
  if (power > 0.003) {
    // Lightning shows what a cloud is made of: it glows where it is thin and stays dark where it is
    // thick, and the light fades with the way from where it left the cloud.
    const thin = smoothstep(0.3, 0.66, banks.x * 0.45 + banks.y * 0.55) * (0.35 + 0.65 * veil)
    const away = vec2(vec2(p.point - strike.xy) * vec2(1, 1.5) / k)
    const spread = dot(away, away)
    // Around a bolt the air glows all along its way.
    const down = clamp((strike.y - p.point.y) / reach(strike), 0, 1)
    const aside = abs(p.point.x - mix(strike.x, strike.z, down) - stray(strike, storm(0).z, down, 2)) / k
    const along = step(0, strike.w) * smoothstep(-30, 40, strike.y - p.point.y) * (0.6 * exp(-aside / 16) + 0.16 * exp(-aside / 90))
    const light = (0.12 + thin) * (1.5 * exp(-spread / 26000) + 0.85 * exp(-spread / 230000)) + along
    color = vec3(color + STRIKE * (1 - exp(-light * power)) * (1 + 1.3 * exp(-spread / 5000)) * shown())
  }
  // A bank of cloud lies along the top of the window, where the title bar has its words.
  const roof = smoothstep(size.y - 98, size.y - 46, p.point.y + 150 * (banks.x - 0.5) + 60 * (banks.y - 0.5) + 14 * sin(gap.x * 0.021))
  const fringe = roof * (1 - roof) * 4
  color = vec3(color * (1 - 0.45 * roof) + HALO * 0.8 * fringe * exp(-far / 210) * shown())
  // Rain far out, too fine to see its drops.
  const curtain = grain.sample(vec2((p.point.x + p.point.y * slant()) / 300, p.point.y / 900 + clock() * 1.75)).z
  color = vec3(color + vec3(0.52, 0.38, 0.98) * smoothstep(0.5, 0.76, curtain) * (0.006 + 0.034 * exp((-far * far) / 90000)) * mind(3).z * shown() * (1 - roof))
  return vec4(vec3(sqrt(color) + dust(p.pixel) * 0.66), (1 - 0.8 * veil) * (1 - roof) * (1 - roof))
})

const MIST = vec3(0.034, 0.022, 0.087)
const ROCK = vec3(0.0015, 0.0011, 0.0041)
/** Clouds and land at a place above the lake. The fourth lane is how much of a moon behind it would show. */
const heaven = (at: vec2, far: number, hushed: number) => {
  const stored = sky.sample(vec2(at / size), 0)
  const over = vec4(stored.rgb * stored.rgb, stored.a)
  const shore = land.sample(landUv(at), 0)
  const cover = shore.x * step(at.y, horizon() + high() - 2)
  // The mist shines with the clouds behind it, and flares up with the lightning.
  const mist = vec3(over.rgb * 0.82 + vec3(0.003, 0.0019, 0.0082))
  const ridge = vec3(ROCK + mist * shore.y + vec3(0.125, 0.1, 0.21) * shore.z * exp(-far * 0.66) * hushed)
  return vec4(vec3(mix(over.rgb, ridge, cover)), over.a * (1 - cover))
}


// ── The lake ────────────────────────────────────────────────────────────────
const DROPS = 150
/** The drops of rain that land on the lake, each with its rings: where it is seen, how near that is, and seconds since. */
const landing = (i: number) => {
  const long = 1.15 + 0.85 * hash(i * 1.73)
  const now = beat(i, long)
  const key = i * 17.31 + now.x * 1.37
  const near = 0.05 + 0.95 * pow(hash(key), 0.92)
  return vec4(hash(key + 0.51) * size.x, horizon() * (1 - near), near, now.y * long)
}
// How the rings make the water lean, across and away.
const swell = buffer({ size: [768, 256], float: 16 })
const POOL = vec2(768, 256)
const ringing = shapes(
  { count: 4, instances: DROPS + RINGS, cover: 1.6, draw: 'strip', into: swell, blend: 'add', clear: true },
  (vertex, i) => {
    const k = scale()
    const isRain = i < DROPS - 0.5
    const drop = landing(i)
    const ring = rings(i - DROPS)
    const at = isRain ? vec2(drop.xy) : seenAt(vec2(ring.xy))
    const near = isRain ? drop.z : clamp(focal() / max(ring.y, 1), 0.01, 2)
    const age = isRain ? drop.w : ring.z
    const power = isRain ? mind(3).z : ring.w
    // Far rings are larger than they should be, or they would be too fine to see.
    const big = pow(near, -0.55) * k * (isRain ? 0.75 + 0.5 * hash(i * 2.9) : 1.25)
    const wide = (isRain ? 5.5 : 9) * big * (1 + age * 0.5)
    const far = (isRain ? 40 : 74) * big * age
    const life = isRain ? exp(-age * 2.3) * smoothstep(2, 1.2, age) : exp(-age * 1.35) * smoothstep(3.4, 2.2, age)
    // None land under the umbrella.
    const under = vec2((at - mind(0).xy) / vec2(UMBRELLA.x, UMBRELLA.x * 0.5) / k)
    const dry = isRain ? 1 - isOpen() * smoothstep(1.15, 0.85, length(under)) : 1
    const reach1 = far + wide * 2.1
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
    const spot = vec2(at + corner * vec2(1, flatness(near)) * reach1 * near)
    return {
      at: vec2((spot / vec2(size.x, horizon())) * 2 - 1),
      a: vec4(corner * reach1, far, wide),
      b: vec4(power * life * dry * shown() * 1.15, 0, 0, 0),
      hide: life * power < 0.012 || age > 4,
    }
  },
  s => {
    const r = max(length(vec2(s.a.xy)), 0.01)
    const off = (r - s.a.z) / s.a.w
    const lean = s.b.x * exp(-off * off * 1.15) * cos(off * 4.4)
    return vec4(vec2(s.a.xy / r) * lean, 0, 0)
  },
)
/** How the water leans at a place on the lake: small waves of every size, of which the eye always sees the same, and all rings. */
const leaning = (here: vec3, at: vec2, drift: vec2, much: number) => {
  const level = log(1 / here.z) / 0.6931
  const whole1 = floor(level)
  const wide = 430 * scale() * pow(2, whole1)
  const lie = vec2(here.xy)
  // The farther off, the flatter you see it, and the more waves lie in one spot.
  const fine = max(log((512 / wide / here.z / max(flatness(here.z), 0.01)) * max(px, 0.66)) / 0.6931 - 1.1, 0)
  const a = ripple.sample(vec2((lie + drift) / wide), fine).xy
  const b = ripple.sample(vec2((lie + drift * 1.6) / (wide * 2) + 0.37), max(fine - 1, 0)).xy
  const wet = swell.sample(vec2(at.x / size.x, at.y / horizon()), 0).xy
  return vec4(vec2(mix(a, b, fract(level)) * vec2(0.0068, 0.0052) * much + wet), wet)
}


// ── Splashes ────────────────────────────────────────────────────────────────
// Water in the air: the crown and the jet of a press on the lake, the small ones of the rain, and what the
// leaves pour out. All are drops, drawn long as they are fast.
const CROWN = 18
const SPURTS = 64
const POUR = 15
const drops = shapes(
  { count: 4, instances: 3 * CROWN + SPURTS + LEAVES * POUR, cover: 0.05, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
    let at = vec2(0)
    let go = vec2(0, 1)
    let wide = 1
    let long = 1
    let light = 0
    if (n < 3 * CROWN - 0.5) {
      const hit = mind(4 + whole(n, CROWN))
      const i = mod(n + 0.5, CROWN) - 0.5
      // On a leaf it only sprinkles.
      const isWet = ((hit.w > 0.9 && hit.w < 1.9) || (hit.w > 3.9 && hit.w < 4.9 && i < CROWN - 3.5)) && hit.z < 1.4
      // Far ones are larger than they should be, like their rings, or you would not see them.
      const close = clamp(1 - hit.y / horizon(), 0.05, 1)
      const near = pow(close, 0.45) * k * (hit.w > 1.2 && hit.w < 2 ? 0.6 : 1)
      if (isWet) {
        const own = hash(i * 2.7 + hit.x)
        const other = hash(i * 5.1 + hit.y)
        const age = hit.z
        if (i > CROWN - 3.5) {
          // The jet that shoots up where the crown falls in, and the drops it lets go.
          const part = CROWN - 1 - i
          const since = age - 0.16
          const speed = 300 + 52 * part
          const high1 = speed * since - 520 * since * since
          at = vec2(hit.xy + vec2((own - 0.5) * 6 * part, part < 0.5 ? high1 * 0.42 : high1) * near)
          wide = (part < 0.5 ? 3.2 : 3.6 - 0.7 * part) * near
          long = part < 0.5 ? max(high1 * 0.5, 1) * near : wide * (1.1 + abs(speed - 1040 * since) / 420)
          light = step(0, since) * step(0, high1) * 0.9
        } else {
          const round1 = ((i + 0.6 * own) / (CROWN - 3)) * 2 * PI
          const rise = 150 + 150 * other
          const out = 46 + 50 * own
          const high1 = rise * age - 460 * age * age
          at = vec2(hit.xy + vec2(cos(round1) * (12 + out * age), sin(round1) * (12 + out * age) * flatness(close) + high1) * near)
          go = vec2(cos(round1) * out, rise - 920 * age)
          wide = (1.3 + 1.5 * own) * near
          long = wide * (1.2 + length(go) / 95)
          light = step(0, high1) * (0.5 + 0.5 * other)
        }
      }
    } else if (n < 3 * CROWN + SPURTS - 0.5) {
      // Where a drop of rain lands, a thin spurt stands up for a moment.
      const drop = landing(n - 3 * CROWN)
      const under = vec2((drop.xy - mind(0).xy) / vec2(UMBRELLA.x, UMBRELLA.x * 0.5) / k)
      const t = drop.w / 0.24
      const high1 = 15 * drop.z * k * t * (1 - t) * 4
      at = vec2(drop.xy + vec2(0, high1 * 0.5))
      wide = max(1.5 * drop.z * k, 0.5)
      long = max(high1 * 0.5, 0.6)
      light = step(t, 1) * 0.75 * mind(3).z * (1 - isOpen() * smoothstep(1.15, 0.85, length(under)))
    } else {
      const i = whole(n - 3 * CROWN - SPURTS, POUR)
      const m = n - 3 * CROWN - SPURTS - i * POUR
      const pours = pond(i, 2).y
      const from = lip(i)
      const foot = BOOK.at(LEAF_AT + i).w * k
      const drop = max(from.y - foot, 20)
      const last = sqrt((2 * drop) / 900)
      const at0 = fract(m / POUR + clock() * (4 / last / 8))
      const t = at0 * last
      const way = pond(i, 2).z
      const own = hash(m * 3.3 + floor(m / POUR + clock() * (4 / last / 8)) * 7.7)
      at = vec2(from + vec2(way * 26 * t + (own - 0.5) * (5 + 22 * t), 6 * t - 450 * t * t))
      go = vec2(way * 26, -900 * t - 30)
      wide = (2.6 - 1.2 * at0) * k * (0.7 + 0.6 * own)
      long = wide * (2.2 + t * 14)
      light = smoothstep(0.02 + 0.5 * own, 0.12 + 0.5 * own, pours) * 0.9
    }
    light *= shown() * (1 - 0.8 * words(at))
    const way = vec2(go / max(length(go), 0.01))
    const spot = vec2(at + way * corner.y * (long + 0.5 * px) + vec2(-way.y, way.x) * corner.x * (wide + 0.5 * px))
    return { at: vec2((spot / size) * 2 - 1), a: vec4(corner, light, 0), hide: light < 0.02 }
  },
  s => {
    const r2 = dot(s.a.xy, s.a.xy)
    const body = smoothstep(1, 0.6, r2)
    // Clear drops: dark in the middle, lit where they bend the moon.
    const spark = exp(-dot(vec2(s.a.xy - vec2(0.3, 0.35)), vec2(s.a.xy - vec2(0.3, 0.35))) * 9)
    const color = vec3(SILVER * (0.16 + 0.34 * r2 + 1.1 * spark) * (1 + 2 * flash()))
    return vec4(vec3(sqrt(color) * body * s.a.z), body * s.a.z * 0.8)
  },
)


// ── The rain ────────────────────────────────────────────────────────────────
const STREAKS = 360
/** Where the umbrella's cloth is above a place that is `aside` of its middle (in halves of its width). */
const cloth = (aside: number) => UMBRELLA.y * scale() * sqrt(max(1 - aside * aside, 0))
const rain = shapes(
  { count: 4, instances: STREAKS, cover: 0.28, draw: 'strip' },
  (vertex, i) => {
    const k = scale()
    // Some fall right before you, most farther out: thinner, slower to the eye, and paler.
    const kind = i < 64 ? 0 : i < 190 ? 1 : 2
    const near = kind < 0.5 ? 1 : kind < 1.5 ? 0.62 : 0.36
    const now = beat(i + 400, mix(1.5, 0.62, near) * (0.85 + 0.3 * hash(i * 1.9)))
    const key = i * 3.71 + now.x * 1.93
    const long = mix(26, 86, near) * (0.7 + 0.6 * hash(key + 0.3)) * k
    // Far ones end on the lake, near ones leave the window.
    const low = kind < 0.5 ? -long : horizon() * (kind < 1.5 ? 0.62 * hash(key + 0.9) : 0.35 + 0.6 * hash(key + 0.9))
    const y = mix(size.y + long, low, now.y)
    const lean = slant()
    const x0 = (hash(key) * 1.16 - 0.08) * size.x
    let x = x0 - lean * (size.y * 0.5 - y)
    const hand = mind(0)
    const way = mind(1)
    const open = isOpen()
    // A quick hand stirs the air.
    const gap = vec2(vec2(x, y) - hand.xy)
    const stirred = clamp(way.x / 2600, -0.5, 0.5) * exp(-dot(gap, gap) / (52000 * k * k)) * open
    const tilt = lean - stirred
    x += stirred * 60 * k * near
    // None falls below the umbrella.
    const top = canopy()
    const aside = (x - top.x) / (UMBRELLA.x * k)
    const roof = top.y + cloth(aside)
    const isUnder = kind < 1.5 && abs(aside) < 1.02 && y < roof + long * 0.5 && y > hand.y - 330 * k
    const dry = isUnder ? 1 - open * smoothstep(-330 * k, -210 * k, y - hand.y) : 1
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2))
    const wide = mix(0.62, 1.25, near) * k + 0.45 * px
    const spot = vec2(x + corner.x * wide + tilt * corner.y * long, y + corner.y * long)
    // Rain is brightest where the moon stands behind it.
    const away = vec2(vec2(x, y) - moonAt())
    const lit = 0.34 + 1.15 * exp(-dot(away, away) / (150000 * k * k)) + 1.5 * flash()
    const power = mind(3).z
    const light = lit * mix(0.62, 0.42, near) * dry * (1 - 0.74 * words(vec2(x, y + long * 0.5))) * smoothstep(0, 0.06, now.y) * shown() * step(hash(i * 5.7), power * 1.25)
    return { at: vec2((spot / size) * 2 - 1), a: vec4(corner.x, corner.y, light, wide), hide: light < 0.008 }
  },
  s => {
    const body = exp(-s.a.x * s.a.x * 2.2) * smoothstep(0, 0.3, s.a.y) * smoothstep(1, 0.55, s.a.y)
    const light = body * s.a.z
    return vec4(vec3(SILVER * light), light * 0.35)
  },
)

// ── The umbrella ────────────────────────────────────────────────────────────
// Clear, so all you see of it is the light on its rim, its ribs, and the water that runs over it.
const RIBS = 8
const umbrella = shapes(
  { count: 4, instances: 1, cover: 0.042, draw: 'strip' },
  vertex => {
    const k = scale()
    const open = isOpen()
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
    const at = canopy()
    const half = vec2(UMBRELLA.x * 1.2, 72)
    const sway = clamp(mind(1).x / 5200, -0.3, 0.3)
    const spot = turned(vec2(corner * half), sway)
    return {
      at: vec2(((at + vec2(0, 14 * k) + spot * k) / size) * 2 - 1),
      a: vec4(corner * half + vec2(0, 14), open * (1 - 0.5 * words(at)), 0),
      hide: open < 0.01,
    }
  },
  s => {
    const q = vec2(s.a.x / UMBRELLA.x, s.a.y / UMBRELLA.y)
    // It opens from its stick outward.
    const grown = 0.35 + 0.65 * s.a.z
    const u = q.x / grown
    const round1 = 1 - u * u - max(q.y, 0) * max(q.y, 0)
    // Around the stick: 0 at the tip, 1 at the rim. The front half is seen, bulging toward you.
    const deep = sqrt(max(1 - max(q.y, 0) * max(q.y, 0), 0.0001))
    const turn1 = clamp(u / deep, -1, 1)
    const angle = atan(turn1, sqrt(max(1 - turn1 * turn1, 0.0001)))
    const rib = (angle / PI) * RIBS + 0.5
    const nearRib = abs(fract(rib) - 0.5) * 2
    // The rim hangs in bows between the ribs' tips.
    const sag = 0.13 * (1 - (1 - nearRib) * (1 - nearRib)) - 0.2 * sqrt(max(1 - u * u, 0))
    const fine = 1.4 / UMBRELLA.y
    const isCloth = smoothstep(0, 0.02, round1) * smoothstep(sag - fine, sag + fine, q.y)
    const edge = exp(-abs(q.y - sag) / 0.022) * step(abs(u), 1)
    const outline = exp(-max(round1, 0) / 0.05) * step(0, round1) * step(sag, q.y)
    const spoke = exp(-(1 - nearRib) * deep * 26) * isCloth
    // Water runs down it, faster and thicker toward the rim.
    const down = 1 - q.y
    const lane = floor(rib * 5)
    const own = hash(lane * 1.31)
    const run = fract(down * 1.1 - clock() * (0.5 + 0.35 * own) + own * 7)
    const across = fract(rib * 5) - 0.5
    const bead = exp(-across * across * 38) * smoothstep(0.7, 0.97, run) * smoothstep(1, 0.985, run) * smoothstep(0, 0.3, down)
    // Drops burst on it all the time.
    let burst = 0
    for (let n = 0; n < 9; n++) {
      const now = beat(n + 900, 0.34 + 0.2 * hash(n * 1.7))
      const key = n * 5.3 + now.x * 2.7
      const x = (hash(key) * 2 - 1) * 0.93
      const y = sqrt(max(1 - x * x, 0)) * (0.35 + 0.65 * hash(key + 0.4))
      const off = vec2((q - vec2(x, y)) * vec2(UMBRELLA.x, UMBRELLA.y))
      const wide = 1.5 + 9 * now.y
      const r = length(vec2(off.x, off.y * 1.5))
      burst += (exp(-(r - wide) * (r - wide) * 0.6) * (1 - now.y) + 1.6 * exp(-r * r * 0.35) * smoothstep(0.35, 0, now.y)) * step(-0.05, q.y)
    }
    const toMoon = normalize(vec2(moonAt() - canopy()))
    const facing = 0.55 + 0.45 * dot(vec2(u, max(q.y, 0)), toMoon)
    const gloss = exp(-dot(vec2(vec2(u, q.y) - toMoon * vec2(0.62, 0.62)), vec2(vec2(u, q.y) - toMoon * vec2(0.62, 0.62))) / 0.03)
    // The stick, down to your pointer, with a hook at its end.
    const stick = exp(-abs(s.a.x) / 0.55) * step(s.a.y, UMBRELLA.y + 5) * step(-30, s.a.y)
    const light = (isCloth * (0.02 + 0.05 * gloss) + edge * 0.3 * facing + outline * 0.42 * facing + spoke * 0.1 + bead * 0.34 * isCloth + burst * 0.2 + stick * 0.3) * (1 + 2.5 * flash())
    return vec4(vec3(SILVER * light * s.a.z), min(light * 0.4 + 0.05 * isCloth, 1) * s.a.z)
  },
)


// ── The whole picture ───────────────────────────────────────────────────────
// The night is drawn in two parts, sky and lake, so that neither has to pay for the other.
const back = picture(() => vec4(0.05, 0.04, 0.1, 1))
const DEEP = vec3(0.0032, 0.0025, 0.0092)
const upper = shapes(
  { count: 4, cover: 0.61, draw: 'strip' },
  vertex => ({
    at: vec2(mod(vertex, 2) * 2 - 1, mix((horizon() / size.y) * 2 - 1, 1, floor(vertex / 2))),
    a: vec4(clock(), shown(), flash(), shown() * hush()),
  }),
  s => {
    const at = vec2(s.point)
    const k = scale()
    const far = length(vec2(at - moonAt())) / (ORB * k)
    const seen = heaven(at, far, s.a.w)
    // Mist lies along the far shore.
    const bank = exp((horizon() - at.y - 4 * k) / (19 * k)) * (0.68 + 0.2 * sin(at.x * 0.011 + s.a.x * 0.12) + 0.12 * sin(at.x * 0.027 - s.a.x * 0.19))
    const color = vec3(seen.rgb + MIST * bank * (0.6 + 2.5 * s.a.z) * s.a.y)
    return vec4(vec3(sqrt(calm(color, words(at))) + dust(s.pixel)), 1)
  },
)
/** The moon, with the clouds and the mountain before it. */
const orb = shapes(
  { count: 4, cover: 0.155, draw: 'strip' },
  vertex => ({
    at: vec2(((moonAt() + vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1) * ORB * 1.03 * scale()) / size) * 2 - 1),
    a: vec4(prompt().z * size.x - 42 * scale(), prompt().z > 0.01 ? 176 * scale() : 1, 0, 0),
    b: vec4(shown() * hush(), 0, 0, 0),
    hide: shown() < 0.01,
  }),
  s => {
    const at = vec2(s.point)
    const gap = vec2((at - moonAt()) / (ORB * scale()))
    const far = length(gap)
    const face = moon.sample(vec2(gap / FACE / 2 + 0.5))
    const soft = 0.9 * px / (ORB * scale())
    const cover = smoothstep(1 + soft, 1 - soft, far) * heaven(at, far, 1).w * s.b.x
    // It is not cut by the edge of the words: its side toward them lies in shade.
    const shade = 0.1 + 0.9 * smoothstep(s.a.x, s.a.x + s.a.y, at.x + 0.16 * (moonAt().y - at.y))
    const color = vec3(DISC * mix(vec3(1), SEAS, face.y) * face.x * shade + vec3(0.004, 0.003, 0.009))
    return vec4(vec3(sqrt(calm(color, words(at) * 0.15)) * cover), cover)
  },
)
const lower = shapes(
  { count: 4, cover: 0.41, draw: 'strip' },
  vertex => ({
    at: vec2(mod(vertex, 2) * 2 - 1, mix(-1, (horizon() / size.y) * 2 - 1, floor(vertex / 2))),
    a: vec4(clock() * 9, clock() * -14, flash(), shown()),
    b: vec4(hush(), 0, 0, 0),
  }),
  s => {
    const at = vec2(s.point)
    const k = scale()
    const f = focal()
    const here = onLake(at)
    const below = horizon() - at.y
    const across = at.x - size.x * 0.5
    const lean = leaning(here, at, vec2(s.a.xy), s.a.w)
    // The way your look bounces off the water.
    const tall = below + f * lean.y + across * lean.x
    const up = 2 * tall - below
    const away = max(f - 2 * lean.y * tall, f * 0.3)
    const seen = vec2(size.x * 0.5 + ((across - 2 * lean.x * tall) * f) / away, horizon() + (max(up, 1 + below * 0.03) * f) / away)
    const steep = clamp(tall / sqrt(across * across * 0.25 + below * below + f * f), 0, 1)
    // Seen flat it is a mirror, and steep you look into it.
    const flat = (1 - steep) * (1 - steep)
    const shine = 0.035 + 0.965 * flat * flat
    const from = vec2((seen - moonAt()) / (ORB * k))
    const soft = clamp(fwidth(length(from)) * 0.75, 0.03, 0.8)
    const above = heaven(vec2(clamp(seen.x, 2, size.x - 2), min(seen.y, size.y - 2)), length(from), s.a.w * s.b.x)
    // Its edge in the water is as soft as the waves spread it.
    const moonly = smoothstep(1 + soft, 1 - soft, length(from)) * above.w * s.a.w * s.b.x
    const mirrored = vec3(above.rgb + DISC * 0.6 * moonly)
    // The side of a ring that faces the moon catches its light.
    const side = (moonAt().x - at.x) / k
    const glint = max(lean.z * clamp(side / 420, -1, 1) * -0.6 - lean.w, 0) * exp(-abs(side) / 900)
    let color = vec3(mirrored * shine + DEEP * (1 - shine) + vec3(0.17, 0.135, 0.3) * glint * (1 + 6 * s.a.z))
    color = vec3(color + MIST * exp(-below / (13 * k)) * (0.45 + 2.5 * s.a.z) * s.a.w)
    return vec4(vec3(sqrt(calm(color, words(at))) + dust(s.pixel)), 1)
  },
)

export default shader({ fps: 30, passes: [grain, ripple, moon, land, skin, dew, kin, memory, sky, swell, ringing, back, upper, orb, lower, bolt, stalks, leaves, flowers, guests, drops, rain, umbrella] })
