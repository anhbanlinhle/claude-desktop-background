// A field of sunflowers on a warm summer night, with the last gold of the day along the hills. Your
// pointer is the sun of these flowers: their heads turn to it, one after another, and its light glows
// through their petals. Fireflies gather around it, and a bumblebee is asleep on the largest flower.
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
  frame,
  fract,
  fresh,
  fwidth,
  instance,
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
  signed,
  sign,
  sin,
  size,
  smoothstep,
  sqrt,
  step,
  table,
  time,
  turn,
  unsigned,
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
/** A point measured from the window's top right corner. */
const fromCorner = (x: number, y: number) => vec2(size.x - x * scale(), size.y - y * scale())
/** How far from the left, past the app's side panel. */
const fromLeft = (x: number) => 262 + x * scale()

/**
 * 1 where the app has words: its title bar, the column over the prompt box, the theme button right of
 * that, and a side panel on either side. It fades out over a long way, so that no edge shows.
 */
const words = (at: vec2) => {
  // Nor does a straight line, where a bright glow is held back.
  const x = at.x + 28 * sin(at.y * 0.0118 + 1.1)
  const bar = smoothstep(size.y - 150, size.y - 40, at.y)
  const box = prompt()
  const left = box.x * size.x
  const right = box.z * size.x
  // Where there is hardly any room beside the column (it is the same on both sides), flowers stand on its edge: there it ends farther out.
  const tight = smoothstep(110, 30, size.x - right)
  const column = smoothstep(left - 105 - 60 * tight, left + 45 - 70 * tight, x) * smoothstep(right + 66 + 60 * tight, right - 56 + 70 * tight, x)
  // A panel on one side pushes the prompt box to the other: twice as far off center is its width.
  const lean = left + right - size.x
  const panel = lean > 0 ? smoothstep(lean + 40, lean - 44, x) * step(80, lean) : smoothstep(size.x + lean - 40, size.x + lean + 44, x) * step(80, -lean)
  const button = smoothstep(120, 55, abs(at.x - right - 42)) * smoothstep(78, 34, at.y)
  const all = max(bar, max(max(column, button), panel) * step(0.01, box.z))
  return all * all
}

/**
 * Hold a color back where `behind` is 1 (behind words): what is dark stays as it is, and nothing gets
 * too bright to read on. It gets a touch warmer as it is held back, as yellow that is only darkened is olive.
 */
const calm = (color: vec3, behind: number) => {
  const over = (behind * dot(color, vec3(0.2126, 0.7152, 0.0722))) / 0.066
  const left = 1 / sqrt(1 + over * over)
  return vec3(color * left * mix(vec3(1.03, 0.95, 0.6), vec3(1), left))
}


// ── Drawn once ──────────────────────────────────────────────────────────────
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


// ── Turning things ──────────────────────────────────────────────────────────
const cross = (a: vec3, b: vec3) => vec3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)
/** v turned by the quaternion q. */
const turned = (q: vec4, v: vec3) => vec3(v + 2 * cross(vec3(q.xyz), vec3(cross(vec3(q.xyz), v) + q.w * v)))
/** The turn b, then the turn a. */
const after = (a: vec4, b: vec4) => vec4(vec3(a.w * b.xyz + b.w * a.xyz + cross(vec3(a.xyz), vec3(b.xyz))), a.w * b.w - dot(a.xyz, b.xyz))
const aboutX = (a: number) => vec4(sin(a / 2), 0, 0, cos(a / 2))
const aboutY = (a: number) => vec4(0, sin(a / 2), 0, cos(a / 2))
const aboutZ = (a: number) => vec4(0, 0, sin(a / 2), cos(a / 2))
/** The way a head looks that leans by (x, y): 0 is straight at you, 1 is 45 degrees to a side. */
const looks = (lean: vec2) => vec3(normalize(vec3(lean, 1)))
/** The turn that takes a head from looking at you to looking along d. */
const facing = (d: vec3) => vec4(normalize(vec4(-d.y, d.x, 0, 1 + d.z)))

// ── The light ───────────────────────────────────────────────────────────────
/** What is left of the day: a soft warm light from the upper left, in front. */
const KEY = vec3(-0.44, 0.56, 0.7)
/** The gold along the hills, which stands behind the flowers and shines through them. */
const DUSK = vec3(-0.42, 0.02, -0.91)
/** How high up the field ends, where the hills begin, and where the gold behind them is strongest. */
const HORIZON = 300
const duskAt = () => vec2(size.x - 128 * scale(), HORIZON * scale())
/** What the flowers look at while no light calls them: a little into the window, so that you see their faces. */
const restAt = () => vec2(size.x - 330 * scale(), HORIZON * scale())

/** The yellow of a petal in this much light. The darker it is the warmer it gets: yellow that is only darkened is olive. */
const gold = (much: number) => {
  // However bright the light, it never burns out to lemon.
  const f = (much * much) / 1.75
  const l = much / sqrt(sqrt(1 + f * f))
  return vec3(vec3(1, 0.62, 0.03) * l * vec3(1, 0.49 + 0.51 * min(l, 1), 0.28 + 0.72 * l))
}
/** How much of its light a thing keeps behind words, when it shines this much. No more than `most` is left of it. */
const held = (l: number, behind: number, most: number) => {
  const over = (behind * l * 0.62) / most
  return 1 / sqrt(1 + over * over)
}
/** The color of what lies in the shade out there: the night's own blue-green. */
const SHADE = vec3(0.0024, 0.0058, 0.0078)
/**
 * The yellow of a petal out in the field. It keeps its hue however little light it gets, and what gets hardly any
 * takes the color of the night: so thin rims of gold stand in a cool dark, and nothing turns brown.
 */
const goldFar = (much: number, behind: number) => {
  const l = (much * much) / (much + 0.045)
  return vec3(vec3(1, 0.65, 0.045) * l * held(l, behind, 0.088) + SHADE * (1 - 0.8 * smoothstep(0, 0.16, much)))
}
/** The mist between the rows: how thick it is at a place that is so many units under the horizon. It creeps along in long wisps. */
const mistAt = (at: vec2, low: number) => {
  const far = exp(-max(low, 0) / 78)
  const wisp = grain.sample(vec2((at.x / size.y) * (0.34 + 0.5 * far) + time * 0.0035, low * 0.0041 + 0.12 * far), 0).x
  return clamp((wisp - 0.36) * 2.4, 0, 1) * (0.1 + 0.5 * far)
}
/** Its color, which has a touch of the gold where that stands behind it: `near` is 1 there. */
const mistColor = (near: number) => vec3(vec3(0.0062, 0.0125, 0.0155) + vec3(0.05, 0.033, 0.006) * near)

// ── Drawn once: the disc of a sunflower ─────────────────────────────────────
const GOLDEN = 2.399963
const FLORETS = 640
/** How far the disc reaches, where the tips of the petals are at 1. */
const DISC = 0.41
/** How far its florets stand up, `r` away from the middle: a dome with a dent in it. */
const dome = (r: number) => 0.3 * (1 - r * r * r) - 0.07 * exp(-r * r * 9)
// The florets of the disc, each 137.5 degrees on from the one before it. x is how far out of the disc a
// spot is (below 0 inside), y its tone, and zw are its slopes.
const seeds = buffer({ once: true, size: [384, 384], float: 16 }, p => {
  const at = vec2((p.uv - 0.5) * 2.2)
  const r = length(at)
  const angle = atan(at.y, at.x)
  const middle = floor(min(r, 1) * min(r, 1) * FLORETS) - 75
  let best = 9
  let next = 9
  let which = 0
  let off = vec2(0)
  for (let j = 0; j < 3; j++) {
    for (let i = 0; i < 50; i++) {
      const n = middle + j * 50 + i
      const some = fract(n * 0.7548 + 0.31)
      const out = sqrt(max(n, 0) / FLORETS) + 0.016 * (some - 0.5)
      const round = (fract((angle - n * GOLDEN) / (2 * PI) + 0.5) - 0.5) * 2 * PI * max(r, 0.02) + 0.012 * (fract(n * 0.5698) - 0.5)
      const gap = n < 0 || n > FLORETS ? 9 : length(vec2(round, (r - out) * 0.86))
      if (gap < best) {
        next = best
        best = gap
        which = n
        off = vec2(round, r - out)
      } else {
        next = min(next, gap)
      }
    }
  }
  const own = hash(which + 0.5)
  const other = fract(own * 57.3)
  const patch = grain.sample(vec2(at * 0.11 + 0.4), 0).x - 0.5
  const ring = sqrt(which / FLORETS) + 0.22 * patch
  const wide = 0.04
  // From the crack between two florets (0) to the middle of one (1).
  const inside = clamp((next - best) / (wide * 1.2), 0, 1)
  const q = vec2(off / wide)
  // At the rim the florets are open: small stars with a bright, forked pistil that stands out. Nearer to the middle they are buds.
  const star = 0.6 + 0.28 * cos(5 * atan(q.y, q.x) + own * 40)
  const lobes = smoothstep(star + 0.25, star - 0.2, length(q) * (1 - 0.25 * own))
  const fork = vec2(abs(q.x - 0.3 * (other - 0.5)) - 0.2 * max(q.y, 0), q.y - 0.25 - 0.3 * (own - 0.5))
  const pistil = smoothstep(0.24, 0.08, length(vec2(fork.x, max(abs(fork.y) - 0.3, 0))))
  const opened = smoothstep(0.62, 0.74, ring + 0.16 * (own - 0.5))
  const bud = smoothstep(0.4, 0.27, ring + 0.08 * (own - 0.5))
  const dark = (1 - opened) * (1 - bud)
  // The dark ring holds some florets that have just opened, and grains of pollen.
  const dust = step(0.86, own) * smoothstep(0.5, 0.15, length(q))
  const tone =
    opened * (0.03 + inside * (0.1 + 0.36 * lobes * (0.5 + other)) + 0.78 * pistil * (0.35 + 0.75 * own)) +
    bud * (0.06 + 0.66 * inside * inside * (0.62 + 0.7 * own) + 0.2 * smoothstep(0.35, 0.08, length(vec2(q - vec2(0, 0.12))))) +
    dark * (0.02 + 0.17 * inside * inside * (0.4 + other) + 0.6 * dust)
  // The whole disc is round, and so is each floret.
  const side = vec2(at / max(r, 0.01))
  const curve = 0.9 * r * r - 1.26 * r * exp(-r * r * 9)
  const bend = vec2(side * off.y + vec2(-side.y, side.x) * off.x)
  const slope = vec2(side * -curve - (bend / wide) * mix(1.1, 1.5, opened) * inside)
  return vec4(r > 0.93 ? max(r - 1.03 - 0.03 * own, best - wide * (0.7 + 0.5 * pistil)) : r - 1.02, tone, slope)
})

// ── Drawn once: petals, leaves and stems ────────────────────────────────────
/** How far it is from the middle of a petal to its side, v of the way from its foot to its tip, in petal lengths. */
const breadth = (v: number, own: number) => {
  const s = clamp((v - 0.3) / 0.7, 0, 1)
  return (0.126 + 0.036 * own) * mix(0.4, 1, smoothstep(-0.03, 0.42, v)) * (1 - pow(s, 1.7 + 0.5 * own)) * (1 - 0.16 * s)
}
/** A petal at (u, v), v running from its foot to its tip: how far outside it that is, its tone, and its slopes along and across. */
const petal = (u0: number, v: number, own: number) => {
  const u = u0 - 0.024 * sin(v * 4.2 + own * 40) * v
  const wide = breadth(v, own)
  const c = u / max(wide, 0.012)
  const side = u < 0 ? -1 : 1
  const wave = 0.0035 * sin(v * 13 + own * 50 + side) + 0.002 * sin(v * 29 + own * 90 - side * 2)
  // Some tips are split.
  const split = own > 0.7 ? 0.03 * smoothstep(0.014, 0, abs(u - 0.004)) : 0
  const edge = max(abs(u) - wide - wave * smoothstep(0, 0.03, wide), v - 0.995 + split)
  // Fine veins run along it from its foot to its tip, with a crease in the middle and a fold on either side.
  const wood = grain.sample(vec2(c * 0.07 + own * 3.1, v * 0.2 + own * 5.3), 0)
  const long = grain.sample(vec2(c * 0.16 + own * 7.7, v * 0.05 + own * 2.9), 0).z
  const line = c * 27 + 3 * (wood.x - 0.5)
  const vein = (0.5 + 0.5 * cos(line)) * (0.4 + 1.2 * long) * smoothstep(1.05, 0.8, abs(c))
  const crease = exp(-c * c * 46)
  const fold = abs(c) - 0.5
  const across = -0.62 * c + 1.5 * c * crease + side * 1.9 * fold * exp(-fold * fold * 40) + 0.09 * sin(line) + 0.75 * (long - 0.5)
  const along = 0.13 * sin(v * 7 + own * 20 + c * 1.3) + 0.35 * (wood.y - 0.5) + 0.07 * sin(v * 17 + own * 70 - c)
  // Its foot is a deeper orange, and so are its veins. Its rim is thin and pale.
  const tone = 0.62 + 0.3 * (wood.x - 0.5) + 0.7 * (long - 0.5) - 0.12 * vein - 0.13 * crease - 0.3 * smoothstep(0.36, 0, v) + 0.16 * smoothstep(-0.02, 0, edge)
  return vec4(edge, tone, along, across)
}

/** A broad leaf on its stalk, heart-shaped at its foot, told in the same way. */
const bladeWide = (v: number) => 0.43 * pow(max(sin(PI * pow(clamp((v + 0.13) / 1.13, 0, 1), 0.56)), 0), 0.86)
const foliage = (u: number, v: number) => {
  const x = abs(u)
  const teeth = 0.018 * (fract(v * 11 - x * 5) - 0.4) * smoothstep(0.98, 0.8, v)
  const blade = max(x - bladeWide(v) - teeth, max(v - 1, -0.12 - v + 0.16 * smoothstep(0.12, 0, x)))
  const stalk = max(x - 0.017 + 0.006 * v, v - 0.05)
  const edge = min(blade, stalk)
  const rough = grain.sample(vec2(u * 0.55 + 0.31, v * 0.55 + 0.17), 0)
  // A rib in the middle, two strong ones from the foot, and small ones that branch off.
  const rib = smoothstep(0.018 - 0.013 * v, 0.004, x)
  const strong = smoothstep(0.013, 0.002, abs(x * 0.8 - (v + 0.02) * 0.6)) * step(0, v) * smoothstep(0.55, 0.2, v)
  const twig = fract(v * 6.3 - x * 5.6 + 0.35 * (rough.x - 0.5))
  const small = smoothstep(0.09, 0.02, abs(twig - 0.5)) * smoothstep(0.02, 0.06, x)
  // Between them a net of the finest ones.
  const net = grain.sample(vec2(u * 2.1 + 0.6, v * 2.1), 0).y
  const tone = 0.4 + 0.6 * (rough.x - 0.5) + 0.46 * max(rib, max(strong * 0.8, small * 0.55)) + 0.5 * (net - 0.5)
  // The blade swells up between its ribs.
  const along = (twig - 0.5) * 0.9 * smoothstep(0.02, 0.08, x) + 0.9 * (net - 0.5)
  const across = (u < 0 ? -1 : 1) * (0.34 * smoothstep(0, 0.03, x) - 0.5 * (twig - 0.5)) + 0.9 * (rough.z - 0.5)
  return vec4(edge, tone, along, across)
}

/** A stem that runs upward, u from -1 to 1 between its sides, with a fuzz of fine hairs all over. */
const stalk = (u: number, v: number) => {
  const x = abs(u)
  const streak = grain.sample(vec2(u * 0.1 + 0.6, v * 0.35), 0)
  const fuzz = grain.sample(vec2(u * 0.33 + 0.2, v * 1.3 + x * 0.2), 0)
  return vec4((x - 1) * 0.055, 0.4 + 0.9 * (streak.z - 0.5) + 0.7 * (fuzz.y - 0.5) + 0.5 * smoothstep(0.86, 1, x), 0.8 * (fuzz.y - 0.5), clamp(u, -0.94, 0.94) * -1.35 + 0.9 * (streak.z - 0.5))
}

/** How far p is from the line a to b. */
const toLine = (p: vec2, a: vec2, b: vec2) => {
  const go = vec2(b - a)
  return length(vec2(p - a - go * clamp(dot(p - a, go) / max(dot(go, go), 0.001), 0, 1)))
}
/** A bumblebee from above, its head toward x and its body from -1 to 1. Its tone runs from black over yellow to cream. */
const bumble = (x: number, y: number) => {
  // Three furry balls: a broad belly that narrows to its tail, a round breast, and a small head.
  const belly = vec2((x + 0.4) / 0.6, y / (0.52 - 0.13 * smoothstep(-0.35, -1, x)))
  const breast = vec2((x - 0.28) / 0.37, y / 0.45)
  const head = vec2((x - 0.73) / 0.18, y / 0.24)
  const isHead = x > 0.62
  const isBelly = x < 0
  const round = vec2(isHead ? head : isBelly ? belly : breast)
  const far = length(round)
  // Its hairs stand out all around, and on the belly they lie backward.
  const root = vec2(round - vec2(isBelly ? 0.95 : 0, 0))
  const way = atan(root.y, isBelly ? -root.x : root.x)
  const out = length(root)
  const hair = grain.sample(vec2(way * 0.3 + (isBelly ? 0.3 : 0.7), out * 0.13), 0).z - 0.5 + 0.7 * (grain.sample(vec2(way * 0.74 + 0.2, out * 0.3 + 0.3), 0).z - 0.5)
  const body = min(min((length(belly) - 1) * 0.5, (length(breast) - 1) * 0.4), (length(head) - 1) * 0.2 + 0.02)
  const p = vec2(x, abs(y))
  const legs = min(min(toLine(p, vec2(0.45, 0.36), vec2(0.72, 0.55)), toLine(p, vec2(0.2, 0.4), vec2(0.14, 0.7))), min(toLine(p, vec2(0, 0.4), vec2(-0.24, 0.66)), toLine(p, vec2(-0.24, 0.66), vec2(-0.46, 0.7)))) - 0.03
  const feelers = min(toLine(p, vec2(0.82, 0.08), vec2(0.95, 0.2)), toLine(p, vec2(0.95, 0.2), vec2(1.09, 0.23))) - 0.018
  const edge = min(body - 0.3 * hair - 0.015, min(legs, feelers))
  // A yellow collar, a yellow band around the belly and a pale tail. They bend with the body, and their borders are ragged.
  const at = x + 0.15 * hair + 0.24 * y * y
  const yellow = smoothstep(0.4, 0.46, at) * smoothstep(0.68, 0.62, at) + smoothstep(-0.3, -0.24, at) * smoothstep(-0.02, -0.08, at)
  const cream = smoothstep(-0.7, -0.77, at)
  const inside = smoothstep(0.05, 0, body)
  const seam = max(smoothstep(0.08, 0, abs(x + 0.01 - 0.1 * y * y)), smoothstep(0.05, 0, abs(x - 0.62)))
  const tone = (0.06 + 0.24 * hair + yellow * (0.46 + 0.62 * hair) + cream * (0.86 + 0.5 * hair)) * inside * (1 - 0.6 * seam) + 0.03
  const steep = sqrt(max(1 - far * far, 0.1))
  return vec4(edge, clamp(tone, 0.02, 1), vec2(((-0.92 * round) / steep) * inside + vec2(1.5 * hair, 1.1 * hair * (y < 0 ? -1 : 1))))
}
/** Its wing, u along it from the shoulder (0) to the tip, w across. The tone shows its veins. */
const wing = (u: number, w: number) => {
  const half = 0.2 * pow(max(sin(PI * pow(clamp(u, 0, 1), 1.5)), 0), 0.62) + 0.012
  const middle = w + 0.05 * sin(u * 3)
  const vein = min(min(abs(middle - 0.1 * u), abs(middle + 0.16 * u * u)), min(abs(u - 0.62 + middle * 1.2) + step(0.16, abs(middle)), abs(middle + 0.02 - 0.24 * (u - 0.4)) + step(u, 0.4)))
  return vec4(max(abs(middle) - half, max(u - 1, -u)), smoothstep(0.018, 0.004, vein), 0.5 * (u - 0.5) + 0.3 * sin(u * 30) * 0.3, -middle * 2)
}

/** How wide and how high one cell for a petal is, in petal lengths. */
const CELL = vec2(0.5, 1.14)
// One sheet for all that is near you. At its foot eight petals; above them a stem and a bract, the small
// green leaf behind the petals, and a bee and its wing; and in its upper half the disc and a leaf.
const sheet = buffer({ once: true, size: [1024, 1024], filter: 'mipmap' }, p => {
  const spot = vec2(p.uv * vec2(8, 4))
  const n = floor(spot.x)
  const u = (fract(spot.x) - 0.5) * CELL.x
  const v = fract(spot.y) * CELL.y - 0.07
  const half = vec2(fract(p.uv.x * 2), fract(p.uv.y * 2))
  let all = petal(u, v, spot.y > 1 ? 0.3 : hash(n * 3.7 + 1.1))
  if (p.uv.y > 0.5) {
    all = p.uv.x < 0.5 ? seeds.sample(half, 0) : foliage((half.x - 0.5) * 1.12, half.y * 1.54 - 0.47)
  } else if (spot.y > 1 && n < 0.5) {
    all = stalk((fract(spot.x) - 0.5) * 3.4, fract(spot.y))
  } else if (spot.y > 1 && n > 1.5 && n < 3.5) {
    all = bumble((fract(spot.x / 2) - 0.5) * 2.5, (fract(spot.y) - 0.5) * 2.5)
  } else if (spot.y > 1 && n > 3.5 && n < 4.5) {
    all = wing(fract(spot.y) * 1.2 - 0.1, (fract(spot.x) - 0.5) * 0.6)
  }
  return vec4((all.x + 0.1) / 0.3, all.y, all.zw / 2.8 + 0.5)
})
/** Where things are on the sheet: petal n (8 is the bract) at (u, v), the disc, the leaf, the bee, its wing and the stem. */
const onPetal = (n: number, u: number, v: number) => vec2((mod(n, 8) + (n > 7.5 ? 1.5 : 0.5) + u / CELL.x) / 8, (step(7.5, n) + (v + 0.07) / CELL.y) / 4)
const onDisc = (at: vec2) => vec2(0.25 + at.x / 4.4, 0.75 + at.y / 4.4)
const onLeaf = (u: number, v: number) => vec2(0.75 + u / 2.24, 0.5 + (v + 0.47) / 3.08)
const onBee = (x: number, y: number) => vec2(0.375 + x / 10, 0.375 + y / 10)
const onWing = (u: number, w: number) => vec2((4.5 + w / 0.6) / 8, (1 + (u + 0.1) / 1.2) / 4)
const onStem = (u: number, v: number) => vec2((0.5 + u / 3.4) / 8, (1 + v) / 4)

// ── What the flowers feel ───────────────────────────────────────────────────
/** How many big flowers there are. The last one is the largest, and nearest to you. */
const BLOOMS = 8
const NEAREST = BLOOMS - 1
// Each big flower, from far to near: how far it is from the window's right edge (below 0: from the left, past the
// side panel), how high up, how far its petals reach, how much it is out of focus. Then where its stem comes from,
// and how wide the free room beside the conversation has to be for it.
const BLOOM = table([
  [-352, 306, 62, 0.022],
  [54, 748, 47, 0.06],
  [172, 612, 59, 0.03],
  [372, 366, 72, 0.016],
  [40, 484, 82, 0.012],
  [-88, 474, 80, 0.012],
  [-122, 226, 108, 0],
  [105, 246, 124, 0],
  [-300, -60, 460, 0],
  [136, -60, 0, 0],
  [222, -60, 0, 0],
  [320, -60, 500, 0],
  [4, -60, 0, 0],
  [-104, -60, 0, 0],
  [-166, -60, 0, 0],
  [74, -90, 0, 0],
])
/** Where there is little room beside the conversation the flowers on that side are smaller and stand closer to the edge. */
const roomBy = (across: number) => {
  const box = prompt()
  const free = across < 0 ? box.x * size.x - 262 : (1 - box.z) * size.x
  return box.z < 0.01 ? 1 : clamp((free / scale() + 10) / (across < 0 ? 246 : 238), 0.6, 1)
}
/** A place told as the table tells it. */
const placed = (across: number, up: number) => vec2(across < 0 ? fromLeft(-across * roomBy(across)) : size.x - across * roomBy(across) * scale(), up * scale())
const homeOf = (f: number) => {
  const me = BLOOM.at(f)
  return placed(me.x, me.y)
}
/** How far the petals of flower f reach. */
const reachOf = (f: number) => {
  const me = BLOOM.at(f)
  return me.z * roomBy(me.x) * scale()
}

/** Where the head of flower f is now, and which way it looks. */
const headOf = (f: number) => {
  const me = BLOOM.at(f)
  return vec2(homeOf(f) + mind.at(vec2(f, 2)).xy * scale() * (0.4 + me.y / 700))
}
/** Whether flower f shows: some stand only where there is much room beside the conversation. */
const grows = (f: number) => BLOOM.at(f + BLOOMS).z * scale() <= (BLOOM.at(f).x < 0 ? prompt().x * size.x - 262 : (1 - prompt().z) * size.x)

// The last press, and the flower it hit: the nearest one that has it within its petals.
const pressed = () => {
  let last = vec4(mind.at(vec2(BLOOMS, 2)))
  last = vec4(last.xy, min(last.z + tick(), 99), last.w)
  for (const q of pointers) {
    if (real(q.at, q.was) && q.down > 0.5 && q.age <= 0) {
      let which = -1
      for (let f = 0; f < BLOOMS; f++) {
        if (grows(f) && length(q.at - headOf(f)) < reachOf(f) * 0.95) {
          which = f
        }
      }
      last = vec4(q.at, 0, which)
    }
  }
  return first ? vec4(0, 0, 99, -1) : kept(last)
}
const tally = () => {
  const last = mind.at(vec2(BLOOMS + 1, 0))
  let many = last.x
  let soft = last.y
  for (const q of pointers) {
    if (real(q.at, q.was) && q.down > 0.5 && q.age <= 0) {
      many = mod(many + 1, 60)
      soft = q.over
    }
  }
  const wind = abs(mind.at(vec2(BLOOMS, 1)).x)
  return first ? vec4(0) : kept(vec4(many, soft, mod(last.z + tick() * (0.34 + 1.9 * wind), 2 * PI), 0))
}

// The bee: where it is and how fast it flies; then how long it has been awake (99: it sleeps), its flower,
// which way it heads, and how much it is in the air.
const BEE = 23
/** Where it lies on the disc of its flower, in disc widths, and how it is turned. */
const BED = vec3(-0.16, 0.3, 2.5)
const bedOf = (f: number) => {
  const turn = facing(looks(vec2(mind.at(vec2(f, 0)).xy)))
  const r = length(BED.xy)
  return vec2(headOf(f) + turned(turn, vec3(vec3(BED.xy, dome(r) + 0.1) * DISC)).xy * reachOf(f))
}
const beeNow = (more: boolean) => {
  const now = tick()
  const at = mind.at(vec2(BLOOMS + 1, 1))
  const own = mind.at(vec2(BLOOMS + 1, 2))
  const press = mind.at(vec2(BLOOMS, 2))
  const lamp = mind.at(vec2(BLOOMS, 0))
  let awake2 = own.x
  let flower = grows(own.y) ? own.y : NEAREST
  const bed = bedOf(flower)
  const sleeps = awake2 > 90
  if (sleeps && press.z <= 0 && (abs(press.w - flower) < 0.5 || length(vec2(press.xy - at.xy)) < 30 * scale())) {
    awake2 = 0
  } else if (!sleeps) {
    const before = awake2
    awake2 += now
    if (before <= 1.5 && awake2 > 1.5) {
      // Once it is in the air it picks another flower, one that shows in every window, for its next nap.
      const next = [NEAREST, 4, 6, 2, 5][int(floor(hash(time * 1.3) * 4.99))]!
      flower = abs(next - flower) < 0.5 || !grows(next) ? (flower > NEAREST - 0.5 ? 4 : NEAREST) : next
    }
  }
  // It shakes itself awake, flies up and once and a half around your light, and then down to its new bed.
  const turn = awake2 * 3.5 + 1.2
  const ring = vec2(vec2(cos(turn), 0.8 * sin(turn)) * (78 + 12 * sin(awake2 * 2.3)) * scale())
  const goal = vec2(awake2 < 4.3 ? vec2(lamp.z > 0.1 ? lamp.xy : press.xy) + ring : bed)
  const flies2 = !sleeps && awake2 > 0.5
  let speed = vec2(at.zw + ((goal - at.xy) * (awake2 < 4.3 ? 17 : 9) - at.zw * 5) * now)
  speed = vec2(speed * min(1, (460 * scale()) / max(length(speed), 1)))
  let pos = vec2(at.xy + speed * now)
  const lands = awake2 > 4.6 && (length(vec2(pos - bed)) < 7 * scale() || awake2 > 12)
  if (!flies2) {
    pos = bed
    speed = vec2(0)
  }
  awake2 = sleeps && awake2 > 90 ? 99 : flies2 && lands ? 99 : awake2
  const up = mix(own.w, flies2 && !lands ? 1 : 0, 1 - exp(-now * 5))
  const heading = flies2 && length(speed) > 30 ? atan(speed.y, speed.x) : own.z
  if (first) {
    return more ? vec4(99, NEAREST, 0, 0) : vec4(homeOf(NEAREST), 0, 0)
  }
  return kept(more ? vec4(awake2, flower, heading, up) : vec4(pos, speed))
}

// One column a flower: which way its head leans and how fast that changes; where it would like to look,
// how long ago it lost a petal, and which; how far it is off its place, and how fast that changes. Then comes
// the light your pointer carries (its eased place, how bright, how long it has rested) over the wind (how
// strong and which way, seconds until the next gust, which way that will go, how many there have been) over
// the last press (where, how long ago, on which flower: -1 on none). In the last column are how many presses there
// have been, how gentle the last one was and how far the windmill has turned; then the bee: see below.
const mind: Buffer = buffer({ size: [BLOOMS + 2, 3], float: 32, filter: 'nearest' }, p => {
  const f = p.cell.x
  const now = tick()
  const light = mind.at(vec2(BLOOMS, 0))
  const wind = mind.at(vec2(BLOOMS, 1))
  if (f > BLOOMS + 0.5) {
    return p.cell.y < 0.5 ? tally() : beeNow(p.cell.y > 1.5)
  }
  if (f > BLOOMS - 0.5) {
    if (p.cell.y > 1.5) {
      return pressed()
    }
    if (p.cell.y > 0.5) {
      // Every half a minute or so, a gust that lasts a few seconds.
      let next = wind.y - now
      let way = wind.z
      let many = wind.w
      if (next < -4.2) {
        next = 16 + 24 * hash(time)
        way = hash(time * 1.7) < 0.65 ? -1 : 1
        many = mod(many + 1, 64)
      }
      const blows = next < 0 ? sin((-next / 4.2) * PI) : 0
      return first ? vec4(0, 7, -1, 0) : kept(vec4(mix(wind.x, blows * way, 1 - exp(-now * 3)), next, way, many))
    }
    let place = vec2(light.xy)
    let rests = light.w + now
    let there = false
    for (const q of pointers) {
      if (real(q.at, q.was) && q.gone <= 0 && q.down < 0.5) {
        there = true
        place = light.z < 0.02 ? q.at : vec2(mix(place, q.at, 1 - exp(-now * 7)))
        rests = length(q.at - q.was) > 0.8 || q.age <= 0 ? 0 : rests
      }
    }
    // The app stops telling of a pointer that rests, after half a second. Its light stays where it is for a good
    // while, unless it went off at an edge of the window.
    const left = min(min(place.x, size.x - place.x), min(place.y, size.y - place.y)) < 14
    const bright = there || (light.z > 0.02 && !left && rests < 45) ? 1 : 0
    return first ? vec4(0, 0, 0, 99) : kept(vec4(place, clamp(mix(light.z, bright, 1 - exp(-now * (bright > light.z ? 2.6 : 0.7))), 0, 1), min(rests, 99)))
  }

  const pose = mind.at(vec2(f, 0))
  const wish = mind.at(vec2(f, 1))
  const off = mind.at(vec2(f, 2))
  const me = BLOOM.at(f)
  const home = homeOf(f)
  const own = hash(f * 3.3 + 0.4)
  // With no pointer they look at the last light along the hills and nod a little, as if asleep.
  const idle = vec2((restAt() - home) / (520 * scale()))
  let aim = vec2(idle.x / sqrt(1 + idle.x * idle.x * 1.9) + 0.05 * sin(time * 0.31 + f * 2.1), -0.2 + 0.05 * sin(time * 0.47 + f * 1.3))
  if (light.z > 0.02) {
    // The sun stands a good way in front of them, and no stem turns farther than 50 degrees.
    const gap = vec2((light.xy - home) / (210 * scale()))
    aim = vec2(mix(aim, vec2(gap * 1.2) / sqrt(1.2 + dot(gap, gap)), smoothstep(0, 0.6, light.z)))
  }
  // A press on it gives it a good shake.
  const press = mind.at(vec2(BLOOMS, 2))
  const hit = press.z <= 0 && abs(press.w - f) < 0.5 ? mix(1, 0.6, mind.at(vec2(BLOOMS + 1, 0)).y) : 0
  const from = vec2(vec2(home - press.xy) / reachOf(f))
  if (p.cell.y > 1.5) {
    let push = vec2(16 * sin(time * 0.62 + f * 1.7) + 9 * sin(time * 1.13 + f) + wind.x * (170 + 60 * sin(time * 2.6 + f)), 5 * sin(time * 0.8 + f * 2.3) - 40 * abs(wind.x))
    let speed = vec2(off.zw)
    for (const q of pointers) {
      if (real(q.at, q.was) && q.age > 0) {
        const near = exp(-dot(q.at - home, q.at - home) / (9000 * scale() * scale()))
        push = vec2(push + clamp((q.at.x - q.was.x) / max(now, 0.004), -900, 900) * near * vec2(0.3, 0) + clamp((q.at.y - q.was.y) / max(now, 0.004), -900, 900) * near * vec2(0, 0.18))
      }
    }
    speed = vec2(speed + (push - off.xy * 15 - speed * 2.2) * now + hit * (from * 42 + vec2(0, -34)))
    return first ? vec4(0) : kept(vec4(clamp(off.xy + speed * now, -26, 26), clamp(speed, -140, 140)))
  }
  if (p.cell.y > 0.5) {
    return first ? vec4(aim, 99, 0) : kept(vec4(mix(wish.xy, aim, 1 - exp(-now / (0.12 + 0.55 * own))), hit > 0 ? 0 : min(wish.z + now, 99), hit > 0 ? floor(hash(time * 3.1) * 30) + 24 : wish.w))
  }
  let speed = vec2(pose.zw)
  speed = vec2(speed + ((wish.xy - pose.xy) * (7 + 5 * own) - speed * (3.1 + 0.6 * own)) * now + hit * (from * 3 + vec2(2.2 * (hash(time) - 0.5), -1.6)))
  return first ? vec4(aim, 0, 0) : kept(vec4(clamp(pose.xy + speed * now, -1.6, 1.6), clamp(speed, -6, 6)))
})

/** What your pointer's light sends to a spot that faces n: x what it gets on this side, y what comes through from the other. */
const lantern = (n: vec3, at: vec2) => {
  const lamp = mind.at(vec2(BLOOMS, 0))
  const toward = vec3((lamp.xy - at) / scale(), 62)
  const reach = dot(toward, toward)
  const face = dot(n, toward) / sqrt(reach)
  return vec2(vec2(max(face * 0.85 + 0.15, 0), max(0.22 - face, 0)) * (lamp.z / (1 + reach / 9000 + (reach * reach) / 2.6e9)))
}

// ── Fireflies ───────────────────────────────────────────────────────────────
const FLIES = 52
/** Where firefly i lives when nothing calls it: most of them by the flowers on either side, the others over the field. */
const nestOf = (i: number) => {
  const a = hash(i * 1.93 + 0.2)
  const b = hash(i * 3.71 + 0.6)
  const part = mod(i, 4)
  return part < 1.5 ? fromFoot(8 + 300 * a, 40 + 560 * b * b) : part < 2.5 ? vec2(fromLeft(250 * a), (40 + 420 * b) * scale()) : vec2(size.x * (0.2 + 0.8 * a), (90 + 250 * b) * scale())
}
// Where each of them is and how fast it flies.
const flies: Buffer = buffer({ size: [FLIES, 1], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const k = scale()
  const last = flies.at(p.cell)
  const lamp = mind.at(vec2(BLOOMS, 0))
  const wind = mind.at(vec2(BLOOMS, 1)).x
  const own = hash(i * 7.3 + 0.9)
  const other = fract(own * 91.3)
  let pos = vec2(last.xy)
  let speed = vec2(last.zw)
  // Each roams about its place. When your light comes to rest, one after another flies to it and circles there.
  const slow = time * (0.16 + 0.2 * own) + own * 40
  const roam = vec2(sin(slow * 1.7 + 3 * sin(slow * 0.41)) * 62, cos(slow * 1.3 + 2.4 * sin(slow * 0.53)) * 40)
  const calls = lamp.z * smoothstep(0.4 + 3.4 * other, 1.6 + 4.2 * other, lamp.w) * step(own, mix(0.78, 0.42, words(vec2(lamp.xy))))
  const turn = time * (0.32 + 0.3 * other) * (mod(i, 2) < 0.5 ? 1 : -1) + i * 2.4
  const ring = (46 + 96 * fract(own * 37.1)) * (0.8 + 0.2 * sin(slow * 2.3))
  const goal = vec2(mix(nestOf(i) + roam * k, vec2(lamp.xy) + vec2(cos(turn), 0.72 * sin(turn)) * ring * k, calls))
  const away = vec2(goal - pos)
  const far = max(length(away), 0.01)
  const wish = vec2((away / far) * min(far * 0.8, mix(74, 170, calls) * k) + vec2(wind * 62, 12 * abs(wind) * sin(time * 2 + i)) * k)
  speed = vec2(mix(speed, wish, 1 - exp(-now * (1.1 + 0.8 * other))))
  for (const q of pointers) {
    if (real(q.at, q.was)) {
      const gap = vec2(pos - q.at)
      const reach = max(length(gap), 1)
      if (q.down > 0.5 && q.age <= 0) {
        // A press sends all that are near out in one ring.
        speed = vec2(speed + (gap / reach) * mix(330, 170, q.over) * k * smoothstep(300 * k, 60 * k, reach))
      } else if (q.down < 0.5 && q.age > 0) {
        // The pointer drags the air along.
        const path = vec2(q.at - q.was)
        speed = vec2(speed + (path / max(now, 0.004)) * 0.06 * exp((-reach * reach) / (2600 * k * k)))
      }
    }
  }
  pos = vec2(pos + speed * now)
  return first ? vec4(nestOf(i), 0, 0) : kept(vec4(clamp(pos.x, -60, size.x + 60), clamp(pos.y, -60, size.y + 60), clamp(speed, -600, 600)))
})
/** How bright firefly i glows: it swells and dies down over a second and a half each way, and then rests. By your light it never goes out. */
const glowOf = (i: number, at: vec2) => {
  const own = hash(i * 5.7 + 0.4)
  const beat = max(sin(time * (0.72 + 0.4 * own) + own * 60), 0)
  const lamp = mind.at(vec2(BLOOMS, 0))
  const gap = vec2((at - lamp.xy) / (190 * scale()))
  return mix(beat * beat, 0.4 + 0.6 * beat, lamp.z * exp(-dot(gap, gap))) * (0.65 + 0.35 * fract(own * 17.3))
}
// Their light on what is around them: x how much, yz where it comes from. All of it is soft, so a small picture does.
const shine = buffer({ scale: 0.125, float: 16 })
const shining = shapes(
  { count: 4, instances: FLIES, cover: 2.1, draw: 'strip', into: shine, blend: 'add', clear: true },
  (vertex, i) => {
    const c = vec2(vertex % 2 < 0.5 ? -1 : 1, vertex > 1.5 ? 1 : -1)
    const at = flies.at(vec2(i, 0))
    const glow = glowOf(i, vec2(at.xy))
    return { at: ((vec2(at.xy) + c * 84 * scale()) / size) * 2 - 1, a: vec4(c, glow, 0), hide: glow < 0.02 }
  },
  s => {
    const r = min(dot(s.a.xy, s.a.xy), 1)
    const much = (s.a.z * (1 - r) * (1 - r)) / (1 + 9 * r)
    return vec4(much, -s.a.x * much, -s.a.y * much, 0)
  },
)
/** What the fireflies send to a spot that faces n. */
const flicker = (n: vec3, uv: vec2) => {
  const near = shine.sample(uv)
  return max(near.x * 0.55 + dot(vec2(n.xy), vec2(near.yz)) * 0.9, 0)
}

// ── Pollen, and petals that come off ────────────────────────────────────────
// Pollen waits in three puffs. Petals come off in pairs when you press a flower, and a gust takes the last six.
const PUFFS = 3
const PUFF = 24
const POLLEN = PUFFS * PUFF
const PAIRS = 4
const FALLS = PAIRS * 2 + 6
const bits: Buffer = buffer({ size: [POLLEN + FALLS, 2], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const k = scale()
  const move = bits.at(vec2(i, 0))
  const pose = bits.at(vec2(i, 1))
  const press = mind.at(vec2(BLOOMS, 2))
  const count = mind.at(vec2(BLOOMS + 1, 0))
  const wind = mind.at(vec2(BLOOMS, 1))
  const own = hash(i * 4.7 + 0.2)
  const some = hash(i * 1.9 + time)
  const more = hash(i * 2.7 + time * 1.7)
  const struck = press.z <= 0
  const onFlower = press.w > -0.5
  let pos = vec2(move.xy)
  let speed = vec2(move.zw)
  if (i < POLLEN - 0.5) {
    // x and y are not used here; z how long it still floats, w how long it had.
    const group = whole(i, PUFF)
    const n = i - group * PUFF
    let left = max(pose.z - now, 0)
    let life = pose.w
    const air = vec2(9 * sin(time * (0.5 + own) + i) + wind.x * 150, 7 + 9 * own + 7 * sin(time * (0.7 + own) + i * 2))
    speed = vec2(mix(speed, vec2(air * k), 1 - exp(-now * (1.7 + own))))
    pos = vec2(pos + speed * now)
    if (struck && abs(group - mod(count.x, PUFFS)) < 0.5 && n < (onFlower ? mix(PUFF, PUFF * 0.6, count.y) : mix(11, 6, count.y))) {
      const aim = some * 2 * PI
      const way = vec2(cos(aim), sin(aim))
      const f = max(press.w, 0)
      const reach = reachOf(f)
      const d = looks(vec2(mind.at(vec2(f, 0)).xy))
      pos = vec2(onFlower ? headOf(f) + way * sqrt(more) * DISC * reach * 0.95 : press.xy + vec2(way.x * 52 * more, way.y * 22 - 10) * k)
      speed = vec2(onFlower ? (way * (24 + 150 * more) + d.xy * 90 + vec2(0, 44)) * k : vec2(way.x * 16, 22 + 46 * more) * k)
      life = 2.4 + 2.8 * hash(i * 3.3 + time)
      left = life
    }
    return first ? vec4(0) : kept(p.cell.y < 0.5 ? vec4(pos, speed) : vec4(0, 0, left, life))
  }

  // A petal: x how far it has turned, y how fast it turns, z how long it still shows, w whether it lies on the prompt box.
  const n = i - POLLEN
  let turn = pose.x
  let spin = pose.y
  let left = max(pose.z - now, 0)
  let rest = pose.w
  const isPair = n < PAIRS * 2 - 0.5
  const gust = wind.y < 0 && wind.y + now >= 0
  if ((isPair && struck && onFlower && abs(floor(n / 2) - mod(count.x, PAIRS)) < 0.5) || (!isPair && gust)) {
    const f = isPair ? press.w : [NEAREST, 4, 6, 2, 5, 1][int(n - PAIRS * 2)]!
    const aim = some * 2 * PI
    const reach = reachOf(f)
    pos = vec2(headOf(f) + vec2(cos(aim), sin(aim)) * reach * 0.72)
    speed = vec2(vec2(cos(aim) * 60 + wind.z * (isPair ? 0 : 60), sin(aim) * 40 + 50) * k)
    turn = aim
    spin = 5 * (more - 0.5)
    left = 19
    rest = 0
  }
  const beat = time * (1 + 0.6 * own) + own * 40
  const air = vec2(-(8 + 7 * sin(time * 0.3 + i)) + 40 * cos(beat) + wind.x * (230 + 110 * own), -(40 + 18 * own) * (0.5 + 0.55 * abs(cos(beat))) + abs(wind.x) * (46 + 60 * sin(time * 2.1 + i)))
  const box = prompt()
  const shelf = box.w * size.y + 6 * k
  const over = pos.x > box.x * size.x + 24 && pos.x < box.z * size.x - 24
  if (rest > 0.02 && left > 0.1 && over) {
    speed = vec2(speed * exp(-now * 9) + vec2(abs(wind.x) > 0.5 ? wind.x * 40 : 0, 0))
    pos = vec2(pos.x + speed.x * now, mix(pos.y, shelf, 1 - exp(-now * 12)))
    rest = min(rest + now * 4, 1)
    spin = 0
    // The wind takes it off again.
    if (abs(speed.x) > 60) {
      rest = 0
      speed = vec2(speed.x, 70 * k)
      left = max(left, 6)
    }
  } else {
    const before = pos.y
    rest = 0
    speed = vec2(mix(speed, vec2(air * k), 1 - exp(-now * 1.5)))
    spin = mix(spin, 0.7 * cos(beat * 0.7) + wind.x * 2, 1 - exp(-now * 0.9))
    pos = vec2(pos + speed * now)
    if (over && before > shelf && pos.y <= shelf) {
      pos = vec2(pos.x, shelf)
      rest = 0.03
      left = 7 + 5 * own
    }
  }
  if (pos.y < -50 * k) {
    left = 0
  }
  turn += spin * now
  return first ? vec4(0) : kept(p.cell.y < 0.5 ? vec4(pos, speed) : vec4(turn, spin, left, rest))
})

// ── The big flowers ─────────────────────────────────────────────────────────
// Each is built of strips that bend: two for its stem, six for three leaves, then the small green leaves behind
// the petals, the petals themselves from the back to the front, and last the disc. Flowers far off need fewer strips,
// and fewer steps in each. So does a picture that is not sharp yet: the app counts a rim around every triangle.
const STEMS = 2
const LEAVES = 6
const NEAR = { flowers: [4, 6, 7], bracts: 9, petals: 56, discs: 10, turns: 7, few: 3, leafy: 5, rows: [-0.42, -0.14, -0.07, 0.05, 0.24, 0.5, 0.78, 1.03], broad: 1 }
const AWAY = { flowers: [0, 1, 2, 3, 5], bracts: 0, petals: 35, discs: 6, turns: 4, few: 3, leafy: 4, rows: [-0.42, -0.1, 0.16, 0.58, 1.03], broad: 1.24 }
const NEAR_PARTS = STEMS + LEAVES + NEAR.bracts + NEAR.petals + NEAR.discs
const AWAY_PARTS = STEMS + LEAVES + AWAY.bracts + AWAY.petals + AWAY.discs

/** Where the stem of flower f runs, t of the way from the ground to its head: its middle and which way it goes. */
const stemAt = (f: number, t: number, head: vec2, d: vec3, reach: number) => {
  const root = BLOOM.at(f + BLOOMS)
  const foot = placed(root.x, root.y)
  // It meets the head from behind, so it bends where the head turns away.
  const top = vec2(head - d.xy * reach * 0.2)
  const long = length(top - foot)
  const one = vec2(foot + vec2(0, 0.42 * long))
  const two = vec2(top - vec2(d.x * 0.75, 0.5 + 0.5 * d.y) * min(reach * 1.5, 0.4 * long))
  const s = 1 - t
  return vec4(
    vec2(foot * s * s * s + one * 3 * s * s * t + two * 3 * s * t * t + top * t * t * t),
    vec2((one - foot) * 3 * s * s + (two - one) * 6 * s * t + (top - two) * 3 * t * t),
  )
}

/** What a corner of a strip hands to its pixels. */
const vary = (point: vec2, hold: vec4, spot: vec2, kind: number, open: number, thin: number, blur: number, hide: boolean) => {
  const q = vec4(hold * (hold.w < 0 ? -1 : 1))
  return {
    at: (point / size) * 2 - 1,
    a: vec4(spot, q.xy),
    b: vec4(q.z, kind + 0.005 + 0.99 * words(point), floor(blur * 999) + 0.98 * clamp(open, 0, 1), thin),
    hide,
  }
}

const part = (vertex: number, n: number, f: number, set: typeof NEAR) => {
    const k = scale()
    const me = BLOOM.at(f)
    const pose = mind.at(vec2(f, 0))
    const off = mind.at(vec2(f, 2))
    const wish = mind.at(vec2(f, 1))
    const reach = reachOf(f)
    const d = looks(vec2(pose.xy))
    const head = headOf(f)
    const turn = facing(d)
    const side = mod(vertex, 2) * 2 - 1
    const steps = px > 0.85 ? (n > STEMS - 0.5 && n < STEMS + LEAVES - 0.5 ? set.leafy : set.few) : set.turns
    const t = min(floor(vertex / 2), steps) / steps
    const own = hash((n + f * 101) * 1.37 + 0.31)
    const other = fract(own * 171.3)
    const third = fract(own * 57.7)
    const blur = me.w + (1.4 * px) / reach

    let point = vec2(0)
    let hold = vec4(0, 0, 0, 1)
    let spot = vec2(0)
    let kind = 0
    let open = 1
    // How much of the light behind it comes through.
    let thin = 0
    // Turns are told by three of their four numbers, and near half a circle the sign of the last one is not sure: a seam
    // would show. What points to the left is therefore told turned round.
    let isRound = false
    if (n < STEMS - 0.5) {
      const s = (n + t) / STEMS
      const at = stemAt(f, s, head, d, reach)
      const go = vec2(at.zw / max(length(at.zw), 0.01))
      const wide = reach * (0.056 + 0.016 * (1 - s) + 0.05 * smoothstep(0.86, 1, s))
      point = vec2(at.xy + vec2(-go.y, go.x) * side * -1.5 * wide)
      hold = aboutZ(atan(go.y, go.x))
      spot = onStem(side * 1.5, s * 0.98)
      kind = 1
      // Light falls on it from above, but not under the head.
      open = mix(0.35, 1, s) * (1 - 0.8 * smoothstep(0.84, 1, s))
    } else if (n < STEMS + LEAVES - 0.5) {
      // Each leaf is two halves, folded along its rib. It reaches up on its stalk and then hangs down.
      const leaf = floor((n - STEMS) / 2)
      const half = mod(n - STEMS, 2) * 2 - 1
      const mine = hash(leaf * 7.7 + f * 3.1 + 0.6)
      const s = 0.36 + 0.18 * leaf + 0.08 * mine
      const at = stemAt(f, s, head, d, reach)
      const way = mod(leaf + f, 2) * 2 - 1
      const long = reach * (1.24 - 0.16 * leaf) * (0.85 + 0.3 * fract(mine * 7.3))
      const v = set.rows[int(floor(t * set.turns + 0.01))]!
      const go = v + 0.42
      const rise = 0.95 + 0.5 * (fract(mine * 31.7) - 0.5) + off.z * way * 0.004
      const bow = 1.25 + 0.5 * fract(mine * 17.9)
      const angle = rise - bow * go
      const mean = rise - bow * go * 0.5
      const wide = side > 0 ? half * (max(bladeWide(v), 0.02) + 0.07 + blur) : 0
      hold = after(aboutZ(way > 0 ? angle : PI - angle), after(aboutY(0.15 + 0.55 * go), aboutX(half * 0.45 + way * 0.5 + 0.5 * (mine - 0.5))))
      isRound = way < 0
      const out = turned(hold, vec3(0, wide, 0))
      point = vec2(at.xy + vec2(cos(mean) * way, sin(mean)) * long * go * 0.94 + out.xy * long)
      spot = onLeaf(wide, v)
      kind = 1
      open = mix(0.45, 1, smoothstep(-0.1, 0.5, v)) * (0.75 + 0.35 * mine)
    } else if (n < STEMS + LEAVES + set.bracts + set.petals - 0.5) {
      // Petals, each 137.5 degrees on from the one behind it, so that they never line up.
      const j = n - STEMS - LEAVES
      const isBract = j < set.bracts - 0.5
      const rank = isBract ? 0 : (j - set.bracts) / (set.petals - 1)
      const round = isBract ? (j * 2 * PI) / max(set.bracts, 1) + f : (j - set.bracts) * GOLDEN + 0.26 * (own - 0.5) + f * 1.9
      // Where it lost a petal, a new one grows.
      const lost = isBract ? 9 : min(abs(j - set.bracts - wish.w), abs(j - set.bracts - wish.w + 13))
      const spare = (own > 0.93 ? 0.7 : 1) * (lost < 0.5 ? mix(0.12, 1, smoothstep(6, 30, wish.z)) : 1)
      const long = (isBract ? 0.42 : mix(0.68, 0.56, rank)) * (0.86 + 0.24 * third) * spare
      const start = isBract ? -0.1 : mix(-0.12, 0.46, rank) + 0.34 * (other - 0.5)
      const bend = (isBract ? -0.3 : mix(-0.25, -0.7, rank)) + 0.9 * (third - 0.5) + (own > 0.9 ? 0.45 : 0)
      const twist = 0.8 * (fract(own * 91.7) - 0.5) + (fract(own * 33.1) - 0.5) * 1.5 * t
      const lean = 0.34 * (fract(own * 13.9) - 0.5)
      const v = mix(-0.03, 1.05, t)
      const variant = isBract ? 8 : floor(fract(own * 77.7) * 7.99)
      const wide = side * (breadth(v, isBract ? 0.3 : hash(variant * 3.7 + 1.1)) + 0.025 + 0.028 * smoothstep(0, 0.2, v) * smoothstep(1.05, 0.9, v) + blur)
      const a = start + bend * v * 0.5
      isRound = cos(round + lean) < -0.2
      const across = after(turn, aboutZ(round + lean * v))
      hold = after(turn, after(aboutZ(round + 2 * lean * v), after(aboutY(-(start + bend * v)), aboutX(twist))))
      const at = vec3(turned(across, vec3(0.35 + long * v * cos(a), 0, long * v * sin(a) + 0.03 * rank)) + turned(hold, vec3(0, wide * long * set.broad, 0)))
      // What is long hangs down a little at its tip.
      point = vec2(head + (at.xy - vec2(0, 0.05 * v * v)) * reach)
      spot = onPetal(variant, wide, v)
      kind = isBract ? 1 : 0
      open = isBract ? 0.6 : mix(mix(0.24, 0.6, rank), 1, smoothstep(0.02, mix(0.62, 0.4, rank), v)) * (0.8 + 0.2 * rank) * (0.86 + 0.28 * other)
      thin = isBract ? 0 : smoothstep(0.2, 1, v) * mix(1, 0.62, rank)
    } else {
      // The disc is a dome, cut into strips.
      const j = n - STEMS - LEAVES - set.bracts - set.petals + (side > 0 ? 1 : 0)
      const x = sin((j / set.discs - 0.5) * PI) * 1.07
      const y = (2 * t - 1) * sqrt(max(1.145 - x * x, 0))
      const at = turned(turn, vec3(vec3(x, y, dome(min(length(vec2(x, y)), 1.05))) * DISC))
      point = vec2(head + at.xy * reach)
      hold = turn
      spot = onDisc(vec2(x, y))
      kind = 2
      open = 1
    }
    // The two that show only in wide windows are plain: they have no leaves, and fewer petals.
    const isPlain = set.bracts < 1 && (f < 0.5 || abs(f - 3) < 0.5) && ((n > STEMS - 0.5 && n < STEMS + LEAVES - 0.5) || (n > STEMS + LEAVES && n < STEMS + LEAVES + 8.5))
    return vary(point, isRound ? after(hold, vec4(0, 0, 1, 0)) : hold, spot, kind, open, isRound ? -0.01 - thin : thin, me.w, !grows(f) || isPlain || (px > 0.85 && set.bracts > 0 && abs(n - STEMS - LEAVES - set.bracts / 2 + 0.5) < set.bracts / 2))
}

/** What moves over the flowers: petals on their way down, and the bee with its wings. */
const LOOSE = FALLS + 3
const looseParts = (vertex: number, n: number) => {
  const k = scale()
  const side = mod(vertex, 2) * 2 - 1
  const steps = px > 0.85 ? NEAR.few : NEAR.turns
  const t = min(floor(vertex / 2), steps) / steps
  if (n < FALLS - 0.5) {
    const i = n + POLLEN
    const at = bits.at(vec2(i, 0))
    const pose = bits.at(vec2(i, 1))
    const own = hash(i * 3.1 + 0.7)
    const long = (38 + 16 * own) * k
    // It rocks as it glides and rolls over now and then. On the prompt box it lies down.
    const beat = time * (1 + 0.6 * hash(i * 4.7 + 0.2)) + hash(i * 4.7 + 0.2) * 40
    const flying = after(aboutZ(pose.x), after(aboutY(0.9 * sin(beat) + 0.4), aboutX(time * (0.5 + own) + 0.8 * cos(beat * 0.8))))
    const lying = after(aboutZ((own < 0.5 ? 0 : PI) + 0.12 * sin(i * 3)), after(aboutX(-1.05), aboutY(0.12)))
    const hold0 = vec4(normalize(mix(flying, vec4(lying * (dot(lying, flying) < 0 ? -1 : 1)), smoothstep(0, 1, pose.w))))
    const v = mix(-0.03, 1.05, t)
    const variant = floor(own * 7.99)
    const wide = side * (breadth(v, hash(variant * 3.7 + 1.1)) + 0.035)
    const bow = 0.5 + 0.6 * own
    const hold = after(hold0, aboutY(-bow * (v - 0.5)))
    const point = vec2(at.xy + vec3(turned(hold0, vec3(v - 0.5, 0, bow * (v - 0.5) * (v - 0.5) * 0.5)) + turned(hold, vec3(0, wide, 0))).xy * long)
    return { point, hold, spot: onPetal(variant, wide, v), kind: 0, open: 0.9, thin: 0.7 * smoothstep(0, 0.5, pose.z), blur: 0, hide: pose.z <= 0 }
  }
  // The bee: its body, then its two wings. Asleep it lies on the disc and breathes; in the air its wings are a blur.
  const at = mind.at(vec2(BLOOMS + 1, 1))
  const own = mind.at(vec2(BLOOMS + 1, 2))
  const up = smoothstep(0, 1, own.w)
  const bed = after(facing(looks(vec2(mind.at(vec2(own.y, 0)).xy))), after(aboutZ(BED.z), aboutY(0.12)))
  const flying = after(aboutZ(own.z), aboutX(0.35 * sin(own.x * 3)))
  const q = vec4(normalize(mix(vec4(bed * (dot(bed, flying) < 0 ? -1 : 1)), flying, up)))
  // On a flower that is farther away it is smaller too.
  const long = BEE * k * mix(0.5 + 0.5 * min(reachOf(own.y) / (124 * k), 1), 1.22, up)
  const shiver = own.x < 90 ? 0.05 * sin(time * 70) * (1 - 0.6 * up) : 0
  const w = n - FALLS
  if (w < 0.5) {
    const x = mix(-1.15, 1.18, t)
    const breath = 1 + (1 - up) * 0.05 * (0.5 + 0.5 * sin(time * 1.7)) * smoothstep(0.1, -0.4, x)
    const y = side * 0.78
    return { point: vec2(at.xy + turned(q, vec3(x * breath + shiver, y * breath, 0.1)).xy * long), hold: q, spot: onBee(x, y), kind: 3, open: 1 - up, thin: 0, blur: 0, hide: false }
  }
  const hand = w < 1.5 ? 1 : -1
  const angle = hand * mix(PI - 0.44, 1.72 + 0.12 * sin(time * 41), up)
  const hold = after(q, after(aboutZ(angle), aboutX(hand * 0.25)))
  const u = mix(-0.04, 1.04, t)
  const across = side * 0.27
  const root = turned(q, vec3(0.26 + shiver, 0.13 * hand, 0.3))
  return { point: vec2(at.xy + vec3(root + turned(hold, vec3(u * 1.15, across * (1 + 1.5 * up), 0))).xy * long), hold, spot: onWing(u, across), kind: 4, open: 1 - 0.6 * up, thin: 0, blur: 0, hide: false }
}

/** What a spot of a strip knows of itself: what it is, its picture on the sheet, and which way it faces. */
const readPart = (s: Spot) => {
  const soft = floor(s.b.z) / 999
  const fine = max(max(fwidth(s.a.x), fwidth(s.a.y)), 0.00001)
  const own = sheet.sample(vec2(s.a.xy), max(log(max(fine * 1024, soft * 210)) / 0.693, 0))
  const edge = own.x * 0.3 - 0.1
  const isRound = s.b.w < -0.005
  const slope = vec2((own.zw - 0.5) * (isRound ? -2.8 : 2.8))
  const q = vec4(s.a.zw, s.b.x, sqrt(max(1 - dot(s.a.zw, s.a.zw) - s.b.x * s.b.x, 0)))
  const n = turned(q, vec3(normalize(vec3(-slope.x, -slope.y, 1))))
  // Which of its sides you see.
  const way = q.x * q.x + q.y * q.y > 0.5 ? -1 : 1
  const blur = max(fwidth(edge) * 0.75, max(soft, 0.003))
  return {
    kind: floor(s.b.y),
    behind: (fract(s.b.y) - 0.005) / 0.99,
    open: fract(s.b.z) / 0.98,
    thin: isRound ? -0.01 - s.b.w : s.b.w,
    tone: own.y,
    seen: vec3(n.xy * way, max(n.z * way, 0.05)),
    edge,
    cover: smoothstep(blur, -blur, edge),
  }
}
/** The color of a petal: lit in front, and glowing with what shines through it. */
const petalColor = (seen: vec3, tone: number, open: number, thin: number, behind: number, sun: vec2, spark: number) => {
  const key = dot(seen, KEY)
  const front = clamp(key * 0.84 + 0.16, 0, 1)
  const through = (0.42 * clamp(0.25 - dot(seen, DUSK) * 0.75, 0, 1) + 0.6 * max(-key, 0)) * thin
  const l = ((1.2 * front * front + 0.1) * open + through + (sun.x * 1.3 + spark) * (0.4 + 0.6 * open) + sun.y * 1.1) * (0.3 + 1.12 * tone)
  // Behind words it steps back into the shade, and keeps its hue there: a petal in little light would be rust-colored.
  const dim = l * held(l, behind, 0.074)
  return vec3(mix(gold(dim), vec3(vec3(1, 0.63, 0.04) * dim), min(behind * 1.6, 1)))
}

const paintPlant = (s: Spot) => {
  const me = readPart(s)
  const sun = lantern(me.seen, s.point)
  const spark = flicker(me.seen, vec2(s.point / size))
  const front = clamp(dot(me.seen, KEY) * 0.84 + 0.16, 0, 1)
  const isDisc = step(1.5, me.kind)
  const isGreen = step(0.5, me.kind) - isDisc
  let color = petalColor(me.seen, me.tone, me.open, me.thin, me.behind, sun, spark)
  // The disc.
  const from = length(vec2((s.a.xy - vec2(0.25, 0.75)) * 4.4))
  const heart = smoothstep(0.42, 0.24, from)
  const rim = smoothstep(0.52, 0.72, from)
  const ink = vec3(mix(vec3(mix(vec3(0.34, 0.12, 0.02), vec3(0.74, 0.56, 0.05), heart)), vec3(1, 0.52, 0.03), rim))
  color = vec3(mix(color, ink * me.tone * (0.04 + 1.3 * front * front + sun.x * 1.6 + spark), isDisc))
  // Fine hairs on stems and leaves catch the light where these turn away.
  const hairs = (1 - me.seen.z) * (1 - me.seen.z) * (0.25 + 1.3 * me.tone)
  const leaf = vec3(vec3(0.05, 0.058, 0.026) * hairs * (0.3 + front) * me.open + vec3(0.036, 0.082, 0.042) * (0.3 + 1.2 * me.tone) * me.open * (0.8 * front * front + 0.06 + sun.x * 1.2 + spark * 1.2) + vec3(0.1, 0.13, 0.012) * sun.y * 0.7 * me.open)
  color = vec3(mix(color, leaf, isGreen))
  // Around each part lies its soft shadow, on whatever is behind it.
  const near = clamp(1 - me.edge / 0.05, 0, 1)
  const all = me.cover + 0.55 * near * near * (1 - isDisc * 0.3) * (1 - me.cover)
  // The petals have stepped back behind words already. Discs and leaves do it here.
  const left = me.kind < 0.5 ? 1 : held(max(color.x, color.y), me.behind, 0.056)
  return vec4(vec4(vec3(sqrt(vec3(color * left)) * me.cover), all) * shown())
}

const paintGuest = (s: Spot) => {
  const me = readPart(s)
  const sun = lantern(me.seen, s.point)
  const spark = flicker(me.seen, vec2(s.point / size))
  const front = clamp(dot(me.seen, KEY) * 0.84 + 0.16, 0, 1)
  const isBee = step(2.5, me.kind) * step(me.kind, 3.5)
  const isWing = step(3.5, me.kind)
  const petal = petalColor(me.seen, me.tone, me.open, me.thin, me.behind, sun, spark)
  // The bee: black fur with yellow bands and a pale tail. Light catches in the tips of its hairs, most at its sides.
  const fur = vec3(mix(vec3(mix(vec3(0.007, 0.0055, 0.006), vec3(1, 0.56, 0.03), smoothstep(0.17, 0.5, me.tone))), vec3(0.9, 0.8, 0.58), smoothstep(0.62, 0.85, me.tone)))
  const side = 1 - me.seen.z
  const got = 0.07 + 1.25 * front * front + sun.x * 1.6 + spark
  // Black fur has a sheen of its own, strand by strand.
  const sheen = smoothstep(0.05, 0.2, me.tone) * smoothstep(0.36, 0.2, me.tone)
  const bee = vec3(fur * (got + 0.3 * side) + (vec3(0.05, 0.045, 0.046) * sheen * front + vec3(0.06, 0.044, 0.024) * side * side * side) * got)
  // Its wings are thin as smoke: you see their veins, and a gleam where they turn to the light.
  const gleam = pow(max(dot(me.seen, vec3(-0.24, 0.3, 0.92)), 0.01), 40)
  const wing2 = vec3(vec3(0.16, 0.12, 0.07) * (0.25 + front + sun.x) + vec3(0.9, 0.78, 0.52) * gleam)
  const film = mix(1, (0.1 + 0.4 * me.tone + 0.3 * gleam) * mix(0.5, 1, me.open), isWing)
  const color = vec3(mix(vec3(mix(petal, bee, isBee)), wing2, isWing))
  // Fur has no sharp edge.
  const cover = mix(me.cover, smoothstep(0.035, -0.04, me.edge), isBee)
  const near = clamp(1 - me.edge / mix(0.05, 0.24, isBee), 0, 1)
  const shade = mix(0.5, 0.72, isBee) * near * near * (1 - isWing) * mix(1, me.open, isBee)
  const all = cover * film + shade * (1 - cover)
  return vec4(vec4(vec3(sqrt(me.kind < 0.5 ? color : calm(color, me.behind)) * cover * film), all) * shown())
}

const petalsAway = shapes({ count: 2 * AWAY.turns + 2, instances: AWAY.flowers.length * AWAY_PARTS, cover: 0.53, draw: 'strip' }, (vertex, i) => part(vertex, i - whole(i, AWAY_PARTS) * AWAY_PARTS, AWAY.flowers[int(whole(i, AWAY_PARTS))]!, AWAY), paintPlant)
const petals = shapes({ count: 2 * NEAR.turns + 2, instances: NEAR.flowers.length * NEAR_PARTS, cover: 0.95, draw: 'strip' }, (vertex, i) => part(vertex, i - whole(i, NEAR_PARTS) * NEAR_PARTS, NEAR.flowers[int(whole(i, NEAR_PARTS))]!, NEAR), paintPlant)
const guests = shapes({ count: 2 * NEAR.turns + 2, instances: LOOSE, cover: 0.035, draw: 'strip' }, (vertex, i) => {
  const one = looseParts(vertex, i)
  return vary(one.point, one.hold, one.spot, one.kind, one.open, one.thin, 0, one.hide)
}, paintGuest)

// ── Whole flowers, seen from the front, drawn once ──────────────────────────
// Those in the field are small, so each is one picture: x says where it is, y its tone, zw its slopes.
const faces = buffer({ once: true, size: [1024, 256], filter: 'mipmap' }, p => {
  const n = floor(p.uv.x * 4)
  const at = vec2((vec2(fract(p.uv.x * 4), p.uv.y) - 0.5) * 2.24)
  const r = length(at)
  const angle = atan(at.y, at.x)
  let there = 0
  let tone = 0
  let slope = vec2(0)
  // Three rings of petals, from the back to the front, and of each ring the two nearest.
  for (let l = 0; l < 3; l++) {
    const many = [22, 20, 16][l]!
    const place = (angle / (2 * PI)) * many + hash(n * 5.3 + l * 1.7) + many
    for (let j = 0; j < 2; j++) {
      const which = floor(place - 0.5) + j
      const own = hash(mod(which, many) + l * 31.7 + n * 97.1)
      const other = fract(own * 57.3)
      const middle = ((which + 0.5 + 0.5 * (own - 0.5) - place) * 2 * PI) / many
      const long = [0.67, 0.63, 0.55][l]! * (0.8 + 0.34 * other)
      const u = (-r * sin(middle)) / long
      const v = (r * cos(middle) - 0.35) / long
      const paint = sheet.sample(onPetal(floor(fract(own * 77.7) * 7.99), clamp(u, -0.23, 0.23), clamp(v, -0.05, 1.05)), 0)
      const edge = paint.x * 0.3 - 0.1 + max(abs(u) - 0.23, 0) + max(v - 1.05, 0)
      const cover = smoothstep(0.014, -0.014, edge)
      const near = clamp(1 - edge / 0.08, 0, 1)
      const open = mix(0.2 + 0.16 * l, 1, smoothstep(0, 0.6 - 0.12 * l, v)) * (0.8 + 0.4 * other)
      const c = cos(angle + middle)
      const s = sin(angle + middle)
      const along = (paint.z - 0.5) * 2.8 + 0.02 + 0.2 * l - 0.6 * v + 0.6 * (fract(own * 13.7) - 0.5)
      const across = (paint.w - 0.5) * 2.8 + 0.7 * (fract(own * 91.7) - 0.5)
      tone = mix(tone * (1 - 0.55 * near * near), (0.3 + 1.12 * paint.y) * open, cover)
      slope = vec2(mix(slope, vec2(c * along - s * across, s * along + c * across), cover))
      there = max(there, cover)
    }
  }
  const disc = seeds.sample(vec2(at / 0.41 / 2.2 + 0.5), 0)
  const inside = smoothstep(0.03, -0.03, r < 0.45 ? disc.x : 1)
  const from = r / 0.41
  const ink = mix(mix(0.34, 0.75, smoothstep(0.42, 0.24, from)), 1, smoothstep(0.52, 0.72, from))
  return vec4(max(there, inside), mix(tone, disc.y * ink * 1.2, inside) / 1.5, vec2(mix(slope, disc.zw, inside) / 2.8 + 0.5))
})

// ── The field, drawn once ───────────────────────────────────────────────────
/** How far below the horizon the heads of row k are, and how wide they are. The rows go back to the horizon. */
const dropOf = (k: number) => 262 / (1 + 0.3 * k)
const WIDE = 0.31
/** The first rows are flowers of their own, that turn. Behind them all is painted. */
const ROWS_LIVE = 5
/** So many live heads are in row k (0 is the nearest), and the first of them has this number. */
const IN_ROW = [25, 32, 38, 45, 52]
const FIRST = [167, 135, 97, 52, 0]
/**
 * The place of a head in its row: how far it is from the right edge and how high up, how far its petals reach. No two are
 * alike: `own` is its luck. `gone`: here is a gap. `away`: it looks the other way, to the last light.
 */
const seatIn = (row: number, left: number) => {
  const own = hash((FIRST[int(row)]! + left) * 2.31 + 0.7)
  const other = fract(own * 71.7)
  const third = fract(own * 233.3)
  const low = dropOf(row)
  // They stand farther apart in a wide window, so that they reach right across it.
  const apart = max(low * WIDE * 1.12, (size.x / scale() + 60) / IN_ROW[int(row)]!)
  const across = (left + 0.2 + 0.5 * mod(row, 2) + 0.95 * (own - 0.5)) * apart - 30
  // Where the ground is good they stand high and thick. Elsewhere some are missing.
  const soil = grain.sample(vec2(across / 1900 + row * 0.27, 0.31 + row * 0.19), 0).x
  const tall = 0.8 * (other - 0.5) + 1.5 * (soil - 0.5) + (third > 0.9 ? 0.5 : 0)
  return {
    row,
    across,
    up: HORIZON - low + low * WIDE * tall,
    reach: low * WIDE * (0.37 + 0.27 * fract(own * 13.1) * (0.55 + third)),
    own,
    soil,
    gone: fract(own * 517.1) < 0.05 + 0.4 * smoothstep(0.42, 0.32, soil),
    away: fract(own * 391.7) < 0.24 ? 1 : 0,
  }
}
/** How high up the painted part reaches, in units, so that there is room for its last rows above the horizon. */
const CROP = 312

// What grows in the field: x how much light its petals take, y the same for its leaves, z how far off it is
// (0 at the horizon), w whether there is anything.
const field = buffer({ once: true, size: [1800, 420], float: 16 }, p => {
  const k = scale()
  const across = (size.x * (1 - p.uv.x)) / k
  const up = p.uv.y * CROP
  const texel = max(size.x / k / 1800, 0.7)
  // Far away it is not level.
  const swell = 5 * sin(across / 210 + 0.6) + 3 * sin(across / 87)
  const drop = HORIZON - up + swell * smoothstep(90, 10, HORIZON - up)
  const far = floor((262 / max(drop * 1.24, 3) - 1) / 0.3)
  let yellow = 0
  let green = 0
  let there = 0
  for (let i = 0; i < 14; i++) {
    // From the farthest row that could show here to the nearest.
    const row = floor((262 / max(drop * 0.74, 2) - 1) / 0.3) + 1 - i
    const isNear = row < far - 0.5
    const low = dropOf(max(row, 0))
    const wide = low * WIDE
    const step1 = wide * 1.16
    const spot = across / step1 + hash(row + 0.5) * 9
    // Leaves fill the rows from below their heads down.
    const leafy = grain.sample(vec2(across / (wide * 7) + row * 0.37, up / (wide * 7) + row * 0.61), 0)
    const below = drop - low + wide * (0.7 * (leafy.y - 0.5) + 0.1)
    const crown = row < -0.5 || isNear ? 0 : smoothstep(-texel, texel, below)
    const lit = exp(-max(below, 0) / (wide * 0.55))
    green = mix(green, (0.12 + 1.5 * max(leafy.x - 0.32, 0) * (0.4 + 1.2 * leafy.z)) * (0.25 + 0.75 * lit), crown)
    yellow *= 1 - crown
    there = max(there, crown)
    if (row > ROWS_LIVE - 0.5 && !isNear) {
      for (let j = 0; j < 2; j++) {
        const cell = floor(spot - 0.5) + j
        const own = hash(cell * 1.31 + row * 17.7)
        const other = fract(own * 37.1)
        const size1 = wide * (0.32 + 0.32 * other)
        const at = vec2((spot - cell - 0.5 - 0.5 * (own - 0.5)) * step1, low - drop + wide * 0.8 * (fract(own * 91.3) - 0.5))
        // They look to the light, so you see them a little from their side.
        const q = vec2(at.x / (size1 * (0.72 + 0.2 * other)), at.y / size1 + 0.12 * (at.x / size1))
        const paint = faces.sample(vec2((floor(fract(own * 7.7) * 3.99) + clamp(q.x / 2.24 + 0.5, 0.02, 0.98)) / 4, clamp(q.y / 2.24 + 0.5, 0.02, 0.98)), max(log((texel * 114) / size1) / 0.693 + 0.4, 0))
        const cover = paint.x * step(abs(q.x), 1.08) * step(abs(q.y), 1.08) * step(0.1, fract(own * 517.1))
        const shine = clamp(0.62 - 0.7 * (paint.w - 0.5) * 2 + 0.5 * (paint.z - 0.5) * 2, 0.1, 1.4)
        // The light stands behind them: it shines through the tips of their petals and leaves their hearts dark. Some get much of it, most little.
        const rim = 0.1 + 1.25 * smoothstep(0.38, 0.95, length(vec2(at / size1))) * (0.8 + 0.35 * q.y)
        const luck = fract(own * 53.1)
        yellow = mix(yellow, paint.y * 1.5 * shine * rim * (0.22 + 1.75 * luck * luck * luck + 0.5 * step(0.5, luck)), cover)
        green *= 1 - cover
        there = max(there, cover)
      }
    }
  }
  // The stems of the first rows, and broad leaves that hang between them.
  for (let i = 0; i < ROWS_LIVE; i++) {
    const row = ROWS_LIVE - 1 - i
    const low = dropOf(row)
    const wide = low * WIDE
    const apart = max(wide * 1.12, (size.x / k + 60) / IN_ROW[int(row)]!)
    // No head stands farther than half a place from its own, so the nearest place is enough.
    const me = seatIn(row, clamp(floor((across + 30) / apart + 0.3 - 0.5 * mod(row, 2)), 0, IN_ROW[int(row)]! - 1))
    const down = me.up - up
    const bent = me.across + 0.1 * me.reach * sin(down / (wide * 0.7) + me.own * 30)
    const from = (across - bent) / (me.reach * 0.075)
    const stem = me.gone ? 0 : smoothstep(1 + texel / (me.reach * 0.075), 1, abs(from)) * smoothstep(0, 2, down)
    green = mix(green, (0.35 + 0.9 * sqrt(max(1 - from * from, 0)) * (0.6 - 0.5 * from)) * (0.3 + exp(-down / (wide * 0.9))), stem)
    yellow *= 1 - stem
    for (let j = 0; j < 3; j++) {
      const spot = across / (wide * 0.8) + row * 3.7 + j * 0.37
      const cell = floor(spot)
      const own = hash(cell * 1.7 + row * 31.3 + j * 7.1)
      const other = fract(own * 53.3)
      const at = vec2(vec2((spot - cell - 0.5) * wide * 0.8, low + wide * (0.5 + 0.5 * j + 0.4 * other) - drop) / (wide * (0.72 + 0.3 * other)))
      const turn = (own < 0.5 ? -1 : 1) * (1.2 + 1.3 * fract(own * 17.9))
      const u = at.x * cos(turn) + at.y * sin(turn)
      const v = at.y * cos(turn) - at.x * sin(turn) + 0.42
      const leaf = sheet.sample(onLeaf(clamp(u, -0.54, 0.54), clamp(v, -0.4, 1.05)), max(log((texel * 330) / wide) / 0.693, 0))
      const cover = smoothstep(0.02, -0.02, leaf.x * 0.3 - 0.1 + max(abs(u) - 0.54, 0) + max(v - 1.05, 0) + max(-0.4 - v, 0))
      const side = clamp(0.5 + 0.9 * (u < 0 ? -1 : 1) * cos(turn + 0.7) * 0.5 + (leaf.w - 0.5), 0.36, 1.1)
      green = mix(green * (1 - 0.4 * smoothstep(0.12, 0, leaf.x * 0.3 - 0.1)), (0.25 + 1.3 * leaf.y) * side * (1.1 - 0.3 * j), cover)
    }
  }
  return vec4(yellow, green, clamp(drop / 262, 0, 1), there)
})

// ── The sky and the hills, drawn once ───────────────────────────────────────
/** Where the windmill stands: how far from the left, past the side panel, and how high its sails turn. */
const MILL = vec2(196, 372)
// The sky's own light, and in w how far it is from being covered by a hill: 0 sky, 1 hill.
const land = buffer({ once: true, float: 16 }, p => {
  const k = scale()
  const q = vec2((size.x - p.point.x) / k, p.point.y / k)
  const from = vec2((p.point - duskAt()) / k)
  // The hills hide the first of it.
  const up = max(from.y - 26, 0)
  const near = exp(-abs(from.x) / 430)
  const wide = 0.2 + 0.8 * near
  // From the hills up: a narrow band of gold, a breath of pale green where the day ends, then a cool blue-black.
  let color = vec3(
    vec3(0.0013, 0.0024, 0.0054) + vec3(0.0013, 0.0043, 0.0082) * exp(-up / 230) + vec3(0.0025, 0.0125, 0.0152) * exp(-up / 64) * (0.45 + 0.55 * wide) + vec3(1, 0.65, 0.075) * exp(-up / (5 + 8 * wide)) * wide,
  )
  // Thin clouds, lit from below by what glows behind the hills.
  // They drift apart and lean, so that no two streaks run alike.
  const bent = grain.sample(vec2(q.x / 1300 + 0.61, up / 700 + 0.37), 0).x - 0.5
  const at = vec2(q.x / 1900 + 0.5 * bent, up / 330 + 0.5 * bent + 0.05 * sin(q.x / 410))
  const cloud = (y: number) => {
    const c = grain.sample(vec2(at.x + 0.13, at.y * 1.15 + y), 0)
    const d = grain.sample(vec2(at.x * 2.3 + 0.5, at.y * 3.4 + y * 2.9 + 0.2), 0)
    return smoothstep(0.52, 0.8, c.x * 0.66 + d.x * 0.3 + 0.14 * d.y)
  }
  const thick = cloud(0) * smoothstep(4, 34, up) * smoothstep(300, 90, up) * smoothstep(0.36, 0.56, grain.sample(vec2(q.x / 2100 + 0.4, 0.83), 0).x)
  const under = clamp(thick - cloud(-0.022), 0, 1)
  color = vec3(color * (1 - 0.62 * thick) + vec3(0.62, 0.4, 0.05) * under * exp(-up / 60) * wide + vec3(0.0035, 0.0062, 0.0082) * thick * exp(-up / 160))
  // Stars, more of them higher up.
  for (let l = 0; l < 3; l++) {
    const cell = 46 + 34 * l
    const grid = vec2(floor(q / cell))
    const own = hash(grid.x * 1.7 + grid.y * 83.1 + l * 7.9)
    const spot = vec2(q - (grid + 0.5 + 0.7 * (vec2(fract(own * 71.3), fract(own * 193.7)) - 0.5)) * cell)
    const bright = fract(own * 37.7)
    const size1 = 0.42 + 0.5 * bright * bright
    const star = exp(-dot(spot, spot) / (size1 * size1 * 1.3)) * bright * bright * step(0.45, fract(own * 11.3))
    color = vec3(color + mix(vec3(0.6, 0.72, 1), vec3(1, 0.86, 0.6), fract(own * 5.1)) * star * 0.62 * smoothstep(60, 330, up) * (1 - 0.8 * thick))
  }
  // Three rows of hills with trees on them, each darker than the one behind it.
  let hill = 0
  for (let i = 0; i < 3; i++) {
    const foot = [30, 17, 5][i]! + [36, 30, 14][i]! * (grain.sample(vec2(q.x / [2300, 1700, 1300][i]! + i * 0.31 + 0.05, 0.2 + i * 0.17), 0).x - 0.5) * 2
    // The windmill stands on a rise.
    const mill = (p.point.x - fromLeft(MILL.x)) / k
    const rise = i === 1 ? 17 * exp((-mill * mill) / 5200) : 0
    const rough = grain.sample(vec2(q.x / (240 - 60 * i) + i * 0.4, 0.7), 0)
    const trees = [2, 6, 13][i]! * smoothstep(0.42, 0.6, grain.sample(vec2(q.x / 700 + i * 0.23, 0.45), 0).x) * (0.4 + 1.2 * rough.y) + [1, 2, 3][i]! * rough.y
    const over = foot + rise + trees * (1 - 0.9 * exp((-mill * mill) / 1500)) - (q.y - HORIZON)
    const there = smoothstep(-0.7, 0.9, over)
    const edge = exp(-max(over, 0) / 3.5)
    const haze = [0.42, 0.2, 0.06][i]!
    const skin = vec3(vec3(0.0022, 0.0045, 0.0064) + vec3(0.0075, 0.0165, 0.0195) * haze + (vec3(0.13, 0.085, 0.012) * haze * near + vec3(0.085, 0.055, 0.006) * edge) * wide)
    color = vec3(mix(color, skin, there))
    hill = max(hill, there)
  }
  // The windmill: a round tower with a cap, and a lit window.
  const at2 = vec2((p.point.x - fromLeft(MILL.x)) / k, p.point.y / k - MILL.y)
  const half = 4.6 - 0.085 * at2.y
  const tower = max(abs(at2.x) - half, max(at2.y - 2, -52 - at2.y))
  const cap = length(vec2(at2.x / 1.1, max(at2.y - 1, 0) * 1.1)) - 5.2 + max(-at2.y, 0) * 4
  const mill2 = smoothstep(0.6, -0.5, min(tower, cap))
  const round = clamp(at2.x / half, -1, 1)
  const wall = vec3(vec3(0.0042, 0.0062, 0.0082) + vec3(0.13, 0.083, 0.01) * pow(max(round, 0), 3) * step(at2.y, 2) * wide)
  color = vec3(mix(color, wall, mill2))
  color = vec3(color + vec3(0.9, 0.5, 0.09) * smoothstep(0.5, -0.3, max(abs(at2.x + 1.2) - 0.8, abs(at2.y + 17) - 1.5)))
  return vec4(color, hill)
})

// ── The first rows of the field ─────────────────────────────────────────────
// Flowers of their own, from far to near, each a picture that leans in space, with its disc raised out of it.
// Some hang their heads, and some look away to the last light: those turn round when your light comes near.
const CROWD = 192
/** Head i: they are counted from the farthest of these rows to the nearest. */
const seatOf = (i: number) => {
  let row = ROWS_LIVE - 1
  let left = i
  for (let l = 0; l < ROWS_LIVE - 1; l++) {
    if (left > IN_ROW[ROWS_LIVE - 1 - l]! - 0.5 && abs(row - (ROWS_LIVE - 1 - l)) < 0.5) {
      left -= IN_ROW[ROWS_LIVE - 1 - l]!
      row -= 1
    }
  }
  return seatIn(row, left)
}
// Which way each of them leans, and how fast that changes. Over it: how far it is turned away, 0 to 1.
const crowd: Buffer = buffer({ size: [CROWD, 2], float: 32, filter: 'nearest' }, p => {
  const me = seatOf(p.cell.x)
  const pose = crowd.at(p.cell)
  const now = tick()
  const lamp = mind.at(vec2(BLOOMS, 0))
  const home = vec2(size.x - me.across * scale(), me.up * scale())
  const gap = vec2((lamp.xy - home) / (230 * scale()))
  const called = smoothstep(0, 0.6, lamp.z)
  if (p.cell.y > 0.5) {
    const goal = me.away * (1 - called * smoothstep(2.1, 1.3, length(gap)))
    return first ? vec4(goal, 0, 0, 0) : kept(vec4(clamp(mix(pose.x, goal, 1 - exp(-now * (0.8 + 0.9 * me.own))), 0, 1), 0, 0, 0))
  }
  const wind = mind.at(vec2(BLOOMS, 1)).x
  const idle = vec2((restAt() - home) / (700 * scale()))
  const wave = sin(me.across / 130 + me.row * 0.9 + time * (0.9 + 0.5 * abs(wind))) * (0.07 + 0.3 * abs(wind))
  // Each has its own mind, most of them hang their heads a little, and a few look far to a side.
  const odd = fract(me.own * 29.3)
  const mood = vec2(1.1 * (me.own - 0.5) + (odd > 0.86 ? 0.8 : odd < 0.1 ? -0.8 : 0), 0.95 * (fract(me.own * 157.3) - 0.62))
  let aim = vec2(vec2(idle.x / sqrt(1 + idle.x * idle.x * 2.4) - 0.1, -0.1 + 0.04 * sin(time * 0.43 + me.own * 40)) + mood)
  aim = vec2(mix(aim, vec2(vec2(gap * 1.1) / sqrt(1.4 + dot(gap, gap)) + mood * 0.35), called) + vec2(wave + 0.5 * wind, -0.1 * abs(wind)))
  const speed = vec2(pose.zw + ((aim - pose.xy) * (4 + 7 * me.own) - pose.zw * (2.7 + me.own)) * now)
  return first ? vec4(aim, 0, 0) : kept(vec4(clamp(pose.xy + speed * now, -1.9, 1.9), clamp(speed, -6, 6)))
})

const rows = shapes(
  { count: 4, instances: CROWD * 2, cover: 0.67, draw: 'strip' },
  (vertex, i) => {
    const n = floor(i / 2)
    const isDisc = i - n * 2 > 0.5
    const me = seatOf(n)
    const k = scale()
    const c = vec2(vertex % 2 < 0.5 ? -1 : 1, vertex > 1.5 ? 1 : -1)
    const lean = crowd.at(vec2(n, 0))
    const turn0 = after(facing(looks(vec2(lean.xy))), aboutY(PI * smoothstep(0, 1, crowd.at(vec2(n, 1)).x)))
    const turn = vec4(turn0 * (turn0.w < 0 ? -1 : 1))
    // Behind the petals sits the green cup that holds them, in front of them the disc.
    const isBack = turn.x * turn.x + turn.y * turn.y > 0.5
    const rim = isDisc ? 0.5 : 1.1
    const at = turned(turn, vec3(vec2(c * rim), isDisc ? (isBack ? -0.13 : 0.15) : -0.05))
    const wind = mind.at(vec2(BLOOMS, 1)).x
    const point = vec2(vec2(size.x - me.across * k, me.up * k) + (at.xy * me.reach + vec2(lean.x * 5 + wind * 7, 0)) * k)
    const behind = words(point)
    // Some stand in the last light, most in the shade, and that goes by patches, as under broken clouds.
    const luck = fract(me.own * 53.1)
    const from = abs(point.x - duskAt().x) / k
    const light = (0.42 + 0.7 * luck + 0.8 * smoothstep(0.7, 1, luck)) * (0.62 + 0.95 * smoothstep(0.36, 0.62, me.soil)) * (0.66 + 0.5 * exp(-from / 520)) * (me.away > 0.5 ? 1.2 : 1)
    const low = HORIZON - me.up + me.reach * (0.4 - 0.9 * c.y)
    return {
      at: (point / size) * 2 - 1,
      a: vec4((floor(fract(me.own * 7.7) * 3.99) + 0.5 + (c.x * rim) / 2.24) / 4, 0.5 + (c.y * rim) / 2.24, turn.xy),
      b: vec4(turn.z, behind, light, (isDisc ? 1 : 0) + 0.005 + 0.98 * clamp(mistAt(point, low) * (0.4 + 0.11 * me.row) * (1 - 0.6 * c.y), 0, 1)),
      hide: me.gone || point.x < -90 || point.x > size.x + 90,
    }
  },
  s => {
    const fine = max(max(fwidth(s.a.x) * 1024, fwidth(s.a.y) * 256), 0.0001)
    // A little out of focus: the big ones in front are what the lens looks at.
    const own = faces.sample(vec2(s.a.xy), max(log(fine) / 0.693, 0) + 0.5)
    const spot = vec2((fract(s.a.x * 4) - 0.5) * 2.24, (s.a.y - 0.5) * 2.24)
    const from = length(spot)
    const isDisc = s.b.w > 1
    const q = vec4(s.a.zw, s.b.x, sqrt(max(1 - dot(s.a.zw, s.a.zw) - s.b.x * s.b.x, 0)))
    const isBack = q.x * q.x + q.y * q.y > 0.5
    const slope = vec2((own.zw - 0.5) * 2.8)
    const n = vec3(turned(q, vec3(normalize(vec3(-slope.x, -slope.y, 1)))) * (isBack ? -1 : 1))
    const seen = vec3(n.xy, max(n.z, 0.05))
    const front = clamp(dot(seen, KEY) * 0.8 + 0.2, 0, 1)
    const sun = lantern(seen, s.point)
    const spark = flicker(seen, vec2(s.point / size))
    // The gold behind them shines through the tips of their petals, most on the side where it stands.
    const toward = vec2(normalize(vec2((duskAt().x - s.point.x) * (isBack ? -1 : 1), 300)))
    const thin = smoothstep(0.3, 0.88, from) * (0.72 + 0.46 * dot(spot, toward))
    const got = s.b.z + sun.x * 1.2 + sun.y * 0.8 + spark * 0.7
    const hold = held(got, max(s.b.y, 0.3), 0.077)
    const l = own.y * 1.5 * ((0.2 * front * front + 1.1 * thin) * s.b.z + sun.x * 1.4 + sun.y * 0.9 + spark) * hold
    const petal = vec3(vec3(1, 0.65, 0.045) * ((l * l) / (l + 0.045)) + SHADE * (1 - 0.8 * smoothstep(0, 0.16, l)))
    // The heart is dark, with a trace of its florets. From behind you see the cup with its green points.
    const grains = own.y * (0.4 + 1.4 * own.y)
    const heart = vec3(SHADE * (0.4 + 0.65 * front) + vec3(0.12, 0.08, 0.032) * grains * (0.25 * s.b.z * (0.35 + front) + sun.x + spark) * (0.2 + 2.6 * from) * hold)
    const cup = vec3(SHADE * 0.7 + vec3(0.02, 0.05, 0.028) * (0.1 + 0.3 * front * front * s.b.z + sun.x + spark) * (1.2 - 0.9 * from))
    // The points of the cup lie in the gaps between the petals, which are the dark places of their picture.
    const limit = isBack ? 0.52 - 0.24 * own.y : 0.425
    const cover = own.x * (isDisc ? smoothstep(limit + 0.03, limit - 0.02, from) : 1) * shown()
    const inside = isBack ? smoothstep(limit + 0.03, limit - 0.02, from) : smoothstep(0.45, 0.37, from)
    const color = vec3(mix(petal, isBack ? cup : heart, inside))
    const mist = clamp((fract(s.b.w) - 0.005) / 0.98, 0, 1)
    return vec4(vec3(sqrt(vec3(mix(color, mistColor(exp(-abs(s.point.x - duskAt().x) / (165 * scale()))), mist))) * cover), cover)
  },
)

// ── What is far away ────────────────────────────────────────────────────────
const SAILS = 28
/** How large the moon is, from its middle to its rim. */
const MOON = 15
/** The balloon needs this long to cross the window, and comes again after that. */
const LAP = 185
const far = shapes(
  { count: 4, instances: 4, cover: 0.05, draw: 'strip' },
  (vertex, i) => {
    const c = vec2(vertex % 2 < 0.5 ? -1 : 1, vertex > 1.5 ? 1 : -1)
    const k = scale()
    // Now and then a balloon drifts by. Its burner fires every ten seconds or so, and it glows from inside.
    const trip = (time + LAP - 16) / LAP
    const lap = floor(trip)
    const part = (trip - lap) / 0.72
    const drift = vec2(fromLeft(-30) + part * (size.x - 262 + 80 * k), (0.68 + 0.08 * hash(lap + 0.3)) * size.y + (26 * sin(part * 5 + lap) + 3 * sin(time * 0.4)) * k)
    const burn = floor(time / 9.5)
    const since = time - burn * 9.5 - 5 * hash(burn + 0.7)
    const fire = smoothstep(0, 0.9, since) * smoothstep(3.4, 1.4, since)
    // And every minute or so a star falls.
    const night = floor((time + 26) / 58)
    const falls = time + 26 - night * 58 - 8 - 30 * hash(night + 0.2)
    const way = vec2(vec2(-0.86, -0.5) * (hash(night + 0.9) < 0.3 ? vec2(-1, 1) : vec2(1)))
    const where = hash(night + 0.4)
    const from = vec2(size.x * (where < 0.5 ? 0.3 + 0.26 * where : 1.12 * where - 0.13), size.y * (0.86 + 0.12 * hash(night + 0.6)))
    const run = clamp(falls / 1.15, 0, 1)
    const tip = vec2(from + way * 330 * k * (1 - (1 - run) * (1 - run)))
    const tail = 120 * k * run
    const streak = vec2(tip - way * tail * (0.5 - 0.5 * c.x) + vec2(-way.y, way.x) * c.y * 2.6 * k)
    const isMill = i < 0.5
    const isStar = i > 1.5 && i < 2.5
    const isMoon = i > 2.5
    const place = vec2(isMill ? vec2(fromLeft(MILL.x), (MILL.y + 1) * k) : isMoon ? vec2(fromLeft(124 * roomBy(-1)), size.y - 158 * k) : drift)
    const point = vec2(isStar ? streak : place + c * (isMill ? vec2(SAILS + 1) : isMoon ? vec2(MOON * 5) : vec2(18, 27) * 1.4) * k)
    return {
      at: (point / size) * 2 - 1,
      a: vec4(c, i, words(point)),
      b: vec4(isMill ? mind.at(vec2(BLOOMS + 1, 0)).z : fire, smoothstep(0, 0.25, falls) * smoothstep(1.7, 0.8, falls), smoothstep(0, 0.035, part), 0),
      hide: (i > 0.5 && i < 1.5 && part > 1) || (isStar && (falls < 0 || falls > 1.7)),
    }
  },
  s => {
    const here = shown()
    const behind = s.a.w
    if (s.a.z > 2.5) {
      // A thin young moon. Its bright side looks to where the sun went down, and the earth lights the rest of it faintly.
      const q = vec2(s.a.xy * 5)
      const r = length(q)
      const across = q.x * 0.83 - q.y * 0.56
      const up = q.x * 0.56 + q.y * 0.83
      const disc = smoothstep(1.04, 0.95, r)
      const sea = grain.sample(vec2(q * 0.055 + 0.31), 0).x
      const lit = smoothstep(-0.05, 0.1, across - 0.7 * sqrt(max(1 - up * up, 0))) * disc
      const face = vec3(vec3(0.0085, 0.0122, 0.0172) * (0.45 + 1.4 * sea) + vec3(1, 0.88, 0.63) * lit * (0.7 + 0.7 * sea))
      const halo = vec3(vec3(0.075, 0.072, 0.058) * exp(-r * r * 0.32) + vec3(0.028, 0.032, 0.034) * exp(-r * 0.75)) * smoothstep(5, 3.4, r)
      return vec4(vec3((sqrt(calm(face, behind)) * disc + halo * (1 - 0.7 * disc) * (1 - 0.6 * behind)) * here), disc * here)
    }
    if (s.a.z > 1.5) {
      // Brightest at its head, thin and fading behind it.
      const along = s.a.x * 0.5 + 0.5
      const much = exp(-s.a.y * s.a.y * mix(14, 5, along)) * along * along * along * s.b.y * here * mix(1, 0.4, behind)
      return vec4(vec3(vec3(1, 0.94, 0.78) * much), 0)
    }
    if (s.a.z > 0.5) {
      const x = s.a.x * 18
      const y = s.a.y * 27
      // A round envelope that narrows to its mouth, and a basket under it.
      const u = y - 9
      const wide = u > -3 ? sqrt(max(196 - u * u, 0)) : max(13.67 - (-3 - u) * 0.62 - 0.012 * (u + 3) * (u + 3), 0)
      const skin = y > -10.5 ? max(abs(x) - wide, u - 14) : 9
      const basket = max(abs(x) - 2.2, abs(y + 18.6) - 1.7)
      const ropes = max(abs(abs(x) - 1.9 - 0.16 * (y + 17)) - 0.22, abs(y + 13.6) - 3.6)
      const seen = max(smoothstep(0.6, -0.5, skin), max(smoothstep(0.5, -0.4, basket), smoothstep(0.4, -0.3, ropes) * 0.7)) * here * s.b.z
      const round = clamp(x / max(wide, 0.5), -1, 1)
      const gore = sin(round / (0.4 + 0.6 * abs(round)) * 9.4)
      const cloth = vec3(mix(vec3(1, 0.58, 0.02), vec3(1, 0.84, 0.42), smoothstep(-0.25, 0.25, gore)))
      const band = smoothstep(1.4, 0.8, abs(u + 2 - 0.02 * x * x))
      // The moon shines on it from the left, and the last light of the day still reaches it from below.
      const low = clamp(0.42 - u / 24, 0, 1) * (0.6 + 0.4 * round)
      const moonlit = (0.35 + 0.65 * clamp(0.5 - 0.7 * round + u / 40, 0, 1)) * (gore > 0 ? 1 : 0.62)
      const inside = s.b.x * (0.12 + 1.05 * exp(-(x * x) / 90 - ((u + 9) * (u + 9)) / 190))
      const lit = vec3((cloth * (0.075 * low + inside) + vec3(0.013, 0.0185, 0.0225) * moonlit) * (1 - 0.35 * band) * (0.8 + 0.2 * sqrt(max(1 - round * round, 0))))
      const fire = vec3(vec3(1, 0.72, 0.3) * s.b.x * exp(-(x * x) / 1.6 - ((y + 12.6) * (y + 12.6)) / 5))
      const color = vec3(skin < 0 ? lit : vec3(0.006, 0.0085, 0.0105) + vec3(0.5, 0.3, 0.07) * s.b.x * 0.3)
      return vec4(vec3(sqrt(calm(vec3(color + fire), behind)) * seen), seen)
    }
    // The sails of the windmill: four frames with cloth on one side.
    const c = cos(s.b.x)
    const n = sin(s.b.x)
    let q = vec2(vec2(s.a.x * c - s.a.y * n, s.a.x * n + s.a.y * c) * (SAILS + 1))
    q = abs(q.x) > abs(q.y) ? vec2(q.y * -sign(q.x), abs(q.x)) : vec2(q.x * sign(q.y), abs(q.y))
    const arm = max(abs(q.x) - 0.5, q.y - SAILS + 0.5)
    const cloth = max(max(-0.2 - q.x, q.x - 4.6), max(6 - q.y, q.y - SAILS + 1))
    const holes = 0.35 * step(0.72, fract(q.y / 2.1)) + 0.3 * step(0.7, fract(q.x / 1.5))
    const seen = max(smoothstep(0.5, -0.4, arm), smoothstep(0.4, -0.4, cloth) * (0.72 - holes)) * here
    return vec4(vec3(vec3(0.075, 0.07, 0.085) * seen), seen)
  },
)

// ── Small lights ────────────────────────────────────────────────────────────
const DUST = 34
const lights = shapes(
  { count: 4, instances: FLIES + POLLEN + DUST, cover: 0.1, draw: 'strip' },
  (vertex, i) => {
    const c = vec2(vertex % 2 < 0.5 ? -1 : 1, vertex > 1.5 ? 1 : -1)
    const k = scale()
    const own = hash(i * 9.1 + 0.3)
    const other = fract(own * 43.7)
    const lamp = mind.at(vec2(BLOOMS, 0))
    const isFly = i < FLIES - 0.5
    const isDust = i > FLIES + POLLEN - 0.5
    const n = i - FLIES
    const grain2 = bits.at(vec2(clamp(n, 0, POLLEN - 1), 1))
    // Dust hangs in the air everywhere, but you see it only in your light.
    const mote = vec2(lamp.xy + (vec2(mod(own * 300 + time * (3 + 5 * other), 300), mod(other * 300 + time * (2 + 4 * own), 300)) - 150 + vec2(9 * sin(time * 0.6 + i), 7 * cos(time * 0.5 + i * 2))) * k)
    const gap = vec2((mote - lamp.xy) / k)
    const at = vec2(isFly ? flies.at(vec2(i, 0)).xy : isDust ? mote : bits.at(vec2(clamp(n, 0, POLLEN - 1), 0)).xy)
    const glow = isFly ? glowOf(i, at) : isDust ? 0.5 * lamp.z * exp(-dot(gap, gap) / 5200) * (0.5 + 0.5 * sin(time * (0.8 + own) + i)) : smoothstep(0, 0.25, grain2.w - grain2.z) * smoothstep(0, 1.3, grain2.z) * (0.45 + 0.55 * other)
    const large = isFly ? 13 + 6 * own : isDust ? 1.7 + 1.6 * other : 3 + 2.8 * own
    return { at: ((at + c * large * k) / size) * 2 - 1, a: vec4(c, glow, isFly ? 1 : 0), b: vec4(words(at), 0, 0, 0), hide: glow < 0.012 }
  },
  s => {
    // A firefly is a small bright spot in a soft halo; pollen only a soft spot.
    const r = dot(s.a.xy, s.a.xy)
    const edge = max(1 - r, 0)
    const halo = edge * edge * edge
    const core = exp(-r * mix(7, 105, s.a.w)) * step(r, 1)
    // Behind words they are faint sparks.
    const much = s.a.z * mix(1, mix(0.24, 0.1, s.a.w), s.b.x) * shown()
    const color = vec3(vec3(0.3, 0.17, 0.012) * halo * halo * s.a.w + vec3(1, mix(0.62, 0.8, s.a.w), mix(0.06, 0.3, s.a.w)) * core * mix(edge, 1, s.a.w))
    return vec4(vec3(sqrt(color * much)), 0)
  },
)

// ── Putting it together ─────────────────────────────────────────────────────
const back = picture(p => {
  const here = shown()
  const k = scale()
  const behind = words(p.point)
  const wall = land.sample(p.uv)
  const crop = field.sample(vec2(p.uv.x, p.point.y / k / CROP))
  const lamp = mind.at(vec2(BLOOMS, 0))
  const gap = vec2((p.point - lamp.xy) / k)
  const reach = dot(gap, gap)
  const wind = mind.at(vec2(BLOOMS, 1)).x
  const below = HORIZON - p.point.y / k
  // The wind runs over the field in waves, which you see as the heads nod.
  const lane = 60 / max(below, 6)
  const wave = grain.sample(vec2(((p.point.x - size.x) / k / 900) * lane + time * 0.017, lane * 0.23 + time * 0.006)).x
  const nod = 0.45 + (1.1 + 1.6 * abs(wind)) * max(wave - 0.3, 0)
  const near = exp(-abs(p.point.x - duskAt().x) / k / 520)
  const dusk = (0.3 + 1.15 * exp(-max(below, 0) / 40)) * (0.42 + 0.58 * near) * nod
  const lit = lamp.z / (1 + reach / 7000 + (reach * reach) / 1.6e9)
  const spark = shine.sample(p.uv).x
  const l = crop.x * (dusk + 0.75 * lit + 0.6 * spark)
  const plants = vec3(goldFar(l, behind) + vec3(0.0105, 0.034, 0.032) * crop.y * crop.y * (0.5 + dusk * 0.6) + vec3(0.1, 0.15, 0.045) * crop.y * (lit + 0.6 * spark) * (1 - 0.7 * behind))
  // While this scene comes or goes its sky and its land stay, a little dimmer: they stand still anyway.
  let color = vec3(vec3(wall.rgb) * mix(0.86, 1, here))
  color = vec3(mix(color, vec3(plants * mix(0.85 - 0.6 * smoothstep(80, 150, below), 1, here)), crop.w))
  // A thin mist lies between the rows, and thickest over the last of them.
  const mist = below > 0 ? mistAt(p.point, below) : 0
  color = vec3(mix(color, mistColor(near * near * near), (mist + 0.5 * exp(-abs(below - 4) / 11)) * mix(0.7, 1, here)))
  // The air around your light glows a little.
  const air = exp(-reach / 7600)
  const air3 = air * air * air
  const halo = air3 * air3 * air3 * air3
  const halo2 = halo * halo
  color = vec3(color + ((vec3(0.75, 0.54, 0.18) * halo2 * halo2 * halo2 * halo2 + vec3(0.062, 0.043, 0.008) * halo) * (1 - 0.8 * behind) + vec3(0.0046, 0.0074, 0.0074) * air * (1 - 0.5 * behind)) * lamp.z * here)
  color = calm(color, behind)
  // Light is worked out in linear numbers. The square root turns it into what a screen shows.
  const dots = (fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160
  return vec4(vec3(sqrt(color) + dots), 1)
})

export default shader({ fps: 30, passes: [grain, seeds, sheet, faces, field, land, mind, crowd, flies, bits, shine, shining, back, far, rows, petalsAway, petals, guests, lights] })
