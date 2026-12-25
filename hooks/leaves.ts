// The edge of a wood at the end of an October day. The sun sinks behind the hills and lights up the
// mist, a maple lets go of its leaves over a floor that is covered with them, and someone left a
// pumpkin there with a candle in it. Every leaf is a curled sheet in a shade of its own, somewhere
// from red to amber. What lights it all is that sun, the candle, and the lantern your pointer carries.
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
  exp,
  first,
  floor,
  fract,
  fwidth,
  int,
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
  unsigned,
  values,
  vec2,
  vec3,
  vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// `awake` drops to 0 when another theme is picked. `rises` is 1 in a scene that takes over from
// another one. The app holds the old scene still for a good second while it loads the new one, so
// all but the plain wood melts away first: a still wood doesn't look stuck.
const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the plain wood, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3), so this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
/** As `hash`, but the same to the last bit wherever it is worked out: the still picture grows its branch by it too. */
const luck = (n: number, own: number) => {
  let h = int(int(n) * 374761393 + int(own) * 668265263)
  h = int((h ^ (h >>> 13)) * 1274126177)
  return unsigned(int(h ^ (h >>> 16))) / 4294967296
}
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

/** A point of the branch, measured from the window's top right corner. */
const fromCorner = (x: number, y: number) => vec2(size.x - x * scale(), size.y - y * scale())
/** A point of the ground, measured from the window's bottom right corner. */
const fromFoot = (x: number, y: number) => vec2(size.x - x * scale(), y * scale())

/** The big trunk on the left, and the limb of it an owl sits on: how far from the left (past the app's side panel), and how high up. */
const TRUNK = 78
const PERCH = vec2(158, 548)
const fromLeft = (x: number) => 262 + x * scale()
const owlAt = () => vec2(fromLeft(PERCH.x), PERCH.y * scale())

/**
 * 1 where the app has words: its title bar, the column over the prompt box, the theme button right of
 * that, and a side panel on either side. It fades out over a long way, so that no edge shows.
 */
const words = (at: vec2) => {
  // Nor does a straight line, where a bright glow is held back.
  const x = at.x + 24 * sin(at.y * 0.0093 + 1.1) + 13 * sin(at.y * 0.0217 + 0.4)
  const bar = smoothstep(size.y - 150, size.y - 40, at.y)
  const box = prompt()
  const left = box.x * size.x
  const right = box.z * size.x
  const column = smoothstep(left - 130, left + 50, x) * smoothstep(right + 135, right - 55, x)
  // A panel on one side pushes the prompt box to the other: twice as far off center is its width.
  const lean = left + right - size.x
  const panel = lean > 0 ? smoothstep(lean + 110, lean - 4, x) * step(80, lean) : smoothstep(size.x + lean - 110, size.x + lean + 4, x) * step(80, -lean)
  const button = smoothstep(120, 55, abs(at.x - right - 42)) * smoothstep(78, 34, at.y)
  const all = max(bar, max(max(column, button), panel) * step(0.01, box.z))
  return all * all
}

/**
 * Hold a color back where `behind` is 1 (behind words): what is dark stays as it is, and nothing gets
 * too bright to read on. The more it is held back the redder it gets, as an ember does: orange that
 * is only darkened is brown.
 */
const calm = (color: vec3, behind: number) => {
  const over = (behind * dot(color, vec3(0.2126, 0.7152, 0.0722))) / 0.066
  const left = 1 / sqrt(1 + over * over)
  return vec3(color * left * mix(vec3(1.2, 0.74, 0.4), vec3(1), left))
}

// ── The light ───────────────────────────────────────────────────────────────
const KEY = vec3(-0.3, 0.62, 0.725)
/** How far from the right the sun stands: nearer to the edge in a narrow window, so that no words come before it. */
const sunX = () => mix(98, 50, smoothstep(1420, 1270, size.x))
/** Where it stands, and how wide it is. */
const sunAt = () => fromFoot(sunX(), 350)
const SUN_WIDE = 41

/**
 * The sky and the mist before it, `from` the sun's middle: orange along the hills, ember red above
 * them, and high up the plum of the dusk. The same orange, only darker, would be brown.
 */
const glow = (from: vec2) => {
  const r = length(vec2(from * vec2(1, 1.12)))
  // Along the hills the whole sky glows.
  const low = exp(-abs(from.y + 14) / 190)
  return vec3(
    vec3(0.7, 0.22, 0.028) * exp(-r / 58) +
      vec3(0.36, 0.083, 0.006) * exp(-r / 160) +
      vec3(0.13, 0.0235, 0.0008) * low * exp(-r / 520) +
      vec3(0.41, 0.06, 0.0006) * low * (0.72 + 0.28 * exp(-r / 600)) +
      vec3(0.045, 0.0035, 0.0018) * exp(-r / 1200),
  )
}

// ── Drawn once: noise, and one of each leaf ─────────────────────────────────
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
    long += part * noise(p.uv.x * wide * 8, p.uv.y * wide + o * 7 + 2, wide * 8)
    part *= 0.5
    wide *= 2
  }
  return vec4(broad, fine, long, hash(p.cell.x + p.cell.y * 57.31))
})

// The lobes of one half of a maple leaf, from the tip to the foot: which way each points (sine,
// cosine), how long it is and how wide.
const LOBE = [
  [0, 1, 1, 0.172],
  [0.643, 0.766, 0.93, 0.162],
  [0.982, 0.19, 0.74, 0.134],
  [0.848, -0.53, 0.43, 0.094],
]

/**
 * A maple leaf at (u, v), measured from where its stalk joins it, the middle lobe being 1 long:
 * x is below 0 inside, y is how near a vein is, and zw tilts its normal.
 */
const maple = (u0: number, v0: number, seed: number) => {
  // No two halves are alike, and no lobe is quite straight.
  const u = u0 + 0.05 * sin(v0 * 3.1 + seed * 40) * v0
  const v = v0 + 0.045 * sin(u0 * 3.7 + seed * 23)
  const side = u < 0 ? -1 : 1
  const x = abs(u)
  let edge = length(vec2(x, v)) - 0.2
  let vein = 0
  let fold = vec2(0)
  let best = 9
  for (let i = 0; i < 4; i++) {
    const way = vec2(LOBE[i]![0]!, LOBE[i]![1]!)
    const long = LOBE[i]![2]! * (0.93 + 0.14 * fract(seed * (7.3 + i * 3.1) + side * 0.21))
    const wide = LOBE[i]![3]!
    const a = x * way.x + v * way.y
    const c = x * way.y - v * way.x
    const t = a / long
    const s = clamp((t - 0.3) / 0.7, 0, 1)
    // Widest before the middle, then drawn out to a fine point, with small teeth on the way.
    const teeth = (fract(a * 13 - abs(c) * 5 + seed * 5) - 0.5) * 0.026 * smoothstep(0.2, 0.4, t) * smoothstep(1.02, 0.8, t)
    const half = wide * smoothstep(-0.35, 0.42, t) * (1 - s) * (1 + 0.62 * s) + teeth
    const own = a < 0 ? length(vec2(x, v)) : max((abs(c) - half) * 0.88, (t - 1) * long)
    edge = min(edge, own)
    // The nearest rib rules the sheet around it: it folds up a little on both sides of the rib.
    const near = abs(c) + (a < 0 ? 1 : 0)
    const reach = near / (wide + 0.02)
    if (reach < best) {
      best = reach
      const thin = mix(0.02, 0.006, clamp(t, 0, 1))
      const rib = smoothstep(thin * 1.7, thin * 0.4, near) * step(t, 0.97)
      const twig = fract(a * 9.5 - abs(c) * 7 + seed * 3)
      const small = smoothstep(0.17, 0.02, abs(twig - 0.5)) * smoothstep(0.02, 0.05, near) * 0.42 * smoothstep(1, 0.7, t)
      vein = max(rib, small)
      const slope = (c < 0 ? -1 : 1) * (0.34 * smoothstep(0, 0.02, near) + 0.16 * small) * smoothstep(0, 0.25, a)
      fold = vec2(way.y * slope * side, -way.x * slope)
    }
  }
  return vec4(edge, vein, fold)
}

/** An oak leaf (`round` 1), or the plain leaf of a beech (0), told in the same way. */
const plain = (u0: number, v0: number, seed: number, round: number) => {
  const u = u0 + 0.07 * sin(v0 * 2.6 + seed * 9) - 0.03
  const t = clamp((v0 + 0.3) / 1.28, 0, 1)
  const belly = sin(PI * pow(t, mix(0.86, 1.25, round)))
  // An oak's edge goes in and out in round lobes, a beech's in small teeth, one to a vein.
  const beat = t * 4.6 + (u < 0 ? 0.32 : 0)
  const lobes = 1 - 0.46 * round * smoothstep(0.2, 0.95, abs(sin(beat * PI))) * smoothstep(1, 0.86, t)
  const teeth = 0.014 * (1 - round) * (fract(t * 11 - abs(u) * 2) - 0.5)
  const half = mix(0.37, 0.4, round) * pow(max(belly, 0), mix(0.8, 0.72, round)) * lobes + teeth
  const edge = max((abs(u) - half) * 0.8, max(-0.3 - v0, v0 - 0.98))
  const near = abs(u)
  const rib = smoothstep(0.022, 0.006, near) * step(t, 0.98)
  const twig = fract(mix(t * 11 - near * 7, beat + 0.5 - near * 2.2, round))
  const small = smoothstep(0.13, 0.02, abs(twig - 0.5)) * smoothstep(0.015, 0.05, near) * 0.5
  // Between its veins it stands up in low waves.
  const wave = (twig - 0.5) * 0.5 * smoothstep(0.02, 0.08, near)
  return vec4(edge, max(rib, small), vec2((u < 0 ? -1 : 1) * 0.3 * smoothstep(0, 0.03, near), wave))
}

/**
 * The sheet has eight cells, each this many leaf lengths wide: five maples, an oak and two of a
 * beech. It keeps how far each spot is from the leaf's edge, its tone (ribs are pale, worn spots
 * dark), and which way it is folded.
 */
const CELL = 1.84
const sheet = buffer({ size: [1024, 512], once: true, filter: 'mipmap' }, p => {
  const spot = vec2(p.uv * vec2(4, 2))
  const kind = floor(spot.x) + 4 * floor(spot.y)
  const u = (fract(spot.x) - 0.5) * CELL
  const v = (fract(spot.y) - 0.5) * CELL + 0.355
  const seed = hash(kind * 3.7 + 1.9)
  const leaf = kind < 4.5 ? maple(u, v, seed) : plain(u, v, seed, kind < 5.5 ? 1 : 0)
  const worn = grain.sample(vec2(u * 0.15 + kind * 0.37, v * 0.15 + kind * 0.61))
  const tone = 0.5 + 0.75 * (worn.x - 0.5) - 0.34 * smoothstep(0.6, 0.7, worn.y)
  return vec4((leaf.x + 0.1) / 0.36, mix(tone, 0.96, leaf.y * 0.72), leaf.zw / 1.1 + 0.5)
})
/** What the sheet keeps, read back: (distance from the edge, below 0 inside; tone; fold). */
const unfold = (kept: vec4) => vec4(kept.x * 0.36 - 0.1, kept.y, (kept.zw - 0.5) * 1.1)

/** Where on the sheet leaf `kind` has its point (u, v), and how far that point is out of its cell. `flip` -1 turns it over. */
const cellOf = (u: number, v: number, kind: number, flip: number) => {
  const at = vec2(vec2(u * flip, v - 0.355) / CELL)
  const held = vec2(clamp(at, -0.485, 0.485))
  return vec3((mod(kind, 4) + 0.5 + held.x) / 4, (floor(kind / 4) + 0.5 + held.y) / 2, length(vec2(at - held)) * CELL)
}

// ── The branch ──────────────────────────────────────────────────────────────
const LIMBS = 8
// The scene may have only so many tables, so this one holds four.
const SHAPE = table([
  // each limb: five points it runs through
  [-30, 128, 0, 0],
  [78, 96, 0, 0],
  [196, 92, 0, 0],
  [324, 76, 0, 0],
  [440, 92, 0, 0],
  [52, 102, 0, 0],
  [74, 158, 0, 0],
  [92, 222, 0, 0],
  [84, 286, 0, 0],
  [96, 344, 0, 0],
  [-20, 172, 0, 0],
  [14, 222, 0, 0],
  [30, 292, 0, 0],
  [26, 372, 0, 0],
  [48, 452, 0, 0],
  [150, 94, 0, 0],
  [172, 136, 0, 0],
  [184, 180, 0, 0],
  [206, 222, 0, 0],
  [204, 262, 0, 0],
  [246, 87, 0, 0],
  [270, 116, 0, 0],
  [282, 146, 0, 0],
  [306, 172, 0, 0],
  [312, 200, 0, 0],
  [336, 77, 0, 0],
  [362, 106, 0, 0],
  [372, 128, 0, 0],
  [394, 146, 0, 0],
  [402, 168, 0, 0],
  [120, 93, 0, 0],
  [158, 68, 0, 0],
  [204, 60, 0, 0],
  [250, 44, 0, 0],
  [292, 46, 0, 0],
  [28, 292, 0, 0],
  [62, 330, 0, 0],
  [100, 372, 0, 0],
  [122, 414, 0, 0],
  [120, 446, 0, 0],
  // each limb: its half-width at each end, the limb it grows from (-1: none) and how far along that
  [8.5, 1.1, -1, 0],
  [3.2, 0.8, 0, 0.22],
  [4, 0.9, -1, 0],
  [2.5, 0.7, 0, 0.41],
  [1.9, 0.6, 0, 0.61],
  [1.5, 0.6, 0, 0.78],
  [2.2, 0.7, 0, 0.33],
  [1.9, 0.6, 2, 0.5],
  // each limb: how large its leaves are, how far along they start, how many pairs all limbs before it have
  [31, 0.22, 0, 0],
  [34, 0.26, 10, 0],
  [36, 0.2, 17, 0],
  [32, 0.3, 25, 0],
  [28, 0.32, 30, 0],
  [25, 0.4, 34, 0],
  [27, 0.25, 37, 0],
  [32, 0.3, 42, 0],
  // the corners of the outline that just holds a leaf, from its middle
  [0.000, 0.710, 0, 0],
  [0.661, 0.413, 0, 0],
  [0.771, -0.280, 0, 0],
  [0.354, -0.695, 0, 0],
  [-0.354, -0.695, 0, 0],
  [-0.789, -0.256, 0, 0],
  [-0.675, 0.390, 0, 0],
])
const bendAt = (i: number) => vec2(SHAPE.at(i).xy)
const girthOf = (limb: number) => SHAPE.at(40 + limb)
const leafyAt = (limb: number) => vec3(SHAPE.at(48 + limb).xyz)
const tipAt = (i: number) => vec2(SHAPE.at(56 + i).xy)

/** Leaves out of focus behind the rest, pairs along the limbs, and three at the tip of each limb. */
const FAR = 54
const PAIRS = 46
const NEAR = PAIRS * 2 + LIMBS * 3
const LEAVES = FAR + NEAR

/** Where limb l is, t of the way along it, and which way it runs there. */
const along = (l: number, t: number) => {
  const at = min(floor(t * 4), 3)
  const f = t * 4 - at
  const p0 = bendAt(l * 5 + max(at - 1, 0))
  const p1 = bendAt(l * 5 + at)
  const p2 = bendAt(l * 5 + at + 1)
  const p3 = bendAt(l * 5 + min(at + 2, 4))
  return {
    spot: vec2(0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f)),
    run: vec2(0.5 * (p2 - p0 + 2 * (2 * p0 - 5 * p1 + 4 * p2 - p3) * f + 3 * (3 * p1 - p0 - 3 * p2 + p3) * f * f)),
  }
}
/** The angle `part` of the way from a to b, the short way round. */
const toward = (a: number, b: number, part: number) => a + (mod(b - a + PI, 2 * PI) - PI) * part

// Where every leaf grows, worked out once: (x, y, length, limb), (the way it points, its tilt, its
// lean to a side, its light), and (how far along its limb, how blurred, its own number).
const nest = buffer({ size: [170, 3], once: true, float: 32, filter: 'nearest' }, p => {
  const f = p.cell.x
  let limb = 0
  let t = 0
  let way = 0
  let long = 0
  let off = vec2(0)
  let light = 0
  let blur = 0
  if (f < FAR) {
    // In no order, around the limbs.
    limb = floor(luck(f, 1) * LIMBS)
    t = 0.15 + 0.85 * luck(f, 2)
    way = -PI / 2 + 3 * (luck(f, 3) - 0.5)
    long = 24 + 16 * luck(f, 4)
    off = vec2((vec2(luck(f, 5), luck(f, 6)) - 0.5) * vec2(92, 84))
    light = 0.3 + 0.26 * luck(f, 7)
    blur = 0.1 + 0.14 * luck(f, 8)
  } else {
    // Shuffled, so that no limb lies on top of another with all its leaves.
    const n = mod((f - FAR) * 37 + 11, NEAR)
    if (n < PAIRS * 2) {
      // Two by two on both sides, as a maple grows them. All hang down a little.
      const pair = floor(n / 2)
      for (let i = 1; i < LIMBS; i++) {
        limb = pair >= leafyAt(i).z ? i : limb
      }
      const own = leafyAt(limb)
      const many = (limb > LIMBS - 1.5 ? PAIRS : leafyAt(limb + 1).z) - own.z
      t = own.y + ((1 - own.y) * (pair - own.z + 0.35 + 0.3 * luck(pair, 11))) / (many + 0.15)
      const { run } = along(limb, t)
      const side = n - pair * 2 < 0.5 ? 1 : -1
      way = toward(atan(-run.y, -run.x) + side * (0.8 + 0.6 * luck(n, 12)), -PI / 2, 0.3 + 0.3 * luck(n, 13))
      long = own.x * (0.74 + 0.4 * luck(n, 14))
      light = 0.62 + 0.38 * luck(n, 15)
      blur = luck(n, 16) < 0.25 ? 0.035 : 0
    } else {
      limb = floor((n - PAIRS * 2) / 3)
      t = 1
      const { run } = along(limb, 1)
      const fan = n - PAIRS * 2 - limb * 3 - 1
      way = toward(atan(-run.y, -run.x) + 0.87 * fan + 0.28 * (luck(n, 12) - 0.5), -PI / 2, 0.35)
      long = leafyAt(limb).x * (0.8 + 0.3 * luck(n, 14))
      light = 0.78 + 0.22 * luck(n, 15)
    }
  }
  const spot = vec2(along(limb, t).spot + off)
  const own = luck(f, 21)
  if (p.cell.y < 0.5) {
    return vec4(spot, long, limb)
  }
  return p.cell.y < 1.5 ? vec4(way, 0.14 + 0.94 * pow(luck(f, 22), 1.2), 1.46 * (luck(f, 23) - 0.5), light) : vec4(t, blur, own, luck(f, 24) < 0.5 ? -1 : 1)
})

// ── What moves ──────────────────────────────────────────────────────────────
// FALLING leaves are always on their way down. LOOSE ones wait unseen, in GROUPS of EACH: a press
// shakes a group free where it lands, and a gust tears one off the branch. LYING ones are on the
// ground until something stirs them.
const FALLING = 50
const GROUPS = 4
const EACH = 6
const LYING = 38
const COUNT = 112
const LIFE = 4.8

/** The ground goes back to a line this high up, and a leaf looks this much larger with each point nearer to you. */
const FARTHEST = 236
const NEARER = 0.144
/** How high up on the screen a leaf of this length lies on the ground. */
const lands = (long: number) => (FARTHEST - long / NEARER) * scale()
/** The middle of the pumpkin with the face, and how wide it is. */
const JACK = vec2(112, 122)
const JACK_WIDE = 64

// How the leaf i is built. Those that fall are listed from far (small, slow) to near.
const fallen = (i: number) => {
  const lies = i > FALLING + GROUPS * EACH - 0.5
  const loose = i > FALLING - 0.5 && !lies
  const depth = lies ? 0.3 + 0.52 * hash(i + 0.7) : loose ? 0.5 + 0.35 * hash(i + 0.7) : i / FALLING
  const long = mix(11, 42, depth * depth)
  return {
    lies,
    loose,
    depth,
    long,
    fall: 17 + long * 0.85 + 9 * hash(i + 11.3),
    sway: 20 + 30 * hash(i + 23.9),
    rate: 0.5 + 0.6 * hash(i + 31.1),
    phase: hash(i + 47.7) * 2 * PI,
  }
}

// Two texels a leaf: (x, y, vx, vy) in points, then (turn, spin, timer, rest). Then come the
// lantern (the pointer's eased place and glow, and how many presses there have been) over the wind
// (how strong and which way, the seconds until the next gust, which way that will go, how many
// there have been), and last the candle (how near a pointer is, seconds since it was poked) over the
// owl (where it looks, seconds since it was poked, how near a pointer is).
const state: Buffer = buffer({ size: [114, 2], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const lantern = state.at(vec2(COUNT, 0))
  const wind = state.at(vec2(COUNT, 1))

  if (i > COUNT + 0.5) {
    const own = state.at(p.cell)
    const isOwl = p.cell.y > 0.5
    const middle = isOwl ? vec2(owlAt() + vec2(0, 56) * scale()) : fromFoot(JACK.x, JACK.y)
    const wide = (isOwl ? 34 : JACK_WIDE) * scale()
    // With nothing to watch, the owl looks around: a quick turn of its head, then it waits.
    const turn = floor(time / 3.1)
    let gaze = vec2(hash(turn) * 1.7 - 0.85, hash(turn + 0.5) * 0.9 - 0.6)
    let heat = 0
    let poked = min((isOwl ? own.z : own.y) + now, 99)
    for (const q of pointers) {
      if (real(q.at, q.was) && q.gone <= 0) {
        const gap = vec2((q.at - middle) / wide)
        const far = dot(gap, gap)
        heat = max(heat, exp(-0.42 * far))
        gaze = vec2(gap / (sqrt(far) + 2.2))
        if (q.down > 0.5 && q.age <= 0 && far < 1.3) {
          poked = 0
        }
      }
    }
    if (first) {
      return isOwl ? vec4(0, 0, 99, 0) : vec4(0, 99, 0, 0)
    }
    return kept(isOwl ? vec4(mix(own.xy, gaze, 1 - exp(-now * 9)), poked, mix(own.w, heat, 1 - exp(-now * 5))) : vec4(mix(own.x, heat, 1 - exp(-now * 2.6)), poked, 0, 0))
  }

  if (i > COUNT - 0.5) {
    if (p.cell.y > 0.5) {
      // Every half a minute or so, a gust that lasts a few seconds.
      let next = wind.y - now
      let way = wind.z
      let many = wind.w
      if (next < -3.6) {
        next = 13 + 25 * hash(time)
        way = hash(time * 1.7) < 0.7 ? -1 : 1
        many = mod(many + 1, 64)
      }
      const blows = next < 0 ? sin((-next / 3.6) * PI) : 0
      return first ? vec4(0, 6.5, -1, 0) : kept(vec4(mix(wind.x, blows * way, 1 - exp(-now * 3)), next, way, many))
    }
    let place = vec2(lantern.xy)
    let bright = 0
    let presses = lantern.w
    for (const q of pointers) {
      if (real(q.at, q.was) && q.gone <= 0 && q.down < 0.5) {
        bright = 1
        place = lantern.z < 0.02 ? q.at : vec2(mix(place, q.at, 1 - exp(-now * 6)))
      }
      if (q.down > 0.5 && q.age <= 0) {
        presses = mod(presses + 1, GROUPS)
      }
    }
    return first ? vec4(0) : kept(vec4(place, clamp(mix(lantern.z, bright, 1 - exp(-now * 3)), 0, 1), presses))
  }

  const me = fallen(i)
  const motion = state.at(vec2(i, 0))
  const pose = state.at(vec2(i, 1))
  let pos = vec2(motion.xy)
  let vel = vec2(motion.zw)
  let turn = pose.x
  let spin = pose.y
  let timer = pose.z
  let rest = pose.w
  const ground = lands(me.long)

  if (first) {
    pos = vec2(vec2(hash(i + 3.1), hash(i + 5.7)) * size)
    turn = hash(i + 8.9) * 2 * PI
    if (me.lies) {
      // Half of them lie around the pumpkins, the rest anywhere.
      const near = hash(i + 13.3)
      pos = vec2(near < 0.5 ? size.x - 330 * near * 2 * scale() : pos.x, ground)
      timer = 1
      rest = 1
    }
  }

  // A slow breeze to the left, and each leaf's own sway: it slips sideways, and
  // hangs for a moment at the end of each swing.
  const blow = wind.x
  const breeze = -(8 + 6 * sin(time * 0.11) + 4 * sin(time * 0.37 + 1.3)) * me.long * 0.055 + blow * (150 + 5.5 * me.long)
  const beat = time * me.rate + me.phase
  const whirl = abs(blow) * (60 + 60 * sin(time * 2.1 + me.phase))
  const air = vec2(breeze + me.sway * cos(beat), -me.fall * (0.62 + 0.42 * abs(cos(beat))) + whirl)
  const still = rest > 0.5 && timer > 0
  vel = vec2(still ? vel * exp(-now * 9) : mix(vel, air, 1 - exp(-now * 1.4)))
  spin = mix(spin, still ? 0 : 0.4 * cos(beat * 0.7) + blow * 1.6 * (hash(i + 5.5) - 0.3), 1 - exp(-now * 1.1))
  if (still && abs(blow) > 0.45 && hash(i + 7.7 + floor(time * 2.5)) < 0.05) {
    // A gust lifts what lies there, one leaf after another.
    vel = vec2(blow * 190, 60 + 110 * hash(i + time))
  }

  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    // The pointer drags the air it passes through, all along its path.
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const far = length(path)
    const part = clamp(dot(pos - q.was, path) / max(far * far, 0.01), 0, 1)
    const away = vec2(pos - (q.was + path * part))
    const gap = length(away)
    const pace = min(far / max(now, 0.004), 1300)
    const push = exp((-gap * gap) / 11000) * smoothstep(30, 260, pace) * (1 - exp(-now * 9))
    const drag = vec2((path / max(far, 0.01)) * pace * 0.36 + (away / max(gap, 1)) * pace * 0.16)
    vel = vec2(mix(vel, vec2(drag.x, still ? abs(drag.y) + 0.34 * pace * (0.4 + hash(i + 17.1)) : drag.y), push))
    spin += push * pace * 0.006 * (hash(i + 61.3) - 0.5)

    if (q.down > 0.5 && q.age <= 0) {
      // A press is a puff of wind, softer over the app than on the open sky.
      const out = vec2(pos - q.at)
      const reach = max(length(out), 1)
      const force = mix(300, 130, q.over) * exp((-reach * reach) / 30000)
      vel = vec2(vel + (out / reach) * force + vec2(0, still ? force * (0.5 + hash(i + time)) : 0))
      spin += force * 0.012 * (hash(i + 71.9) - 0.5)

      const slot = i - FALLING
      const group = floor(slot / EACH)
      const n = slot - group * EACH
      if (me.loose && abs(group - lantern.w) < 0.5 && n < mix(EACH, 2.5, q.over)) {
        const aim = ((n + 1.5 * hash(i + time)) / EACH) * 2 * PI
        const dir = vec2(cos(aim), sin(aim))
        pos = vec2(q.at + dir * (4 + 14 * hash(i + time * 0.9)))
        vel = vec2(dir * (50 + 260 * hash(i + time * 1.7)) + vec2(0, 30 + 90 * hash(i + time * 1.3)))
        spin = 5 * (hash(i + time * 2.3) - 0.5)
        timer = LIFE
        rest = 0
      }
    }
  }

  const before = pos.y
  const box = prompt()
  // A leaf lies with its middle a little above the edge, so that it seems to rest on it.
  const shelf = box.w * size.y + 1 + me.long * 0.26 * scale()
  const over = pos.x > box.x * size.x + 16 && pos.x < box.z * size.x - 16
  // Where it lies: 1 on the ground, 0 on the prompt box.
  const low = pos.y < ground + 3 * scale()

  if (me.loose) {
    // The gust that begins takes the group whose turn it is off the branch.
    const slot = i - FALLING
    if (wind.y >= 0 && wind.y - now < 0 && abs(floor(slot / EACH) - mod(wind.w, GROUPS)) < 0.5) {
      const from = nest.at(vec2(FAR + floor(hash(i + time) * NEAR), 0))
      pos = fromCorner(from.x, from.y)
      vel = vec2(wind.z * 40, 10)
      timer = LIFE + 1.4 * hash(i + time * 3)
    }
    timer = max(timer - now, 0)
    pos = vec2(pos.x + vel.x * now, max(pos.y + vel.y * now, ground))
    rest = mix(rest, pos.y <= ground + 0.5 ? 1 : 0, 1 - exp(-now * 7))
    vel = pos.y <= ground + 0.5 ? vec2(vel * exp(-now * 8)) : vel
  } else if (timer > 0) {
    // It lies on the prompt box or on the ground until its time is up or the wind takes it.
    timer = me.lies ? 1 : timer - now
    pos = vec2(pos.x + vel.x * now * 0.25, mix(pos.y, low ? ground : shelf, 1 - exp(-now * 14)))
    rest = mix(rest, 1, 1 - exp(-now * 7))
    spin = spin * exp(-now * 6)
    if (length(vel) > 70) {
      timer = low ? 0 : -1
      vel = vec2(vel.x, max(vel.y, 30))
      spin = 4 * (hash(i + time) - 0.5)
    } else if (!low && (timer <= 0 || !over)) {
      timer = -1
    } else if (timer <= 0) {
      // It has sunk in among the others.
      pos = vec2(pos.x, -999)
    }
  } else {
    pos = vec2(pos + vel * now)
    rest = mix(rest, 0, 1 - exp(-now * 5))
    if (timer > -0.5 && over && mod(i, 3) < 0.5 && !me.lies && before > shelf && pos.y <= shelf) {
      pos = vec2(pos.x, shelf)
      timer = 5 + 7 * hash(i + time)
    } else if (ground > 4 && before > ground && pos.y <= ground) {
      pos = vec2(pos.x, ground)
      timer = 6 + 8 * hash(i + time)
    }
  }
  if (!me.loose) {
    if (pos.y < -50) {
      // Back again: from the branch, or from trees out of sight above.
      const from = nest.at(vec2(FAR + floor(hash(i + time * 0.7) * NEAR), 0))
      const sky = vec2(hash(i + time) * (size.x + 80) - 40, size.y + 40 + 60 * hash(i + time * 1.9))
      pos = hash(i + time * 1.1) < 0.35 ? fromCorner(from.x, from.y) : sky
      vel = air
      timer = 0
      rest = 0
    }
    pos = vec2(mod(pos.x + 40, size.x + 80) - 40, min(pos.y, size.y + 120))
  }

  turn += spin * now
  return kept(p.cell.y < 0.5 ? vec4(pos, vel) : vec4(turn, spin, timer, rest))
})

// How far the end of each limb has swung from its place: a spring the wind and the pointer push.
const swing: Buffer = buffer({ size: [LIMBS, 1], float: 32, filter: 'nearest' }, p => {
  const c = p.cell.x
  const now = tick()
  const last = swing.at(p.cell)
  const hang = bendAt(c * 5 + 4)
  const slack = 0.4 + hang.y / 520
  const blow = state.at(vec2(COUNT, 1)).x
  let pos = vec2(last.xy)
  let vel = vec2(last.zw)
  let push = vec2(34 * sin(time * 0.62 + c * 0.7) + 30 * sin(time * 0.27 + 1.1) + blow * (210 + 90 * sin(time * 3.3 + c)), 16 * sin(time * 0.81 + c * 1.3) + 70 * abs(blow) * sin(time * 2.7 + c * 1.9))
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const gap = vec2(fromCorner(hang.x, hang.y) + pos - q.at)
    const near = exp(-dot(gap, gap) / 9000)
    push = vec2(push + clamp(path.x / max(now, 0.004), -900, 900) * near * vec2(0.55, 0) + clamp(path.y / max(now, 0.004), -900, 900) * near * vec2(0, 0.3))
    if (q.down > 0.5 && q.age <= 0) {
      vel = vec2(vel + (gap / max(length(gap), 1)) * 30 * near)
    }
  }
  vel = vec2(vel + (push * slack - pos * 19 - vel * 2.6) * now)
  pos = vec2(pos + vel * now)
  return first ? vec4(0) : kept(vec4(clamp(pos, -30, 30), clamp(vel, -160, 160)))
})

// ── What a leaf looks like ──────────────────────────────────────────────────
const cross = (a: vec3, b: vec3) => vec3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)
/** v turned by the quaternion q. */
const turned = (q: vec4, v: vec3) => vec3(v + 2 * cross(vec3(q.xyz), vec3(cross(vec3(q.xyz), v) + q.w * v)))
/** The turn b, then the turn a. */
const after = (a: vec4, b: vec4) => vec4(vec3(a.w * b.xyz + b.w * a.xyz + cross(vec3(a.xyz), vec3(b.xyz))), a.w * b.w - dot(a.xyz, b.xyz))
const aboutX = (a: number) => vec4(sin(a / 2), 0, 0, cos(a / 2))
const aboutY = (a: number) => vec4(0, sin(a / 2), 0, cos(a / 2))
const aboutZ = (a: number) => vec4(0, 0, sin(a / 2), cos(a / 2))

/** A leaf's own number, 0 to 1, to how much its lobes curl, and how far they do at (u, v). */
const curlOf = (seed: number) => 0.1 + 0.28 * fract(seed * 17.3)
const lift = (u: number, v: number, seed: number) => -curlOf(seed) * (u * u + v * v * 0.8) + 0.05 * sin(u * 4.4 + v * 3.6 + seed * 31)

/** The shades leaves come in, 0 to 1: from red over orange to amber. */
const shade = (hue: number) => vec3(0.44 + hue * (1.05 - 0.49 * hue), 0.014 + hue * hue * (0.25 + 0.12 * hue), 0.009 + 0.016 * hue * hue)
/** Every leaf draws its own, most of them orange. */
const hueOf = (own: number) => 0.06 + 0.94 * pow(own, 0.72)
/** The color of a leaf in one spot: redder and duller at its edges, paler at its ribs, dark where it is worn. */
const pigment = (hue: number, edge: number, tone: number) => {
  const rim = smoothstep(-0.075, 0, edge)
  return vec3(shade(clamp(hue + 0.55 * (tone - 0.5) - 0.2 * rim, 0, 1)) * (0.42 + 1.16 * tone - 0.2 * rim))
}

/** What the lantern that your pointer carries sends to a spot whose normal n faces you. */
const lantern = (n: vec3, at: vec2) => {
  const held = state.at(vec2(COUNT, 0))
  const toward = vec3(held.xy - at, 74)
  const reach = dot(toward, toward)
  return vec3(vec3(0.66, 0.34, 0.13) * held.z * exp(-reach / 34000) * clamp((dot(n, toward) / sqrt(reach)) * 0.8 + 0.2, 0, 1))
}

/** How high the candle burns, and flickers. Slowly: what flickers fast is hard on the eyes. */
const flame = () => {
  const own = state.at(vec2(COUNT + 1, 0))
  const wind = abs(state.at(vec2(COUNT, 1)).x)
  const flicker = 0.09 * sin(time * 2.3) + 0.07 * sin(time * 5.1 + 2 * sin(time * 0.7))
  // Poked, it ducks, and then flares up.
  const poke = exp(-own.y * 1.5) * (1 - 1.9 * exp(-own.y * 5))
  return (0.86 + flicker * (1 + 2 * wind) + 0.42 * own.x + 0.9 * poke - 0.25 * wind) * shown()
}

/** Light on a thin sheet whose normal n faces you. */
const lit = (n: vec3, at: vec2, thin: number) => {
  // The sun stands behind it, and shines through it.
  const toSun = vec2((sunAt() - at) / scale())
  const far = length(toSun)
  const strong = 0.4 + 1.6 * exp(-far / 230)
  const through = clamp(0.12 - (dot(n.xy, toSun) - 330 * n.z) * (0.88 / (far * 0.6 + 260)), 0, 1)
  const front = clamp(dot(n, KEY) * 0.78 + 0.22, 0, 1)
  const edge = 1 - n.z
  return vec3(vec3(0.68, 0.48, 0.31) * front * front + vec3(1, 0.47, 0.13) * through * thin * strong + vec3(0.09, 0.048, 0.028) + vec3(0.34, 0.13, 0.026) * edge * edge * strong + lantern(n, at))
}

/** Which leaf of the sheet the leaf `seed` is. On the branch, all are maples. */
const kindOf = (seed: number, wild: boolean) => {
  const n = fract(seed * 37.7)
  return wild ? (n < 0.68 ? floor(n * 7.35) : n < 0.82 ? 5 : n < 0.91 ? 6 : 7) : floor(n * 4.99)
}
const flipOf = (seed: number) => (fract(seed * 91.3) < 0.5 ? -1 : 1)
/** The spot (u, v) of the leaf `seed`, read from the sheet. */
const readLeaf = (u: number, v: number, seed: number, wild: boolean) => {
  const spot = cellOf(u, v, kindOf(seed, wild), flipOf(seed))
  // Seen almost from its side, it has many veins to a pixel: then a smaller copy of the sheet does. Else they turn into dots.
  const fine = max(max(fwidth(u), fwidth(v)), 0.0001)
  return vec4(unfold(sheet.sample(vec2(spot.xy), max(log(fine * 74) / 0.693, 0))) + vec4(spot.z, 0, 0, 0))
}

/**
 * One leaf, painted. `own` is what the sheet says, `hold` the turn it is in, `soft` how blurred it
 * is, `light` how much reaches it, and `behind` whether it is behind words.
 */
const paintLeaf = (u: number, v: number, own: vec4, hold: vec3, seed: number, soft: number, light: number, behind: number, at: vec2) => {
  const q = vec4(hold, sqrt(max(1 - dot(hold, hold), 0)))
  const curl = curlOf(seed)
  const wave = 0.2 * sin(4.4 * u + 3.6 * v + seed * 31)
  const n = turned(q, vec3(normalize(vec3(own.z * flipOf(seed) + 2 * curl * u - wave, own.w + 1.6 * curl * v - wave, 1))))
  // From behind you see its paler, duller underside.
  const way = n.z < 0 ? -1 : 1
  const seen = vec3(n.xy * way, max(n.z * way, 0.06))
  // Deep inside, the sheet says no more than that, so this must not be 0.
  const blur = max(fwidth(own.x) * 0.75, max(soft, 0.004))
  const cover = smoothstep(blur, -blur, own.x)
  const top = pigment(hueOf(hash(seed * 91.7 + 2.2)), own.x, own.y)
  const sheen = vec3(way < 0 ? mix(top, vec3(0.6, 0.17, 0.045), 0.28) : top)
  // A waxy leaf catches a little of the light in front.
  const gloss = pow(max(dot(seen, vec3(-0.161, 0.334, 0.929)), 0.01), 9) * (way < 0 ? 0.008 : 0.036)
  const bare = vec3(sheen * lit(seen, at, 1) * light)
  // In the shade an amber leaf turns to rust. Only darkened, it would be olive.
  const dusk = smoothstep(0.19, 0.02, dot(bare, vec3(0.2126, 0.7152, 0.0722)))
  const color = vec3(bare * mix(vec3(1), vec3(1.3, 0.52, 0.4), dusk) + vec3(1, 0.68, 0.4) * gloss * light)
  return vec4(vec3(sqrt(calm(color, behind)) * cover), cover)
}

// A leaf is a fan of seven triangles around its middle, one to each lobe, so that it bends as it
// curls. The app adds up the area of every triangle a group draws, each with a rim of a pixel and
// a half, and draws none of the group in a frame where that passes its `cover`: measure that again
// after a change to the fan.
const corner = (n: number, room: number) => {
  const piece = floor(n / 3)
  const c = n - piece * 3
  return c < 0.5 ? vec2(0, 0.36) : vec2(tipAt(mod(piece + c - 1, 7)) * (1 + room * 1.3) + vec2(0, 0.36))
}

// ── The wood, drawn once ────────────────────────────────────────────────────
/** Light that comes from the sun, `r` away from it. */
const sunlight = (r: number) => vec3(vec3(1, 0.29, 0.03) * exp(-r / 420))

/** How far (x to its side, y up from where it starts) is from a bare limb and its two forks. */
const limbs = (x: number, y: number, long: number, thick: number, own: number, wild: number) => {
  const t = x / long
  const rise = 0.1 + 0.4 * own
  // No limb runs straight.
  const kink = wild * (4 * sin(x / 17 + own * 40) + 9 * sin(x / 43 + own * 90))
  const main = y - long * (rise * t + 0.42 * t * t) - kink * t
  const slope = rise + 0.84 * t
  const flat = 1 / sqrt(1 + slope * slope)
  const wide = thick * max(1 - t, 0)
  const b = t - 0.26
  const c = t - 0.5
  const up = b > 0 ? abs(main - long * (0.5 * b + 0.9 * b * b) + kink * b) * flat * 0.8 - wide * 0.5 : 99
  const down = c > 0 ? abs(main + long * (0.8 * c - 0.5 * c * c) + kink * c) * flat - wide * 0.42 : 99
  return x < 0 || t > 1 ? 99 : min(abs(main) * flat - wide, min(up, down))
}

// What stands between you and the sky: its own light, and (w) how much of the light behind it gets
// through. From far to near: hills with trees on them, then trunks, each darker than what is behind.
const TRUNKS = 15
const land = buffer({ once: true, scale: 0.9, float: 16 }, p => {
  const k = scale()
  const q = vec2((size.x - p.point.x) / k, p.point.y / k)
  const gap = vec2((sunAt() - p.point) / k)
  const sun = sunlight(length(gap))
  const toSun = gap.x > 0 ? 1 : -1
  const fine = grain.sample(vec2(q / 88))
  let open = 1
  let color = vec3(0)
  for (let i = 0; i < 3; i++) {
    const wide = [10, 20, 37][i]!
    const tall = [13, 30, 56][i]!
    const soft = [2.6, 2, 1.8][i]!
    const thick = [0.34, 0.5, 0.72][i]!
    // The sun goes down in a gap between the hills.
    const foot = [326, 272, 216][i]! + [70, 64, 40][i]! * (grain.sample(vec2(q.x / 2600 + i * 0.31, 0.2 + i * 0.17)).x - 0.5) - [22, 18, 10][i]! * exp(-(gap.x * gap.x) / 26000)
    let crest = foot
    const col = floor(q.x / wide)
    for (let j = -1; j < 2; j++) {
      const own = hash(col + j + i * 71.3)
      const high = tall * (0.45 + 0.75 * fract(own * 53.7))
      const off = abs(q.x / wide - (col + j + 0.5 + 0.7 * (own - 0.5)))
      // Most are broad crowns. A fir stands out here and there.
      crest = max(crest, foot + high * (own > 0.8 ? 1.5 * max(1 - off * 1.7, 0) : sqrt(max(1 - off * off * 1.5, 0))))
    }
    const rough = grain.sample(vec2(q / (150 + 90 * i) + i * 0.37))
    const under = crest - q.y + (rough.y - 0.5) * (9 + 9 * i) + (fine.y - 0.5) * (2 + 6 * i)
    const there = smoothstep(-soft, soft, under)
    // The sun shines through the leaves at the edge of a crown, and here and there farther in.
    const edge = exp(-max(under, 0) / (3 + 4 * i)) + 0.7 * smoothstep(0.5, 0.66, rough.y) * exp(-max(under, 0) / (18 + 20 * i))
    const leaf = vec3(mix(vec3(0.5, 0.05, 0.004), vec3(0.78, 0.2, 0.01), rough.x))
    color = vec3(mix(color, leaf * sun * edge * (0.13 + 0.13 * i), there))
    open *= 1 - there * thick
  }
  // The trunks, from far, thin and pale to near, broad and dark. None reaches for the owl.
  const bird = (size.x - owlAt().x) / k
  for (let i = 0; i < TRUNKS; i++) {
    const near = i / (TRUNKS - 1)
    const own = hash(i * 3.17 + 1.3)
    const other = fract(own * 91.7)
    const bend = 11 * sin(q.y / 190 + own * 40) + 5 * sin(q.y / 71 + own * 90)
    const stands = 24 + 186 * mod(i * 7 + 3, 15) + 60 * (own - 0.5)
    const off = q.x - (stands + (q.y - 480) * 0.1 * (other - 0.5) + bend * 0.6)
    const foot = mix(206, 166, near)
    const wide = mix(3.5, 13, near * near) * (0.8 + 0.5 * own) * (1 - 0.0003 * q.y) + 14 * near * near * exp(-max(q.y - foot, 0) / 18)
    const soft = mix(2.4, 1.2, near)
    const lit = clamp((off / wide) * -toSun * 1.1 + (fine.z - 0.5) * 1.4, 0, 1)
    let there = smoothstep(wide + soft, wide - soft, abs(off)) * step(foot, q.y)
    let skin = vec3(vec3(0.0066, 0.0013, 0.0004) + sun * vec3(1, 0.72, 0.5) * (0.006 * lit + 0.14 * lit * lit * lit * lit))
    for (let j = 0; j < 2; j++) {
      // Bare limbs that fork, reaching up and out.
      const some = fract(own * (37.3 + j * 19.1))
      const d = limbs(off * (abs(stands - bird) < 330 ? (stands > bird ? 1 : -1) : j < 0.5 === some < 0.7 ? -1 : 1), q.y - 430 - 170 * j - 130 * fract(some * 7.7), (90 + 110 * fract(some * 13.1)) * mix(0.6, 1, near), wide * 0.36, fract(some * 29.3), 1)
      const limb = smoothstep(soft * 0.9, -soft * 0.7, d)
      skin = vec3(limb > there ? vec3(0.0045, 0.0009, 0.0003) + sun * 0.11 * smoothstep(-wide * 0.2 - 1, 0, d) : skin)
      there = max(there, limb)
    }
    color = vec3(mix(color, skin * mix(0.4, 1, near), there * mix(0.6, 1, near)))
    open *= 1 - there * mix(0.42, 0.93, near)
  }

  // The big one on the left, near enough to see its bark: rough ridges with dark cracks between
  // them. The low sun strikes only what faces it.
  const shape = grain.sample(vec2(q.y / 1500, 0.63))
  const off = p.point.x / k - (fromLeft(TRUNK) / k + 26 * (shape.x - 0.5))
  const wide = 28 * (1 - 0.0003 * q.y) * (1 + 0.2 * (shape.y - 0.5)) + 26 * exp(-max(q.y - 128, 0) / 26)
  const x = clamp(off / wide, -1, 1)
  const at = vec2((x * (1 + 0.35 * x * x) * wide) / 300 + 0.17, q.y / 900)
  const rough = (step: number) => grain.sample(vec2(at + vec2(step, 0))).z * 0.6 + grain.sample(vec2((at.x + step) * 2.1 + 0.4, at.y * 4.3)).y * 0.4
  const here = rough(0)
  const face = clamp(x * 0.8 + (here - rough(0.006)) * 6, 0, 1)
  const hide = vec3(vec3(mix(vec3(0.11, 0.034, 0.014), vec3(0.18, 0.08, 0.034), shape.y)) * (0.08 + 0.92 * smoothstep(0.4, 0.56, here)))
  const low = vec3(sun + vec3(0.36, 0.085, 0.005))
  let skin = vec3(hide * (vec3(0.066, 0.025, 0.014) * (0.4 + 0.6 * sqrt(max(1 - x * x, 0))) + low * (0.1 * face + 1.7 * face * face)))
  let there = smoothstep(wide + 0.8, wide - 0.8, abs(off)) * step(128, q.y)
  for (let j = 0; j < 3; j++) {
    // The lowest is the owl's: old, and nearly level.
    const d = limbs(j === 1 ? -off : off, q.y - [PERCH.y - 17, 452, 700][j]!, [170, 190, 210][j]!, [6.4, 6, 7][j]!, [0.02, 0.5, 0.75][j]!, j < 0.5 ? 0.15 : 1)
    const limb = smoothstep(0.8, -0.7, d)
    skin = vec3(limb > there ? vec3(0.0068, 0.0015, 0.0006) + low * 0.07 * smoothstep(-3, 0.4, d) : skin)
    there = max(there, limb)
  }
  return vec4(mix(color, skin, there), open * (1 - 0.985 * there))
})
/** How much light gets through, small, for all that asks for it often. */
const veil = buffer({ once: true, scale: 0.25 }, p => vec4(vec3(0), land.sample(p.uv).w))

// ── The ground, drawn once ──────────────────────────────────────────────────
/** How high up on the screen the ground reaches, in units. */
const TOP = 212
/**
 * The ground at a point of the screen: where that is, in leaf lengths, how long a leaf looks there,
 * and which way you look. The window shows it as if you turned your head from side to side, so
 * leaves far to the left look as they do under the sun. It rises a little where the pumpkins are.
 */
const groundAt = (across: number, high: number) => {
  const long = (FARTHEST + 14 * exp(-((across - 120) * (across - 120)) / 34000) - high) * NEARER
  const way = (across - 98) / 524
  return vec4(vec2(sin(way), cos(way)) * (524 / long), long, way)
}
// Leaves that lie all over each other, seen along the ground: their shade, how much light gets
// down to them, and which way they lean.
const litter = buffer({ once: true, size: [1600, 420], float: 16 }, p => {
  const at = groundAt((size.x * (1 - p.uv.x)) / scale(), p.uv.y * TOP)
  const lod = max(log(116 / at.z) / 0.693, 0)
  const rough = grain.sample(vec2(at.xy * 0.13), 0)
  let hue = 0
  let bright = 0
  let bend = vec2(0)
  let left = 1
  let open = 1
  for (let l = 0; l < 14; l++) {
    // Each layer is a grid of its own, turned and moved, with one leaf in each of its cells.
    const c = cos(l * 2.4)
    const s = sin(l * 2.4)
    const spun = vec2(vec2(at.x * c - at.y * s, at.x * s + at.y * c) / 1.7 + l * 7.37)
    const cell = vec2(floor(spun))
    const own = hash(cell.x * 1.13 + cell.y * 71.7 + l * 3.9)
    const seed = fract(own * 317.3)
    const other = fract(own * 171.9)
    const big = 0.74 + 0.28 * other
    const off = vec2((spun - cell - 0.5) * 1.7 - (0.85 - 0.8 * big) * (vec2(seed, fract(own * 53.7)) * 2 - 1))
    const cw = cos(own * 6.28)
    const sw = sin(own * 6.28)
    const u = (off.x * cw + off.y * sw) / big
    const v = (off.y * cw - off.x * sw) / big + 0.36
    const spot = cellOf(u, v, seed < 0.74 ? floor(seed * 6.7) : floor(5 + 2.99 * other), other < 0.5 ? -1 : 1)
    const leaf = unfold(sheet.sample(vec2(spot.xy), lod))
    const edge = leaf.x + spot.z
    const soft = 0.7 / at.z
    const cover = smoothstep(soft, -soft, edge) * left
    const old = step(0.8, fract(own * 77.7))
    const rim = smoothstep(-0.075, 0, edge)
    // The old ones are dark, so they are red: dark amber is brown.
    hue += clamp(hueOf(fract(own * 233.7)) * (1 - 0.6 * old) + 0.4 * (rough.x - 0.5) + 0.4 * (leaf.y - 0.5) - 0.2 * rim, 0, 1) * cover
    bright += (0.5 + 0.25 * rough.y + 0.75 * leaf.y) * (1 - 0.62 * old) * open * cover
    // It leans to some side, its ribs fold it and its lobes curl: first in its own directions, then in those of the ground.
    const tilt = vec2((vec2(fract(own * 91.3), fract(own * 57.1)) - 0.5) * 1.15 + leaf.zw - vec2(u, v - 0.36) * (0.5 * seed - 0.05))
    const x = tilt.x * cw - tilt.y * sw
    const y = tilt.x * sw + tilt.y * cw
    bend = vec2(bend + vec2(x * c + y * s, y * c - x * s) * cover)
    left -= cover
    // What lies below it is in its shade.
    open *= 1 - 0.36 * smoothstep(0.22, 0, edge)
  }
  // To the side, and away from you.
  const side = vec2(cos(at.w), sin(at.w))
  return vec4(hue / max(1 - left, 0.05), bright + 0.2 * left * (0.5 + rough.y), bend.x * side.x - bend.y * side.y, bend.x * side.y + bend.y * side.x)
})

// ── The pumpkins, drawn once ────────────────────────────────────────────────
// You look down at them a little. This is how much of a step toward you shows as a step down.
const DOWN = 0.28
const UP = 0.96
/** The piece of the ground they fill, from the window's right edge and from this high up. */
const PLOT = vec2(264, 164)
const PLOT_LOW = 60
/** The screen's height of the spot the big one stands on. */
const STANDS = 76
/** Where the candle burns, inside the big one. */
const WICK = vec3(0, 26, 4)

/** How far outside of a pumpkin p is (below 0 inside), roughly. It stands on the ground at 0, `wide` to each side and `high` up to its middle. */
const gourd = (p: vec3, wide: number, high: number, ribs: number, turn: number) => {
  const r = length(vec2(p.x, p.z))
  // Broad ribs with narrow creases between them, that meet in a dent at the top and at the bottom.
  const crease = sqrt(abs(sin((atan(p.x, p.z) + turn) * ribs * 0.5)))
  const e = vec2(r / (wide * (0.88 + 0.12 * crease)), (p.y - high) / (high * (1 - 0.36 * exp((-r * r) / (0.1 * wide * wide)))))
  // Fuller than an egg at its shoulders.
  const f = vec2(min(e * e, 2.5))
  return (sqrt(max(f.x + f.y - 0.35 * f.x * f.y, 0.0001)) - 1 + max(max(e.x, abs(e.y)) - 1.58, 0)) * min(wide, high) * 0.8
}

/** Below 0 inside a triangle that stands on its foot, w wide on each side of its middle and h high. */
const wedge = (x: number, y: number, w: number, h: number) => max(-y, (abs(x) * h + (y - h) * w) / length(vec2(w, h)))

/** The face: below 0 where it is cut out. Slanted eyes, a small nose, and a grin with three teeth. */
const face = (x: number, y: number) => {
  const ex = abs(x) - 21
  const ey = y - 11
  const eyes = wedge(ex * 0.94 + ey * 0.34, ey * 0.94 - ex * 0.34, 12.5, 15.5)
  const nose = wedge(x + 1, y - 0.5, 5.4, 8)
  const low = -25.5 + 0.0165 * x * x
  const lip = -9.5 + 0.0052 * x * x
  const teeth = min(min(max(abs(x + 13 - 0.12 * y) - 4.6, lip - 7 - y), max(abs(x - 15 - 0.05 * y) - 4.2, lip - 6 - y)), max(abs(x - 1.5 + 0.08 * y) - 4.8, y - low - 7.5))
  const mouth = max(max(max(low - y, y - lip), abs(x) - 37), -teeth)
  return min(min(eyes, nose), mouth) * 0.9 - 0.7
}

/** A stem from 0 up to `high`, bent to a side. */
const stem = (x: number, y: number, z: number, wide: number, high: number, bent: number) => {
  const off = vec2(x + (bent * y * y) / (high * high), z)
  return max(length(off) - wide * (0.62 + 0.9 * exp((-7 * max(y, 0)) / high) + 0.07 * sin(atan(off.x, off.y) * 5) + 0.12 * step(0.86 * high, y)), max(-y - 4, y - high)) * 0.8
}

/** The nearest thing at p, and which: 0 a skin (0.4 that of the hollow one), 1 a stem, 2 where it is cut, 3 the hollow inside. */
const things = (p: vec3) => {
  // The big one, hollow, with its face turned a little to the middle of the window.
  const jack = gourd(p, 64, 49, 9, 0.3)
  const inner = gourd(vec3(p.x, p.y - 7, p.z), 56, 42, 9, 0.3)
  const hole = max(face(p.x * 0.97 + p.z * 0.24, p.y - 49), p.x * 0.24 - p.z * 0.97)
  const shell = max(max(jack, -inner), -hole)
  const own = -inner >= max(jack, -hole) ? 3 : -hole > jack + 0.3 ? 2 : 0.4
  // Two whole ones: behind it on the left, and in front on the right.
  const isLeft = p.x < 0
  const q = vec3(isLeft ? p - vec3(-92, 0, -34) : p - vec3(78, 0, 50))
  const other = gourd(q, isLeft ? 41 : 37, isLeft ? 33 : 25, 8, 1.1)
  const stems = min(stem(p.x, p.y - 66, p.z, 7, 30, 11), stem(q.x, q.y - (isLeft ? 45 : 33), q.z, 5, 20, isLeft ? -5 : 6))
  const skin = min(shell, other)
  return vec2(min(skin, stems), stems < skin ? 1 : other < shell ? 0 : own)
}

// The upper half holds their colors and where they are, the lower half which way each spot faces,
// how much light gets there, and what it gets of the candle.
const still = buffer({ once: true, size: [440, 548] }, p => {
  const isColor = p.uv.y > 0.5
  const high = clamp((fract(p.uv.y * 2) * 274 - 2) / 270, 0, 1)
  const on = vec2(JACK.x - (1 - p.uv.x) * PLOT.x, high * PLOT.y + PLOT_LOW - STANDS)
  const go = vec3(0, -DOWN, -UP)
  const from = vec3(on.x, on.y * UP + DOWN * 100, -on.y * DOWN + UP * 100)
  let far = 0
  let hit = vec2(9, 0)
  for (let i = 0; i < 40; i++) {
    hit = things(vec3(from + go * far))
    if (hit.x < 0.15 || far > 230) {
      break
    }
    far += hit.x
  }
  const at = vec3(from + go * far)
  // Past the edge of a hole you may run out of steps before you get to the wall behind it: that is the hollow.
  const lost = hit.x >= 1 && far < 230 && gourd(at, 64, 49, 9, 0.3) < 0
  const x = things(vec3(at + vec3(0.6, 0, 0))).x - hit.x
  const y = things(vec3(at + vec3(0, 0.6, 0))).x - hit.x
  const z = things(vec3(at + vec3(0, 0, 0.6))).x - hit.x
  const n = vec3(normalize(vec3(x, y, z + 0.0001)))
  // What stands close by takes away some of the light.
  const open = clamp(1 - max(5 - things(vec3(at + n * 5)).x, 0) * 0.07 - max(15 - things(vec3(at + n * 15)).x, 0) * 0.028, 0.2, 1) * smoothstep(-12, 24, at.y)
  const rough = grain.sample(vec2(on / 95), 0)
  const fine = grain.sample(vec2(on / 31 + 0.3), 0)
  const what = lost ? 3 : hit.y
  if (isColor) {
    let tint = vec3(mix(vec3(0.84, 0.2, 0.01), vec3(0.95, 0.31, 0.022), smoothstep(0.35, 0.65, rough.x)))
    // Redder in the creases. Small pale warts here and there.
    tint = vec3(mix(vec3(0.6, 0.095, 0.007), tint, smoothstep(0.55, 0.95, open)) * (0.8 + 0.4 * rough.y))
    tint = vec3(mix(tint, vec3(0.75, 0.42, 0.12), 0.55 * smoothstep(0.66, 0.74, fine.y)))
    const color = vec3(what < 0.5 ? tint : what < 1.5 ? vec3(0.22, 0.14, 0.045) * (0.4 + 1.2 * rough.z) : vec3(0.95, 0.5, 0.11) * (0.8 + 0.4 * fine.y))
    return vec4(sqrt(color), lost || (hit.x < 1 && at.y > -1.5) ? 1 : 0)
  }
  const toWick = vec3(WICK - at)
  const reach = length(toWick)
  const inside = (max(dot(n, vec3(toWick / reach)), 0) / (0.24 + (reach * reach) / 900)) * (what > 2.5 ? 0.62 : 0.8)
  // The skin lets a little of the candle through, most around the holes.
  const through = what > 0.2 && what < 0.5 ? exp(-max(face(at.x * 0.97 + at.z * 0.24, at.y - 49), 0) / 3.6) * 0.3 + 0.03 : 0
  // On the screen, up is a little toward you as well.
  return vec4(n.x * 0.5 + 0.5, (n.y * UP - n.z * DOWN) * 0.5 + 0.5, open, clamp(lost ? 0.42 : what > 1.5 ? 0.22 + inside * 0.8 : through * 0.5, 0, 1))
})

// ── Drawing the branch ──────────────────────────────────────────────────────
// The tree is painted here first, so that it can melt into the wood as one: were each part to
// fade by itself, you would see the limbs through the leaves. It also holds back the sun's light.
const tree = buffer({})
/**
 * How dark the shadow of one leaf is. It falls on leaves behind it, but not on the sky. What is no
 * denser than a shadow is therefore taken for one, and left out where the tree is read.
 */
const SHADE = 0.42
const unshaded = (tree: vec4) => vec4(tree * (max(tree.w - SHADE, 0) / (1 - SHADE) / max(tree.w, 0.01)))

/** How far limb l has swung, a part t of the way along it: with the limb it grows from, and by itself. */
const sway = (l: number, t: number) => {
  const from = girthOf(l)
  const base = from.z < 0 ? vec2(0) : vec2(swing.at(vec2(from.z, 0)).xy * from.w * from.w)
  return vec2(base + swing.at(vec2(l, 0)).xy * t * t)
}

/** Leaf f, and where it is now: its knot on the limb, and where its stalk meets it. */
const hung = (f: number) => {
  const place = nest.at(vec2(f, 0))
  const pose = nest.at(vec2(f, 1))
  const more = nest.at(vec2(f, 2))
  const gust = swing.at(vec2(place.w, 0)).z / 160
  const flutter = 0.07 * sin(time * (1.1 + 0.5 * more.z) + f * 2.1) + 0.05 * sin(time * 2.7 + f) * sin(time * 0.31 + f * 0.2)
  const angle = pose.x + flutter * 0.6 + gust * 0.35
  const knot = vec2(fromCorner(place.x, place.y) + sway(place.w, more.x) * scale())
  const stalk = place.z * (0.34 + 0.22 * more.z) * mix(1, 0.8, pose.y)
  return {
    long: place.z,
    knot,
    foot: vec2(knot + vec2(cos(angle), sin(angle)) * stalk * scale()),
    // Seen from in front, a leaf tips away from you or to you, and leans to a side.
    hold: after(aboutZ(angle - PI / 2), after(aboutY(pose.z + flutter * 1.6), aboutX(more.w * pose.y + flutter + gust * 0.4))),
    light: pose.w,
    blur: more.y,
    seed: (floor(more.z * 999) + 0.5) / 999,
  }
}

const leafOnBranch = (n: number, i: number) => {
  const f = floor(i / 2)
  const isShadow = i - f * 2 < 0.5
  const me = hung(f)
  // First comes the soft shadow each leaf throws on what is behind it.
  const spot = corner(n, isShadow ? 0.1 : me.blur + (1.5 * px) / me.long)
  const at = turned(me.hold, vec3(spot, lift(spot.x, spot.y, me.seed)))
  const point = vec2(me.foot + (at.xy * me.long + (isShadow ? vec2(3, -7) : vec2(0))) * scale())
  const q = vec4(me.hold * (me.hold.w < 0 ? -1 : 1))
  return {
    at: (point / size) * 2 - 1,
    a: vec4(spot, q.xy),
    b: vec4(q.z, floor(me.seed * 999) + 0.005 + 0.99 * words(point), me.blur + (isShadow ? 1 : 0), me.light),
    // Out of focus, a shadow is too faint to see.
    hide: isShadow && me.blur > 0.03,
  }
}

const paintOnBranch = (a: vec4, b: vec4, at: vec2) => {
  const seed = (floor(b.y) + 0.5) / 999
  const own = readLeaf(a.x, a.y, seed, false)
  if (b.z > 0.5) {
    const dark = smoothstep(0.12, -0.05, own.x) * SHADE
    return vec4(vec3(0), dark)
  }
  return paintLeaf(a.x, a.y, own, vec3(a.zw, b.x), seed, b.z, b.w, (fract(b.y) - 0.005) / 0.99, at)
}

const haze = shapes({ count: 21, instances: FAR * 2, cover: 0.3, into: tree, clear: true }, (vertex, i) => leafOnBranch(vertex, i), s => paintOnBranch(s.a, s.b, s.point))
const foliage = shapes({ count: 21, instances: NEAR * 2, cover: 0.85, into: tree }, (vertex, i) => leafOnBranch(vertex, i + FAR * 2), s => paintOnBranch(s.a, s.b, s.point))

// The limbs, each a smooth line through five points, round and rough. Then the stalks: each leaf
// hangs from its knot by a thin red one.
const wood = shapes(
  { count: 46, instances: LIMBS + NEAR, cover: 0.14, draw: 'strip', into: tree },
  (vertex, n) => {
    const isLimb = n < LIMBS - 0.5
    const side = mod(vertex, 2) * 2 - 1
    const i = isLimb ? LIMBS - 1 - n : 0
    const t = floor(vertex / 2) / (isLimb ? 22 : 3)
    const { spot, run } = along(i, t)
    const girth = girthOf(i)
    const slope = vec2(vec2(-run.x, -run.y) / max(length(run), 0.01))
    const normal = vec2(-slope.y, slope.x)
    const knots = grain.sample(vec2(t * 0.9 + i * 0.137, 0.31 + i * 0.07), 0)
    const thick = mix(girth.x, girth.y, sqrt(t)) * (0.8 + 0.4 * knots.y)
    const kink = (knots.x - 0.5) * 48 * t * (1 - t)
    const limb = vec2(fromCorner(spot.x, spot.y) + (sway(i, t) + normal * (kink + side * (thick + 0.7))) * scale())

    const me = hung(max(n - LIMBS, 0) + FAR)
    const bow = vec2(mix(me.knot, me.foot, 0.5) + vec2(0, 0.14 * length(me.foot - me.knot)))
    const middle = vec2(mix(vec2(mix(me.knot, bow, t)), vec2(mix(bow, me.foot, t)), t))
    const go = vec2(mix(bow - me.knot, me.foot - bow, t))
    const across = vec2(vec2(-go.y, go.x) / max(length(go), 0.01))
    const thin = 0.85 + 0.4 * (2 * t - 1) * (2 * t - 1)
    const stalk = vec2(middle + across * side * (thin + 0.6) * scale())

    const at = isLimb ? limb : stalk
    return {
      at: (at / size) * 2 - 1,
      a: vec4(side * (isLimb ? 1 + 0.7 / thick : 1 + 0.6 / thin), t * mix(472, 352, min(i, 1)), isLimb ? thick : thin, isLimb ? i : -1 - me.light),
      b: vec4(isLimb ? normal : across, words(at), t),
      hide: !isLimb && vertex > 7.5,
    }
  },
  s => {
    const isLimb = s.a.w > -0.5
    const x = s.a.x
    const cover = smoothstep(1 + 0.5 / s.a.z, 1 - 0.5 / s.a.z, abs(x))
    // Rough bark with fissures that run along it, warm in this light, and rusty lichen on the old wood.
    const rough = grain.sample(vec2((x * (1 + 0.45 * x * x) * s.a.z) / 46 + s.a.w * 0.13, (s.a.y + s.a.w * 131) / 190))
    const lichen = smoothstep(0.52, 0.66, rough.x) * smoothstep(1.4, 3, s.a.z)
    const rise = isLimb ? 1 : 0
    const n = vec3(normalize(vec3(s.b.xy * (x + rise * (rough.z - 0.5) * 1.6) + vec2(0, rise * (rough.y - 0.5) * 0.5), sqrt(max(1 - x * x, 0.02)))))
    const old = vec3(vec3(mix(vec3(mix(vec3(0.17, 0.06, 0.034), vec3(0.185, 0.072, 0.034), smoothstep(0.9, 2.6, s.a.z))), vec3(0.34, 0.15, 0.045), lichen * 0.5)) * (0.3 + 1.2 * rough.z))
    const young = vec3(vec3(mix(vec3(0.32, 0.09, 0.03), vec3(0.6, 0.07, 0.025), s.b.w)) * (-1 - s.a.w))
    const color = calm(vec3((isLimb ? old : young) * lit(n, s.point, isLimb ? 0 : 0.4)), s.b.z)
    return vec4(vec3(sqrt(color) * cover), cover)
  },
)

// ── Light in the mist ───────────────────────────────────────────────────────
/** How far from the sun its shafts are followed, in units. */
const REACH = 1000
// How much of the sun's light gets past the trunks and the leaves, which sway: for each way out
// from the sun (across, straight left in the middle) and each distance from it (up).
const fan = buffer({ size: [512, 24], float: 16, wrap: 'repeat' }, p => {
  const turn = (p.uv.x - 0.5) * 2 * PI
  const way = vec2(vec2(-cos(turn), sin(turn)) * REACH * scale())
  let open = 0
  let all = 0
  for (let i = 0; i < 24; i++) {
    const part = (i + 0.5) / 24
    const uv = vec2((sunAt() + way * part * part) / size)
    const much = i < p.cell.y + 0.5 ? 1 : 0
    open += veil.sample(uv).w * (1 - unshaded(tree.sample(uv)).w) * much
    all += much
  }
  return vec4(open / all, 0, 0, 1)
})
/** The same for one spot, `from` the sun. */
const sunny = (from: vec2) => {
  const far = sqrt(min(length(from) / REACH, 0.98))
  return fan.sample(vec2(atan(from.y, -from.x) / (2 * PI) + 0.5, clamp(far, 0.03, 0.97)), 0).x
}

// How thick the mist is, which drifts, and how bright the shafts are in it. All of it is soft, so
// a few texels are enough. The last lane says how far the sun stands behind words.
const air = buffer({ scale: 0.25, float: 16 }, p => {
  const q = vec2(p.point / scale())
  const from = vec2((p.point - sunAt()) / scale())
  const slow = grain.sample(vec2(q.x / 1700 + time * 0.0019, q.y / 760)).x
  const fast = grain.sample(vec2(q.x / 820 - time * 0.0031, q.y / 410 + 0.37)).x
  const drift = 0.25 + 1.0 * slow + 0.5 * fast
  // Crowns out of sight move in the wind as well, and let the light through here and there.
  const turn = atan(from.y, -from.x)
  const gaps = grain.sample(vec2(turn * 0.62 + time * 0.0013, time * 0.0021)).x + 0.55 * grain.sample(vec2(turn * 1.9 - time * 0.0019, 0.4 + time * 0.0023)).x
  const beam = sunny(from)
  const shaft = smoothstep(0.62, 1.02, gaps) * smoothstep(0.35, 0.95, beam)
  return vec4(drift, shaft * drift, beam, words(sunAt()))
})

// ── Putting it together ─────────────────────────────────────────────────────
const back = picture(p => {
  const here = shown()
  const wall = land.sample(p.uv)
  const mist = air.sample(p.uv)
  const from = vec2((p.point - sunAt()) / scale())
  const r = length(from)
  const behind = words(p.point)
  // The sky and the mist between the hills and the trunks. The plain wood keeps half of it: if the
  // light went out, a change of theme would show.
  const sky = vec3(vec3(0.0085, 0.0011, 0.0045) * (1 - 0.9 * exp(-abs(from.y + 14) / 240)) + glow(from) * mix(0.5, 1, here) * mist.x)
  let color = vec3(sky * wall.w + wall.rgb * mix(0.6, 1, here) + vec3(0.05, 0.02, 0.005) * lantern(vec3(0, 0, 1), p.point) * (0.4 + wall.w))
  // The mist in front shines where the sun reaches it. Behind words it stays thin: held back as
  // much as the sky, it would hide the trunks.
  color = vec3(color + (vec3(0.34, 0.078, 0.0075) * exp(-r / 280) + vec3(0.1, 0.0125, 0.0006) * exp(-r / 800)) * mist.y * here * (1 - 0.85 * behind))
  // The sun itself: redder at its foot, and thin bands of haze cross it.
  const bands = 0.7 + 0.34 * smoothstep(-0.5, 0.6, sin(from.y * 0.21 + 2.1 * sin(from.x * 0.021 + time * 0.05) + time * 0.03))
  const disc = smoothstep(SUN_WIDE + 1.6, SUN_WIDE - 1.6, r) * wall.w * (from.y < 12 ? mix(bands, 1, smoothstep(-26, 12, from.y)) : 1)
  const sun = vec3(vec3(mix(vec3(1, 0.2, 0.012), vec3(1, 0.42, 0.055), smoothstep(-SUN_WIDE, SUN_WIDE * 0.7, from.y))) + vec3(0.12, 0.13, 0.06) * smoothstep(1, 0.2, length(vec2(from.x, from.y - 10)) / SUN_WIDE))
  // Where it comes to stand behind words it is a red sun in a haze, and all of it is: a yellow one that
  // is held back looks dirty.
  color = calm(color, behind)
  color = vec3(mix(color, calm(vec3(mix(sun, vec3(0.95, 0.13, 0.004), min(mist.w * 2.4, 1))), mist.w), disc * here * (1 - mist.w)))
  // A little grain, so the dark has no bands.
  const dots = (fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160
  const over = unshaded(tree.at(p.cell))
  return vec4(vec3((sqrt(color) + dots) * (1 - over.a * here) + over.rgb * here), 1)
})

const ground = shapes(
  { count: 6, cover: 0.3 },
  vertex => {
    const c = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : 0, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : 0)
    return { at: vec2(vec2(c.x, (c.y * TOP * scale()) / size.y) * 2 - 1) }
  },
  s => {
    const k = scale()
    const q = vec2((size.x - s.point.x) / k, s.point.y / k)
    const paint = litter.sample(vec2(s.point.x / size.x, q.y / TOP))
    const n = vec3(normalize(vec3(-paint.z, 0.85, -paint.w)))
    const at = groundAt(q.x, q.y)
    const from = vec2((s.point - sunAt()) / k)
    // The sun is low, behind it all: it lights up what leans away from you, and shines through what stands up.
    const open = sunny(from)
    const off = q.x - sunX()
    const path = exp((-off * off) / (26000 + 260 * (TOP - q.y))) + 0.16 * exp(-abs(off) / 700)
    const back = clamp(0.24 * n.y - 0.97 * n.z, 0, 1)
    const through = clamp(n.z * 0.9 + 0.12, 0, 1)
    const flat = max(1 - (n.x * n.x + n.z * n.z) * 5, 0)
    const sun = vec3(vec3(1, 0.44, 0.06) * (back * 0.9 + through * 0.8 + 0.18) * open * (0.22 + 1.2 * path))
    // The candle shines out of the holes, on what lies before it.
    const candle = vec2(at.xy - vec2(0.56, 20.4))
    const spill = (exp(-dot(vec2(candle * vec2(0.85, 0.6)), vec2(candle * vec2(0.85, 0.6))) / 9) * smoothstep(1.4, -1.6, candle.y)) * (0.35 + 0.65 * clamp(dot(n, vec3(clamp(candle.x * 0.3, -0.7, 0.7), 0.5, -0.8)), 0, 1))
    const front = clamp(dot(n, KEY) * 0.8 + 0.2, 0, 1)
    const albedo = vec3(shade(paint.x) * paint.y)
    // Under the pumpkins it is dark.
    const below = vec2((q - vec2(JACK.x + 4, 80)) / vec2(74, 17))
    const left = vec2((q - vec2(204, 90)) / vec2(48, 11))
    const dark = 1 - 0.8 * exp(-1.6 * dot(below, below)) - 0.7 * exp(-1.6 * dot(left, left))
    let color = vec3(albedo * (vec3(0.215, 0.076, 0.022) * front + sun + lantern(vec3(n.x, 0.6, 0.8), s.point) * 2.4) * dark)
    color = vec3(color + vec3(1, 0.42, 0.09) * flat * flat * open * path * 0.045 * paint.y * dark)
    color = vec3(color + albedo * vec3(1.5, 0.56, 0.12) * spill * flame())
    // Far off, the mist lies over it.
    const mist = air.sample(s.uv)
    const far = smoothstep(40, TOP, q.y)
    color = vec3(color * (1 - 0.6 * far) + glow(from) * 0.4 * mist.x * far * far)
    const seen = smoothstep(TOP, TOP - 46, q.y + 40 * (mist.x - 1)) * smoothstep(TOP, TOP - 24, q.y) * mix(0.45, 1, shown())
    return vec4(vec3(sqrt(calm(color, words(s.point))) * seen), seen)
  },
)

const pumpkins = shapes(
  { count: 6, cover: 0.06 },
  vertex => {
    const c = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : 0, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : 0)
    return { at: (fromFoot((1 - c.x) * PLOT.x, PLOT_LOW + c.y * PLOT.y) / size) * 2 - 1, a: vec4(c, 0, 0) }
  },
  s => {
    const v = (s.a.y * 270 + 2) / 548
    const paint = still.sample(vec2(s.a.x, 0.5 + v))
    const way = still.sample(vec2(s.a.x, v))
    const side = vec2(way.xy * 2 - 1)
    const n = vec3(side, sqrt(max(1 - dot(side, side), 0.02)))
    const albedo = vec3(paint.rgb * paint.rgb)
    const front = clamp(dot(n, KEY) * 0.75 + 0.25, 0, 1)
    const back = clamp(dot(n, vec3(0.06, 0.6, -0.8)) * 0.72 + 0.28, 0, 1)
    const gloss = pow(max(dot(n, vec3(-0.161, 0.334, 0.929)), 0.01), 60)
    let color = vec3(albedo * way.z * (vec3(0.6, 0.42, 0.26) * front * front + vec3(0.05, 0.03, 0.02) + vec3(1, 0.44, 0.08) * back * back * 1.1 + lantern(n, s.point) * 0.9))
    // Its shaded sides are red, not brown. The stems keep their green.
    const dusk = smoothstep(0.11, 0.01, dot(color, vec3(0.2126, 0.7152, 0.0722))) * smoothstep(0.52, 0.4, albedo.y / max(albedo.x, 0.01))
    color = vec3(color * mix(vec3(1), vec3(1.25, 0.56, 0.35), dusk))
    color = vec3(color + vec3(0.06, 0.03, 0.01) * gloss * way.z)
    color = vec3(color + vec3(mix(vec3(2.9, 0.6, 0.02), vec3(3.4, 1.2, 0.14), smoothstep(0.17, 0.24, way.w))) * way.w * flame())
    // Behind words the skin steps back into red, and the face still shows.
    const behind = words(s.point)
    color = vec3(color * mix(vec3(1), vec3(0.62, 0.3, 0.15), behind * (1 - smoothstep(0.1, 0.24, way.w))))
    const there = paint.w * shown()
    return vec4(vec3(sqrt(calm(color, behind)) * there), there)
  },
)

// ── Geese, an owl, sparks and dust ──────────────────────────────────────────
const GEESE = 11
const SPARKS = 22
const DUST = 84
/** How far p is from the line a to b. */
const toLine = (p: vec2, a: vec2, b: vec2) => {
  const go = vec2(b - a)
  return length(vec2(p - a - go * clamp(dot(p - a, go) / max(dot(go, go), 0.001), 0, 1)))
}

/** A goose on its way to the left, in units: its wings are `beat` up, -1 to 1. */
const goose = (p: vec2, beat: number) => {
  const body = toLine(p, vec2(-3, 0.2), vec2(4.6, -0.3)) - 1.25 + 0.1 * max(p.x, 0)
  const neck = toLine(p, vec2(-3, 0.3), vec2(-8.6, 1.1)) - 0.55
  const elbow = vec2(0.3, 4.3 * beat + 0.8)
  const near = min(toLine(p, vec2(-0.8, 0.5), elbow) - 1.15, toLine(p, elbow, vec2(3.4, 9.2 * beat)) - 0.75 + 0.05 * abs(p.y))
  const other = vec2(-1.7, 3.5 * beat + 1.2)
  const far = min(toLine(p, vec2(-1.4, 0.7), other) - 0.8, toLine(p, other, vec2(0.4, 7.4 * beat + 0.6)) - 0.45)
  return min(min(body, neck), min(near, far))
}

/** The owl, its feet at 0, in units. `look` is where it turns its head, `open` how wide its eyes are. */
const owl = (p: vec2, look: vec2, open: number, puffed: number, at: vec2) => {
  const h = vec2(p.x - look.x * 1.2, p.y - 53 - look.y * 0.5)
  const up = p.y - 27
  // Broad shoulders right under its head, and slim at its feet.
  const breast = vec2(p.x / ((18.4 + 3 * puffed) * max(1 - 0.00042 * (up - 9) * (up - 9), 0.3)), up / 31)
  const skull = vec2(h.x / (16.6 + 1.5 * puffed), h.y / (12.6 + puffed))
  const body = (length(breast) - 1) * 17
  const top = max((length(skull) - 1) * 13, h.y - 9 - 0.028 * h.x * h.x)
  // Its ears are tufts that stand up and out.
  const tuftX = abs(h.x) - 9.6
  const tuftY = h.y - 5.5
  const part = (tuftX * 0.42 + tuftY * 0.907) / (14 + 3 * puffed)
  const tuft = max(abs(tuftX * 0.907 - tuftY * 0.42) - 5 * (1 - clamp(part, 0, 1)), max(-tuftY - 2, (part - 1) * 14))
  const tail = max(max(abs(p.x) - 5.8 + 0.1 * p.y, p.y - 6), 0.16 * p.x * p.x - p.y - 17)
  const blend = clamp(0.5 + (body - top) / 12, 0, 1)
  const outline = min(min(mix(body, top, blend) - 6 * blend * (1 - blend), tuft), tail)

  // Feathers lie over each other like scales, pale with dark tips. Those of its wings are darker.
  const round = vec2(mix(breast, skull, blend))
  const down = grain.sample(vec2(p / 84 + 0.31), 0)
  // They sit in rows that are shifted by half a feather, and each hangs a little lower in its middle.
  const across = p.x / 5.2 + 0.9 * down.y
  const rows = p.y / 4.4 + 1.9 * down.x + 0.012 * p.x * p.x
  const own = hash(floor(across) + 0.3)
  const line = floor(rows + 0.45 * own)
  const scaleX = fract(across + 0.5 * mod(line, 2)) - 0.5
  const hang = rows + 0.45 * own - line + 2.6 * scaleX * scaleX
  const tip = smoothstep(0.62, 0.12, hang) * smoothstep(-0.02, 0.1, hang)
  const n = vec3(normalize(vec3(round.x + (down.y - 0.5) * 0.4, round.y * 0.9 + (down.y - 0.5) * 0.5, sqrt(max(1 - dot(round, round), 0.03)))))
  const wing = smoothstep(9, 12, abs(p.x) + 0.12 * (p.y - 30)) * (1 - blend)
  let color = vec3(mix(vec3(0.3, 0.14, 0.055), vec3(0.075, 0.032, 0.016), tip * (0.4 + 0.5 * down.x)) * (0.55 + 0.9 * down.x))
  color = vec3(mix(color, vec3(0.085, 0.038, 0.02) * (0.4 + 1.3 * down.y) * (1 - 0.4 * tip), max(wing, blend)))
  color = vec3(mix(color, vec3(0.5, 0.31, 0.17), 0.5 * exp(-dot(vec2(p.x / 7, (p.y - 40.5) / 2.2), vec2(p.x / 7, (p.y - 40.5) / 2.2)))))

  // In its own shade: its ears and its tail.
  const shaded = 1 - 0.75 * max(smoothstep(-1, 1.5, top) * blend, smoothstep(1, -3, p.y))

  // Its face: two round discs with a dark rim, a pale cross between them, and a hooked beak. As it
  // turns, the side farther from you gets narrower.
  const f = vec2(h.x - look.x * 3, h.y - look.y * 1.8)
  const side = f.x < 0 ? -1 : 1
  const eyeAt = 5.9 * (1 - 0.3 * max(look.x * side, 0))
  const disc = length(vec2((abs(f.x) - eyeAt) * (1 + 0.3 * max(look.x * side, 0)), f.y + 0.3))
  const isFace = smoothstep(8.4, 7.4, disc) * blend
  color = vec3(mix(color, mix(vec3(0.36, 0.14, 0.04) * (0.6 + 0.7 * down.y), vec3(0.01, 0.005, 0.003), smoothstep(5.6, 7.2, disc)), isFace))
  const between = smoothstep(1.1, 0.1, abs(abs(f.x) - 0.9 - 0.6 * max(f.y, 0)) - 0.4) * smoothstep(-2, 0, f.y) * smoothstep(9, 6, f.y)
  color = vec3(mix(color, vec3(0.46, 0.24, 0.11), between * 0.6))
  color = vec3(mix(color, vec3(0.02, 0.012, 0.008), smoothstep(0.5, -0.5, max(abs(f.x) - 1.4 - 0.2 * (f.y + 3), abs(f.y + 3.4) - 3.2))))
  const rim = (1 - n.z) * (1 - n.z)
  color = vec3(color * shaded * (vec3(0.1, 0.05, 0.034) * (0.65 + 0.35 * n.y) + vec3(1, 0.27, 0.02) * (0.16 * clamp(n.x, 0, 1) + 2.6 * rim * clamp(n.x * 1.3, 0, 1) + 0.3 * rim) + lantern(n, at) * 1.2))

  // Eyes like embers. In the dark they are mostly pupil, and its brows make it look stern.
  const eye = vec2(abs(f.x) - eyeAt, f.y - 0.5)
  const ball = length(eye)
  const lash = 3.9 * (2 * min(open, 1.1) - 1) - eye.y
  const lid = smoothstep(-0.4, 0.4, lash) * smoothstep(-0.4, 0.4, 2.5 + 0.45 * eye.x + 1.6 * puffed - eye.y)
  const pupil = smoothstep(2.35, 1.85, length(vec2(eye.x - 0.35 * look.x * side, eye.y - 0.3 * look.y)))
  const glint = smoothstep(0.85, 0.3, length(vec2(eye - vec2(1 * side, 1))))
  const iris = vec3(mix(vec3(1, 0.4, 0.015), vec3(0.95, 0.2, 0.004), smoothstep(2.2, 3.8, ball)))
  // Its lids are soft down, with a dark edge.
  const fluff = vec3(vec3(0.052, 0.015, 0.0042) * (0.75 + 0.5 * down.y) * (1 - 0.055 * eye.y))
  color = vec3(mix(color, mix(vec3(0.006, 0.003, 0.002), fluff, smoothstep(-0.5, -1.3, lash) * smoothstep(0.55, 0.3, open)), smoothstep(4.9, 4, ball) * blend))
  color = vec3(mix(color, mix(iris, vec3(0.003), pupil) + vec3(0.6, 0.4, 0.22) * glint, smoothstep(4, 3.3, ball) * lid))
  // Its toes, over the limb.
  const toes = length(vec2((abs(p.x) - 4.6) / 1.7, p.y - 0.4)) - 1.7
  color = vec3(mix(color, vec3(0.02, 0.007, 0.0025), smoothstep(0.5, -0.5, toes)))
  return vec4(color, smoothstep(0.55, -0.55, min(outline, toes)))
}

const life = shapes(
  { count: 6, instances: GEESE + 1 + SPARKS + DUST, cover: 0.04 },
  (vertex, i) => {
    const c = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : -1, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : -1)
    const k = scale()
    const own = hash(i * 7.31 + 0.9)
    const other = hash(i * 3.77 + 5.1)
    const kind = i < GEESE - 0.5 ? 0 : i < GEESE + 0.5 ? 1 : i < GEESE + SPARKS + 0.5 ? 2 : 3
    const candle = state.at(vec2(COUNT + 1, 0))
    const bird = state.at(vec2(COUNT + 1, 1))

    // Every minute or so, geese cross the sky in a wedge.
    const trip = (time + 66) / 72
    const lap = floor(trip)
    const part = (trip - lap) / 0.66
    const rank = floor((i + 1) / 2)
    const arm = mod(i, 2) < 0.5 ? 1 : -1
    const beat = sin(time * (7.4 + own) + rank * 0.9 + own * 2)
    const flock = vec2(size.x + 90 * k - part * (size.x + 660 * k) + (rank * (27 + 3 * own) + 5 * sin(time * 0.5 + i)) * k, size.y * (0.56 + 0.1 * hash(lap)) + (part * 90 + arm * rank * 10.5 + 4 * sin(time * 0.7 + i * 2) + 1.4 * beat) * k)

    // The owl blinks now and then, and twice when it is poked.
    const pause = floor(time / 4.3)
    const since = time - pause * 4.3 - 0.4 - 3.2 * hash(pause)
    const poke = bird.z
    const shut = max(exp(-since * since * 90), exp(-(poke - 0.12) * (poke - 0.12) * 160) + exp(-(poke - 0.62) * (poke - 0.62) * 160))
    const puffed = exp(-poke * 1.4) * (1 - exp(-poke * 14))
    const eyes = clamp(0.92 + 0.3 * puffed - 0.12 * bird.w - shut, 0.02, 1.2)

    // Sparks shoot out of the pumpkin that was poked, slow down, and rise as they cool.
    const age = candle.y - 0.22 * other
    const last = 0.9 + 1.5 * own
    const slows = (1 - exp(-1.9 * max(age, 0))) / 1.9
    const spark = vec2(fromFoot(JACK.x + 34 * (hash(i + 0.3) - 0.5) * 2, JACK.y - 4 + 20 * (hash(i + 0.6) - 0.5)) + vec2(210 * (hash(i + 0.9) - 0.5) * slows + 9 * sin(age * 5 + i), (60 + 190 * other) * slows + 16 * max(age, 0)) * k)
    const burns = age > 0 && age < last ? 1 - age / last : 0

    // Dust drifts everywhere, but you see it only where light falls on it.
    const mote = vec2(
      mod(own * size.x * 1.7 - time * (3 + 6 * other) + 16 * sin(time * 0.23 + i), size.x + 20) - 10,
      mod(other * size.y * 1.3 + time * (1.5 + 4 * own) + 12 * sin(time * 0.31 + i * 1.7), size.y + 20) - 10,
    )
    const there = air.sample(vec2(mote / size), 0)
    const gap = vec2((mote - sunAt()) / k)
    const held = state.at(vec2(COUNT, 0))
    const lamp = vec2((held.xy - mote) / k)
    const shine = (0.12 * there.z + 1.5 * there.y) * exp(-length(gap) / 380) + held.z * 0.55 * exp(-dot(lamp, lamp) / 15000)
    const twinkle = 0.55 + 0.45 * sin(time * (0.7 + 1.1 * other) + i)

    const place = vec2(kind < 0.5 ? flock : kind < 1.5 ? owlAt() + vec2(0, 32) * k : kind < 2.5 ? spark : mote)
    const half = vec2(kind < 0.5 ? vec2(12.5, 12) * (0.85 + 0.2 * hash(lap + 0.5)) : kind < 1.5 ? vec2(28, 50) : kind < 2.5 ? vec2(3.6) : vec2(2.2 + 2.6 * own * own))
    const glow = kind < 2.5 ? burns : shine * twinkle
    return {
      at: ((place + c * half * k) / size) * 2 - 1,
      a: vec4(kind < 0.5 ? c * vec2(12.5, 12) : kind < 1.5 ? vec2(c.x * 28, 32 + c.y * 50) : c, kind, glow),
      b: kind < 0.5 ? vec4(beat, 0, 0, 0) : kind < 1.5 ? vec4(bird.xy, eyes, puffed) : vec4(age / last, 0, 0, words(place)),
      hide: (kind < 0.5 && part > 1) || (kind > 1.5 && glow < 0.02),
    }
  },
  s => {
    const here = shown()
    const kind = s.a.z
    if (kind > 1.5) {
      // Points of light: they add to what is there.
      const core = exp(-dot(s.a.xy, s.a.xy) * 4.2) - 0.015
      const heat = vec3(mix(vec3(1, 0.5, 0.11), vec3(1, 0.12, 0.004), clamp(s.b.x, 0, 1)))
      const color = calm(vec3(kind < 2.5 ? heat * min(s.a.w * 2.4, 1) : vec3(1, 0.3, 0.03) * min(s.a.w, 1) * (1 - 0.5 * s.b.w)), s.b.w)
      return vec4(vec3(sqrt(color) * max(core, 0) * here), 0)
    }
    if (kind > 0.5) {
      const bird = owl(vec2(s.a.xy), vec2(s.b.xy), s.b.z, s.b.w, s.point)
      const seen = bird.w * here
      return vec4(vec3(sqrt(calm(vec3(bird.rgb), words(s.point))) * seen), seen)
    }
    // Far away, the mist lies over the geese as well. Leaves and trunks are nearer.
    const seen = smoothstep(0.5, -0.4, goose(vec2(s.a.xy), s.b.x)) * 0.8 * veil.sample(s.uv).w * (1 - unshaded(tree.at(s.cell)).w) * here
    return vec4(vec3(vec3(0.085, 0.035, 0.022) * seen), seen)
  },
)

// ── Drawing the leaves in the air and on the ground ─────────────────────────
const drift = shapes(
  { count: 21, instances: COUNT, cover: 0.32 },
  (vertex, i) => {
    const me = fallen(i)
    const motion = state.at(vec2(i, 0))
    const pose = state.at(vec2(i, 1))
    // Fewer leaves in a small window.
    const room = clamp((size.x * size.y) / 1300000, 0.4, 1)
    const spare = !me.loose && fract(i * 0.618) > room
    // Those that lie behind the pumpkins are hidden by them.
    const across = (size.x - motion.x) / scale()
    const up = motion.y / scale()
    const hidden = pose.w * smoothstep(262, 250, across) * step(up, 190) * step(across < 40 ? 45 : across < 62 ? 60 : 74, up)
    const seen = shown() * (1 - hidden) * (me.loose ? smoothstep(0, 1.2, pose.z) * smoothstep(LIFE, LIFE - 0.12, pose.z) : me.lies ? 1 : pose.w > 0.5 && pose.z > 0 ? smoothstep(0, 1.6, pose.z) : 1)
    const seed = (floor(hash(i * 5.3 + 0.7) * 999) + 0.5) / 999

    // It rocks as it glides and now and then rolls right over. It lies down when it lands.
    const beat = time * me.rate + me.phase
    const over = pose.x * 0.55 + 0.75 * sin(beat) + 0.35 * sin(beat * 0.43 + i)
    const flying = after(aboutZ(pose.x), after(aboutY(over), aboutX(-0.5 + 0.55 * cos(beat * 0.8 + i * 1.7))))
    const lying = after(aboutX(-1.12 + 0.3 * (hash(i + 2.2) - 0.5)), after(aboutY(0.7 * (hash(i + 4.4) - 0.5)), aboutZ(pose.x)))
    const near = vec4(lying * (dot(lying, flying) < 0 ? -1 : 1))
    const hold = vec4(normalize(mix(flying, near, pose.w)))

    // What lies on the ground is as dark as that.
    const light = (0.5 + 0.5 * me.depth) * mix(1, 0.3 + 0.55 * exp((-(across - 98) * (across - 98)) / 60000), pose.w)
    const spot = corner(vertex, 0.05 * (1 - me.depth) + (1.5 * px) / me.long)
    const at = turned(hold, vec3(spot.x, spot.y - 0.36, lift(spot.x, spot.y, seed) + 0.1 * curlOf(seed)))
    const point = vec2(motion.xy + at.xy * me.long * scale())
    const q = vec4(hold * (hold.w < 0 ? -1 : 1))
    return {
      at: (point / size) * 2 - 1,
      a: vec4(spot, q.xy),
      b: vec4(q.z, floor(seed * 999) + 0.005 + 0.99 * words(point), floor(me.depth * 99) + 0.98 * light, seen),
      hide: spare || seen < 0.01,
    }
  },
  s => {
    const seed = (floor(s.b.y) + 0.5) / 999
    const behind = (fract(s.b.y) - 0.005) / 0.99
    const own = readLeaf(s.a.x, s.a.y, seed, true)
    // Its stalk trails behind it, thin and a little bent.
    const x = s.a.x - 0.12 * s.a.y * s.a.y
    const fine = max(fwidth(x), 0.004)
    const stem = smoothstep(0.013 + fine, 0.013 - fine * 0.4, abs(x)) * step(s.a.y, 0) * step(-0.3, s.a.y)
    const leaf = paintLeaf(s.a.x, s.a.y, own, vec3(s.a.zw, s.b.x), seed, 0.045 * (1 - floor(s.b.z) / 99), fract(s.b.z) / 0.98, behind, s.point)
    const red = calm(vec3(0.19, 0.034, 0.012), behind)
    return vec4((leaf + vec4(vec3(sqrt(red) * stem), stem) * (1 - leaf.a)) * s.b.w)
  },
)

export default shader({
  fps: 30,
  passes: [grain, sheet, nest, land, veil, litter, still, state, swing, tree, haze, wood, foliage, fan, air, back, ground, pumpkins, life, drift],
})
