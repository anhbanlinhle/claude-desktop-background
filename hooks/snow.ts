// A winter night behind a cold window: northern lights over a frozen pond, a cabin with its lamps lit, and a
// fir that bends under its snow. Press on the snow and drag, and a ball grows as it rolls. Set three on top of
// each other, and the snowman comes alive. The frost on the glass melts under your hand, and you can write in it.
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
  time,
  values,
  vec2,
  vec3,
  vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// `awake` drops to 0 when another theme is picked. The app then holds the scene still for a good second, so all but the
// plain night melts away first: a still night doesn't look stuck. `rises` is 1 in a scene that takes over from another.
const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the plain night, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3): this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
/** Smooth noise along a line, 0 to 1. */
const wave = (x: number) => mix(hash(floor(x)), hash(floor(x) + 1), smoothstep(0, 1, fract(x)))
/** Smooth noise, 0 to 1, that comes round again after `across` and `up`. */
const tiled = (x: number, y: number, across: number, up: number) => {
  const ix = floor(x)
  const iy = floor(y)
  const ux = smoothstep(0, 1, x - ix)
  const x0 = mod(ix, across)
  const x1 = mod(ix + 1, across)
  const y0 = mod(iy, up) * 57.31
  const y1 = mod(iy + 1, up) * 57.31
  return mix(mix(hash(x0 + y0), hash(x1 + y0), ux), mix(hash(x0 + y1), hash(x1 + y1), ux), smoothstep(0, 1, y - iy))
}
const noise = (x: number, y: number, wide: number) => tiled(x, y, wide, wide)
const square = (x: number) => x * x
/** The window is measured in points. All here goes by units, which grow a little with it. */
const scale = () => clamp(min(min(size.y / 945, size.x / 960), sqrt(size.x * size.y) / 1100), 0.78, 1.25)
const turned = (way: vec2, by: number) => vec2(way.x * cos(by) - way.y * sin(by), way.x * sin(by) + way.y * cos(by))

// Buffers remember: one broken reading (no number, or one far off the window) would stay for good. So readings are
// checked on their way in and as they are kept. No comparison is true of what is not a number.
const FAR_OFF = 20000
const sound = (a: number, or: number) => (abs(a) < FAR_OFF ? a : or)
const kept = (v: vec4) => vec4(sound(v.x, 0), sound(v.y, 0), sound(v.z, 0), sound(v.w, 0))
/** Whether a pointer is somewhere real. */
const real = (at: vec2, was: vec2) => abs(at.x) < FAR_OFF && abs(at.y) < FAR_OFF && abs(was.x) < FAR_OFF && abs(was.y) < FAR_OFF
/** Seconds since the last frame: never backwards, never a leap. */
const tick = () => (dt > 0 ? min(dt, 0.05) : 0)
/** The prompt box, or nothing where the app names none that makes sense. */
const prompt = () => (composer.x > -0.1 && composer.z > composer.x && composer.z < 1.1 && composer.w > composer.y && composer.w < 1.1 ? composer : vec4(0))

/** By how many points the whole place stands higher: over the prompt box in a narrow window, into the sky of a tall one. */
const lift = () => max(128 * smoothstep(1470, 1230, size.x), 0.34 * size.y - EYE * scale())
/** The point that is `u` from the window's right edge and `v` above its foot, both in units. */
const fromFoot = (u: number, v: number) => vec2(size.x - u * scale(), lift() + v * scale())
/** How far from the left, past the app's side panel. */
const fromLeft = (u: number) => (size.x > 1150 ? 262 : 24) + u * scale()

/**
 * 1 where the app has words: its title bar, the column over the prompt box, the theme button right of
 * that, and a side panel on either side. It fades out over a long way, so that no edge shows.
 */
const words = (at: vec2) => {
  // Nor does a straight line in a bright glow.
  const x = at.x + 26 * sin(at.y * 0.0118 + 1.1)
  const bar = smoothstep(size.y - 100, size.y - 34, at.y)
  const box = prompt()
  const left = box.x * size.x
  const right = box.z * size.x
  const tight = smoothstep(110, 30, size.x - right)
  const column = smoothstep(left - 150 - 40 * tight, left + 50 - 70 * tight, x) * smoothstep(right + 96 + 40 * tight, right - 60 + 70 * tight, x)
  // A side panel pushes the prompt box off center, by half its width.
  const lean = left + right - size.x
  const panel = lean > 0 ? smoothstep(lean + 40, lean - 44, x) * step(80, lean) : smoothstep(size.x + lean - 40, size.x + lean + 44, x) * step(80, -lean)
  const button = smoothstep(115, 55, abs(at.x - right - 42)) * smoothstep(74, 34, at.y)
  const all = max(bar, max(max(column, button), panel) * step(0.01, box.z))
  return all * all
}
/** Hold a color back where `behind` is 1: nothing gets too bright to read on, and what is dark stays. */
const calm = (color: vec3, behind: number) => vec3(color / (1 + (behind * dot(color, vec3(0.2126, 0.7152, 0.0722))) / 0.06))
/** A color as it is stored: held back, and over what lies there already by `solid`. */
const painted = (color: vec3, solid: number, behind: number) => vec4(vec3(sqrt(calm(color, behind)) * solid), solid)
/** The corner of a square that a vertex stands at, and a place in points as a shape wants it. */
const cornerOf = (vertex: number) => vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
const onScreen = (at: vec2) => vec2((at / size) * 2 - 1)
/** A little grain, so the dark has no bands. */
const speckled = (pixel: vec2) => (fract(sin(dot(pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 170

// ── The light ──
/** Where the moon's light comes from: behind you at the left. x to the right, y up, z toward you. */
const MOONWARD = vec3(-0.76, 0.52, 0.39)
const MOON = vec3(0.115, 0.2, 0.35)
/** What the night sky gives to all that lies under it. */
const DUSK = vec3(0.0135, 0.034, 0.078)
/** The light of a lamp or a fire, on what it falls on. */
const AMBER = vec3(1, 0.46, 0.13)

// ── Where things are ──
/** How high your eyes are, in units above the foot: a little above the far shore. */
const EYE = 364
const eyes = () => lift() + EYE * scale()
/** The edge of the near snow, in units above the foot, before the pond. At the left it climbs to the cabin. */
const crest = (x: number) => {
  const right = (size.x - x) / scale()
  const left = (x - fromLeft(0)) / scale()
  return 196 + 32 * exp(-square((right - 40) / 190)) + 88 * exp(-square(square((left - 92) / 172))) + 6 * sin(x * 0.0071 + 0.6) + 3 * sin(x * 0.0163 + 2.1)
}
/** The near snow is a plane. How near it is where you see it `v` above the foot (1 where the snowman stands). */
const NEARBY = 400
const nearness = (v: number) => (NEARBY - v) / 308
/** Where on that plane a place lies, across and away, and how near. */
const onSnow = (at: vec2) => {
  const near = max(nearness((at.y - lift()) / scale()), 0.2)
  return vec3((at.x - size.x * 0.5) / scale() / near, 810 / near, near)
}
/** Where the lamp hangs, and how far its light goes, in units. */
const LAMP = vec2(34, 262)

// ── Drawn once ──
// Four kinds of noise that repeat: broad clouds, fine ones, long streaks, and plain dots.
const grain = buffer({ size: [512, 512], once: true, wrap: 'repeat', float: 16 }, p => {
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
/** Smooth noise that comes round again after `wide`: how high (0 to 1), and its slope across and up. */
const leaned = (x: number, y: number, wide: number) => {
  const ix = floor(x)
  const iy = floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10)
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10)
  const x0 = mod(ix, wide)
  const x1 = mod(ix + 1, wide)
  const y0 = mod(iy, wide) * 57.31
  const y1 = mod(iy + 1, wide) * 57.31
  const a = hash(x0 + y0)
  const b = hash(x1 + y0) - a
  const c = hash(x0 + y1) - a
  const d = hash(x1 + y1) - a - b - c
  return vec3(a + b * ux + c * uy + d * ux * uy, 30 * fx * fx * (fx * (fx - 2) + 1) * (b + d * uy), 30 * fy * fy * (fy * (fy - 2) + 1) * (c + d * ux))
}
/** A row of firs: how high one stands at `x`, which goes from tree to tree. */
const row = (x: number, wide: number, seed: number) => {
  let high = 0
  for (let o = 0; o < 2; o++) {
    const at = x + o * 0.5
    const cell = floor(at)
    const own = hash(mod(cell, wide) * 7.31 + seed + o * 3.3)
    const off = abs(at - cell - 0.32 - 0.36 * hash(mod(cell, wide) * 3.7 + seed + o)) * 2
    high = max(high, (0.3 + 0.7 * own) * (1 - off * (1.6 + 0.8 * own)))
  }
  return high
}
// Mountains, as a map of heights that repeats: worn ridges and gullies. Then the swells of the hills
// before them, and 32 rows of firs, one above the other.
const peaks = buffer({ size: [768, 768], once: true, wrap: 'repeat', float: 16 }, p => {
  const bend = vec2(noise(p.uv.x * 6 + 1.3, p.uv.y * 6 + 2.7, 6) - 0.5, noise(p.uv.x * 6 + 4.1, p.uv.y * 6 + 0.4, 6) - 0.5)
  const at = vec2(p.uv + bend * 0.07)
  let high = 0
  let part = 0.5
  let wide = 5
  let slope = vec2(0)
  let ridge = 1
  for (let o = 0; o < 8; o++) {
    const n = leaned(at.x * wide + o * 1.7, at.y * wide + o * 2.9, wide)
    // Sharp crests: where the noise turns over, the land folds.
    const side = n.x > 0.5 ? -1 : 1
    slope = vec2(slope + n.yz * side * 0.8)
    const fold = 1 - abs(n.x * 2 - 1)
    high += part * mix(fold, n.x, 0.25) * ridge / (1 + 0.5 * dot(slope, slope))
    ridge = clamp(0.35 + fold, 0, 1)
    part *= 0.52
    wide *= 2
  }
  const swells = noise(p.uv.x * 9, p.uv.y * 9, 9) * 0.66 + noise(p.uv.x * 23, p.uv.y * 23, 23) * 0.34
  return vec4(high, swells, row(p.uv.x * 40, 40, floor(p.uv.y * 32) * 5.7), 1)
})

// ── The far land, drawn once ──
/** From where to where its picture reaches, in units above the foot. */
const LAND = vec2(322, 604)
const landUv = (at: vec2) => vec2(at.x / size.x, ((at.y - eyes()) / scale() + EYE - LAND.x) / (LAND.y - LAND.x))
// Of each spot: how much light of the moon and of the sky it takes, how deep it lies in haze, how solid it is.
const land = buffer({ size: [1536, 340], once: true }, p => {
  const k = scale()
  const x = ((p.uv.x - 0.5) * size.x) / k
  const y = mix(LAND.x, LAND.y, p.uv.y) - EYE
  const across = x / 1000
  const up = y / 1000
  // Two high ranges with a gap between them, wherever the window ends.
  const wide = size.x / k
  const range = 0.46 + 0.72 * exp(-square((x + wide * 0.5 - 425) / 230)) + 0.55 * exp(-square((x - wide * 0.5 + 230) / 250)) + 0.14 * sin(x * 0.0047 + 2)
  // From the far shore to the last peak, until something is higher than your look goes.
  let away = 176
  let before = 176
  let gap = 1
  let found = 0
  let hit = 0
  let tree = 0
  // How far above the ground your look is there, and how high a row of firs reaches.
  const lookAt = (d: number, i: number) => {
    const map = peaks.sample(vec2((across * d) / 6100 + 0.31, d / 6100 + 0.12), 0)
    const swells = map.y - 0.4
    const high = -6 + 1500 * smoothstep(700, 6200, d) * map.x * range + 170 * swells * smoothstep(190, 900, d) * smoothstep(5000, 1500, d) + 3 * smoothstep(176, 200, d)
    // Woods cover the hills up to where it gets too cold for them.
    const grove = smoothstep(170, 60, high) * smoothstep(-0.06, 0.05, swells + 0.4 * smoothstep(500, 200, d))
    return vec2(up * d - high, 14 * peaks.sample(vec2((across * d) / 216 + i * 0.137, (i + 0.5) / 32), 0).z * grove * smoothstep(3000, 1500, d) * smoothstep(380, 520, d))
  }
  for (let i = 0; i < 32; i++) {
    const its = lookAt(away, i)
    if (found < 0.5) {
      if (its.x < its.y) {
        found = 1
        tree = its.x > 0 ? 1.02 - its.x / max(its.y, 0.1) : 0
        hit = its.x > 0 ? away : mix(before, away, clamp(gap / max(gap - its.x, 0.001), 0, 1))
      } else {
        before = away
      }
      gap = max(its.x, 0.001)
    }
    away *= 1.132
  }
  // Then in small steps over the last stretch before the ground, for the firs there.
  for (let i = 0; i < 5; i++) {
    const d = before * (1 + 0.0264 * (i + 0.5))
    const its = lookAt(d, i + 32)
    if (tree <= 0 && d < hit && its.x > 0 && its.x < its.y) {
      tree = 1.02 - its.x / max(its.y, 0.1)
      hit = d
    }
  }
  if (found < 0.5) {
    return vec4(0, 0, 1, 0)
  }
  const at = vec2((across * hit) / 6100 + 0.31, hit / 6100 + 0.12)
  const e = 9 / 6100
  const here = peaks.sample(at, 0).x
  const lift = 1500 * smoothstep(700, 6200, hit) * range
  const nx = (peaks.sample(vec2(at + vec2(e, 0)), 0).x - here) * lift
  const nz = (peaks.sample(vec2(at + vec2(0, e)), 0).x - here) * lift
  const n = normalize(vec3(-nx, 9, nz))
  const rough = grain.sample(vec2(x / 260, y / 130), 0)
  const haze = 1 - exp(-hit / 7600)
  const mist = 0.55 * exp(-max(y + 30, 0) / 26) * smoothstep(150, 900, hit)
  // Snow does not hold on steep rock.
  const bare = smoothstep(0.62, 0.42, n.y + (rough.y - 0.5) * 0.5) * smoothstep(1200, 2600, hit)
  // A crest nearer to the moon throws its shadow.
  let shade = 0
  for (let i = 1; i < 4; i++) {
    const far = i * 120
    shade = max(shade, (peaks.sample(vec2(at + (vec2(MOONWARD.x, -0.2) * far) / 6100), 0).x - here) * lift - far * 0.6)
  }
  const lit = clamp(dot(n, MOONWARD) * 1.15 + 0.02, 0, 1) * smoothstep(60, -10, shade)
  const tone = mix(0.92, 0.2, bare)
  if (tree > 0) {
    // A fir: dark, with snow on its left side and its tip.
    const snowy = 0.1 + 0.36 * smoothstep(0.35, 0.75, rough.y + 0.22 * tree)
    return vec4(sqrt(vec3(snowy * 0.5, snowy * 0.7, 0) + vec3(0, 0, square(clamp(haze + mist, 0, 1)))), 1)
  }
  return vec4(sqrt(clamp(tone * lit, 0, 1)), sqrt(tone * (0.45 + 0.4 * n.y)), clamp(haze + mist, 0, 1), 1)
})

// ── The near snow and the pond, drawn once ──
/** How high above the foot the picture of the ground reaches, in units: to the far shore. */
const GROUND = 336
const groundUv = (at: vec2) => vec2(at.x / size.x, at.y / (lift() + scale() * GROUND))
/** Footprints from the cabin's door down to you: how deep, 0 to 1. `x` from the left, `z` away. */
const trodden = (x: number, z: number) => {
  const i = floor((z - 700) / 66 + 0.5)
  const at = 700 + i * 66
  const side = mod(i, 2) * 2 - 1
  const path = mix(196, 316, smoothstep(700, 2000, z)) + 34 * sin(at * 0.0046 + 0.4)
  const gap = vec2((x - path - side * 13) / 11, (z - at - 5 * side) / 21)
  const d = dot(gap, gap)
  return exp(-d * d) * step(0.5, i) * smoothstep(2120, 2060, z)
}
/** How high the near snow lies at a place, in units: drifts, and ripples from the wind. */
const drifts = (x: number, z: number, left: number) => {
  const wide = grain.sample(vec2(x / 2300 + 0.13, z / 1500 + 0.41), 0)
  const fine = grain.sample(vec2(x / 640 + wide.x * 0.16, z / 420 + 0.2), 0)
  const rows = sin((x * 0.8 + z * 0.34 + 90 * (wide.y - 0.5) + 60 * (fine.x - 0.5)) * 0.19)
  return 190 * wide.x + 13 * fine.x + 1.7 * fine.y + 0.8 * rows * smoothstep(0.48, 0.62, wide.y) - 9 * trodden(left, z)
}
/** On the snow, the shadow of a fir that stands outside at the left: 0 to 1. */
const shadowed = (x: number, z: number, at: vec2, long: number, seed: number) => {
  const from = vec2(x - at.x, z - at.y)
  const along = from.x * 0.89 + from.y * 0.456
  const aside = abs(from.y * 0.89 - from.x * 0.456)
  const t = clamp(along / long, 0, 1)
  const half = long * 0.16 * (1 - t) * (0.86 + 0.16 * sin(t * 47 + seed) + 0.1 * sin(t * 83 + seed * 2)) + 2
  const soft = 14 + 74 * t
  return smoothstep(half + soft, half - soft, aside) * smoothstep(-20, 30, along) * smoothstep(long * 1.05, long * 0.7, along)
}
/** A small island in the pond: from the right edge, above the foot, how wide and how deep. */
const ISLE = vec4(228, 247, 84, 11)
/** How dark it is close under what stands on the snow. */
const under = (at: vec2, wide: number, deep: number) => exp(-square(at.x / wide) - square(at.y / deep))
// Of the snow: which way it leans (across, toward you), how much moonlight gets there, how open it lies (0.5 to 1).
// Of the ice: its snow (from 0.5 down), its cracks (from 0.5 up), how little of the far shore it mirrors, and less than 0.5.
const ground = buffer({ size: [2048, 640], once: true }, p => {
  const k = scale()
  const at = vec2(p.uv.x * size.x, p.uv.y * (lift() + GROUND * k))
  const v = (at.y - lift()) / k
  const right = (size.x - at.x) / k
  const place = onSnow(at)
  const x = place.x
  const z = place.y
  const left = (at.x - fromLeft(0)) / k / place.z
  const edge = crest(at.x) - v
  const isle = vec2((ISLE.x - right) / ISLE.z, (v - ISLE.y) / ISLE.w)
  const dome = 1 - dot(isle, isle)
  if (edge < 0) {
    if (dome > 0) {
      const lump = grain.sample(vec2(right / 190, v / 60), 0)
      const lean = normalize(vec3(isle.x * 0.62 + (lump.x - 0.5) * 0.7, 1, -isle.y * 0.8 + (lump.y - 0.5) * 0.6))
      return vec4(lean.x * 0.5 + 0.5, lean.z * 0.5 + 0.5, 1 - 0.6 * smoothstep(0.1, 0.7, isle.x + 0.4 * isle.y), 0.5 + 0.5 * smoothstep(0, 0.4, dome))
    }
    // The pond is another plane, far below the near snow.
    const deep = 6000 / max(EYE - v, 6)
    const across = ((at.x - size.x * 0.5) / k) * (deep / 1000)
    const wide = grain.sample(vec2(across / 60 + 0.2, deep / 90 + 0.6), 0)
    const blown = grain.sample(vec2(across / 21 + wide.x * 0.6, deep / 60), 0)
    const lies = smoothstep(0.5, 0.62, wide.x * 0.55 + blown.x * 0.45) + smoothstep(152, 176, deep + 30 * (wide.y - 0.5))
    const crack = 1 - abs(grain.sample(vec2(across / 34 + wide.y * 0.14, deep / 40 + 0.3), 0).x * 2 - 1)
    const other = 1 - abs(grain.sample(vec2(across / 90 + 0.5, deep / 120 + wide.x * 0.1), 0).y * 2 - 1)
    const mirror = max(smoothstep(302, 330, v + 9 * (peaks.sample(vec2(at.x / 540, 0.4), 0).z - 0.5)), 0.8 * under(vec2(ISLE.x - right, v - ISLE.y + 14), ISLE.z * 0.8, 11))
    return vec4(0.5 - 0.5 * clamp(lies, 0, 1), 0.5 + 0.5 * (smoothstep(0.965, 1, crack) * 0.7 + smoothstep(0.975, 1, other) * 0.5), 1 - mirror, 0.2)
  }
  const e = 7
  const here = drifts(x, z, left)
  const leanX = (drifts(x + e, z, left + e) - here) / e
  const leanZ = (drifts(x, z + e, left) - here) / e
  const spot = vec2(x / 290, z / 230)
  const crumb = grain.sample(spot, 0)
  const near = smoothstep(0.3, 0.9, place.z)
  const cx = (grain.sample(vec2(spot + vec2(0.0085, 0)), 0).y - crumb.y) * near
  const cz = (grain.sample(vec2(spot + vec2(0, 0.0105)), 0).y - crumb.y) * near
  // It rounds off toward its edge.
  const round1 = exp(-edge / 9)
  const n = normalize(vec3(-leanX * 1.3 - cx * 3.2, 1, leanZ * 1.3 - 0.5 * round1 + cz * 2.6))
  const dark = max(max(shadowed(left, z, vec2(-420, 610), 1050, 1), shadowed(left, z, vec2(-330, 900), 820, 4)), shadowed(left, z, vec2(-560, 760), 1300, 7))
  // Close under the tall fir and the cabin little light gets down.
  const close = max(under(vec2(right - 30, v - 214), 120, 24), 0.7 * under(vec2((at.x - fromLeft(96)) / k, v - 280), 92, 9))
  const open = (1 - 0.55 * trodden(left, z)) * (1 - 0.72 * close)
  return vec4(n.x * 0.5 + 0.5, n.z * 0.5 + 0.5, (1 - 0.84 * dark) * (1 - 0.8 * close), 0.5 + 0.5 * open)
})

// ── The northern lights ──
// Curtains of light, each a ribbon that winds back and forth. Where it turns, you look along it and see more of it
// at once: there it is brightest. They are drawn small, as they are soft.
const glow = buffer({ size: [512, 144], float: 16, filter: 'mipmap' })
const FOLDS = 66
/** How a curtain winds, `s` of its way along (0 to 1): two waves, a wide one and a narrow one. */
const winds = (s: number, i: number) => vec2(s * 13 + i * 2.1 + time * 0.0221, s * 31 - i * 1.3 - time * 0.0338)
const curtains = shapes(
  { count: FOLDS * 2, instances: 3, cover: 3.85, draw: 'strip', into: glow, blend: 'add', clear: true },
  (vertex, i) => {
    const s = floor(vertex / 2) / (FOLDS - 1)
    const top = mod(vertex, 2)
    const turns = winds(s, i)
    // Where its foot runs, across and up in shares of the sky, and how far off it is (1 near).
    const x = mix(-0.2, 1.2, s) + 0.075 * sin(turns.x) + 0.032 * sin(turns.y)
    const far = 0.72 + 0.3 * cos(turns.x + 0.5) + 0.1 * cos(turns.y + 0.3)
    const y = (i < 0.5 ? 0.27 + 0.96 * square(s - 0.42) : i < 1.5 ? 0.13 + 0.16 * s : 0.44 - 0.16 * s) + 0.27 * (far - 0.72)
    const tall = (0.57 + 0.46 * wave(s * 14 + i * 7 + time * 0.05)) * far
    const life = 0.45 + 0.55 * wave(s * 5 + i * 11 - time * 0.035)
    // Your hand plucks them like a string.
    const string = mind.at(vec2(clamp(floor(x * 64), 0, 63), 1))
    const at = vec2(x + 0.02 * top * (x - 0.5), y + top * tall + string.x * 0.22 * (1 - 0.4 * top))
    return {
      at: vec2(at * 2 - 1),
      a: vec4(s, top, life * (i < 0.5 ? 1 : 0.62) * (1 + 1.3 * string.z) * shown(), i),
      hide: shown() < 0.01,
    }
  },
  s => {
    const v = s.a.y
    // How much of it you see at once. Right where it turns it thins out, or it would cut like paper.
    const turns = winds(s.a.x, s.a.w)
    const run = abs(1.4 + 0.975 * cos(turns.x) + 0.992 * cos(turns.y))
    const dense = min((2.7 / (run + 0.62)) * smoothstep(0.05, 2.1, run), 1.7)
    // Fine rays stand in it, side by side, and drift along.
    const along = s.a.x * 9 + s.a.w * 3.7
    const rays = grain.sample(vec2(along * 0.19 + time * 0.0021, v * 0.035 + time * 0.004)).z * 0.62 + grain.sample(vec2(along * 0.043 - time * 0.0014, 0.37)).z * 0.5
    const ray = smoothstep(0.3, 0.82, rays)
    const body = smoothstep(0, 0.055, v) * (0.75 * exp(-v * 5.2) + 0.32 * exp(-v * 2.1)) * smoothstep(1, 0.72, v)
    const light = body * (0.16 + 1.15 * ray * ray) * dense * s.a.z
    const tint = vec3(mix(vec3(mix(vec3(0.045, 0.5, 0.45), vec3(0.022, 0.31, 0.58), smoothstep(0, 0.24, v))), vec3(0.19, 0.12, 0.6), smoothstep(0.14, 0.6, v)))
    return vec4(tint * light, 0)
  },
)

// ── Boughs under snow, sculpted once ──
// A sheet of eight cells. Six hold one bough each, from one that points to the side to one that points toward
// you, and two a whole fir. Each is a relief: how far a spot stands out, how thick its snow is, how solid it is.
const SHEET = vec2(4, 2)
/** The nearest of two, with a smooth join `soft` wide. */
const merge = (a: number, b: number, soft: number) => {
  const h = clamp(0.5 + (0.5 * (a - b)) / soft, 0, 1)
  return mix(b, a, h) + soft * h * (1 - h)
}
const swell = (s: number) => (s > 0 ? sqrt(s) : 3 * s)
/** Which way the bough in a cell points: 0 to the side, PI / 2 toward you. */
const POINTS = [0.12, 0.4, 0.72, 1.05, 1.35, 1.52]
/** Where in its cell a bough grows from. */
const rootOf = (way: number) => vec2(mix(0.08, 0.5, smoothstep(0.2, 1.5, way)), mix(0.6, 0.85, smoothstep(0.1, 1.5, way)))
const FINGERS = 9
const mould = buffer({ size: [896, 448], once: true, float: 16 }, p => {
  const spot = vec2(p.uv * SHEET)
  const cell = floor(spot.x) + 4 * floor(spot.y)
  const q = fract(spot)
  const seed = hash(cell * 3.3 + 0.7) * 20
  const rough = grain.sample(vec2(p.uv.x * 1.6, p.uv.y * 0.8), 0)
  const fine = grain.sample(vec2(p.uv.x * 5.1 + 0.3, p.uv.y * 2.55), 0)
  const lump = (rough.x - 0.48) * 1.5 + (rough.y - 0.5) * 0.9 + (fine.y - 0.5) * 0.5
  let snow = -9
  let deep = 0
  let bed = -9
  let tip = 0

  // A bough: an axis that droops, fingers on both sides, and the snow on them as one heap.
  const way = POINTS[min(cell, 5)]!
  const root = rootOf(way)
  const c0 = cos(way)
  const s0 = sin(way)
  for (let j = 0; j < FINGERS * 2 + 2; j++) {
    const n = floor((j + 0.5) / 2)
    const side = mod(j, 2) * 2 - 1
    const isAxis = j > FINGERS * 2 - 0.5
    const own = hash(j * 1.7 + seed)
    const other = hash(j * 2.9 + seed)
    const u = isAxis ? (j - FINGERS * 2) * 0.46 : 0.13 + 0.094 * n + 0.05 * own
    const out = isAxis ? 0 : (0.31 * (1 - u * 0.86) + 0.05) * (0.55 + 0.75 * other)
    const turn = way + side * (0.92 - 0.42 * u + 0.5 * (own - 0.5))
    const x0 = 0.86 * u * c0
    const z0 = 0.86 * u * s0
    const from = vec3(root.x + x0, root.y + 0.15 * u - 0.42 * u * u - 0.36 * z0, z0)
    const u1 = u + 0.46
    const x1 = isAxis ? 0.86 * u1 * c0 : x0 + out * cos(turn)
    const z1 = isAxis ? 0.86 * u1 * s0 : z0 + out * sin(turn)
    const to = vec3(root.x + x1, root.y + (isAxis ? 0.15 * u1 - 0.42 * u1 * u1 : 0.15 * u - 0.42 * u * u - out * (0.3 + 0.42 * own)) - 0.36 * z1, z1)
    const wide = isAxis ? 0.098 - 0.06 * u : (0.047 - 0.014 * u) * (0.72 + 0.62 * other)
    const go = vec2(to.xy - from.xy)
    const long = max(length(go), 0.001)
    const along = dot(q - from.xy, go) / (long * long)
    const t = clamp(along, 0, 1)
    const off = vec2(q - from.xy - go * t)
    // It thins out toward the tips, where needles come through.
    const r = wide * (isAxis ? (1 - 0.32 * t) * (n < FINGERS + 0.5 && side < 0 ? 0.45 + 0.55 * smoothstep(0, 0.6, t) : 1) : 1.12 - 0.5 * t * t)
    const body = 1 - dot(off, off) / (r * r) + lump * (0.4 + 0.5 * t)
    const high = mix(from.z, to.z, t) + r * swell(body) + 0.02 + 0.014 * lump
    if (body > 0) {
      snow = snow < -5 ? high : merge(snow, high, isAxis ? 0.05 : 0.026)
      deep = max(deep, body)
    }
    // Under it is the bare twig: needles that point forward, and grow short toward its tip.
    const t2 = clamp(along, 0, 1.12)
    const low = vec2(q - from.xy - go * t2)
    const reach = wide * (isAxis ? 0.75 : 1.3 - 0.75 * t2 * t2) * (0.8 + 0.8 * (fine.y - 0.3))
    const aside = length(low) / max(reach, 0.002)
    const comb = abs(fract((t2 * long - length(low) * 0.9) * 70 + own * 5) - 0.5) * 2
    const height = mix(from.z, to.z, t2) - 0.024 + wide * 0.55 * (1 - aside * aside) + 0.014 * comb
    if (comb > aside * 1.15 - 0.2 && aside < 1 && height > bed) {
      bed = height
      tip = 0.22 + 0.78 * comb * comb * (0.45 + 0.55 * aside)
    }
  }

  // A whole fir: rows of such boughs around it, larger toward its foot.
  let firSnow = -9
  let firDeep = 0
  let firBed = -9
  let firTip = 0
  const crooked = q.x - 0.5 - 0.012 * sin(q.y * 9 + seed)
  const level = pow(clamp((0.955 - q.y) / 0.85, 0.0001, 1), 1.25) * 17
  for (let i = 0; i < 16; i++) {
    const line = floor(level) + floor((i + 0.5) / 4) - 1
    const h = pow(clamp((line + 0.5) / 17, 0, 1), 0.8)
    const r = (0.006 + 0.235 * h) * (0.78 + 0.4 * hash(line * 3.1 + seed))
    const apart = 0.5 - 0.2 * h
    const slip = hash(line * 1.9 + seed)
    const lies = clamp(crooked / max(r, 0.001), -0.98, 0.98)
    const col = floor(atan(lies, sqrt(1 - lies * lies)) / apart + slip) + mod(i, 4) - 1
    const own = hash(line * 7.7 + col * 3.1 + seed)
    const turn = (col - slip + 0.3 * (own - 0.5)) * apart
    const big = (0.01 + 0.048 * h) * (0.6 + 0.85 * hash(own * 91.7))
    const d = vec2(crooked - r * sin(turn), q.y - (0.955 - 0.82 * h - 0.06 * h * cos(turn) + (0.02 + 0.05 * h) * (hash(own * 37.1) - 0.5)))
    const lean = 0.95 * sin(turn)
    const e = vec2((d.x * cos(lean) - d.y * sin(lean)) / (big * 1.2), (d.x * sin(lean) + d.y * cos(lean)) / (big * 0.52))
    const there = line > -0.5 && line < 16.5 && abs(turn) < 1.75 && own > 0.14
    const heap = 1 - dot(e, e) + lump * 0.75
    if (there && heap > 0) {
      const high = r * cos(turn) + big * 0.9 * swell(heap)
      firSnow = firSnow < -5 ? high : merge(firSnow, high, 0.012)
      firDeep = max(firDeep, heap)
    }
    const comb = abs(fract(d.x * 70 + abs(d.y) * 34 + own * 7) - 0.5) * 2
    const f = vec2(e.x * 1.08, (e.y + 1.1) * 0.5)
    const leaf = 1 - dot(f, f) - 0.8 * comb * smoothstep(0.2, -1.1, e.y)
    const height = r * cos(turn) - 0.03 + big * 0.4 * swell(leaf)
    if (there && leaf > 0 && height > firBed) {
      firBed = height
      firTip = (0.3 + 0.5 * (1 - comb)) * smoothstep(0, 0.4, leaf)
    }
  }
  // Its topmost shoot, with a little snow on it.
  const shoot = 1 - abs(crooked) / (0.0025 + 0.16 * clamp(0.968 - q.y, 0, 0.05) + 0.0012 * lump)
  if (shoot > 0 && q.y > 0.9 && q.y < 0.968) {
    firSnow = max(firSnow, 0.012 * sqrt(shoot))
    firDeep = max(firDeep, shoot)
  }
  const isFir = cell > 5.5
  return vec4(isFir ? firSnow : snow, clamp(isFir ? firDeep : deep, 0, 1), isFir ? firBed : bed, isFir ? firTip : tip)
})
// Of each spot: which way it faces (to the right, up), how thick its snow is (0.36 to 1; a quarter: only needles), and
// how solid it is: from 0.7 up, the more the more open it lies. The upper half holds the same boughs without snow.
const boughs = buffer({ size: [896, 896], once: true, filter: 'mipmap' }, p => {
  const isBare = p.uv.y > 0.5
  const spot = vec2(p.cell - vec2(0, isBare ? 448 : 0))
  const here = mould.at(spot)
  const isSnow = !isBare && here.x > here.z
  // Beside the snow no needles show, but below it.
  const under = (y: number) => step(-5, mould.at(vec2(spot + vec2(0, y))).x) * 0.25
  const there = isSnow ? smoothstep(0, 0.12, here.y) : smoothstep(0, 0.3, here.w) * (isBare || (spot.x > 448 && spot.y > 224) ? 1 : (under(2) + under(4) + under(6) + under(8)) * 0.62)
  if (there < 0.02) {
    return vec4(0.5, 0.5, 0, 0)
  }
  const top = isSnow ? here.x : here.z
  const at = (x: number, y: number) => {
    const other = mould.at(vec2(spot + vec2(x, y)))
    const high = isBare ? other.z : max(other.x, other.z)
    return high > -5 ? high : top - 0.03
  }
  const lean = vec2(at(-1, 0) - at(1, 0), at(0, -1) - at(0, 1))
  const n = vec2(lean / sqrt(dot(lean, lean) + 0.00006))
  // What stands out nearby takes away light, most of all what is above.
  let dark = 0
  for (let i = 0; i < 16; i++) {
    const far = 3 + i * 1.8
    const turn = i * 2.4
    const y = sin(turn)
    dark += clamp((at(cos(turn) * far, y * far) - top) * (16 / far) * (0.75 + 0.5 * y), 0, 1)
  }
  const open = clamp(1.08 - dark / 6, 0.04, 1) * (isSnow ? 1 : 0.25 + 0.75 * here.w)
  return vec4(clamp(n, -0.98, 0.98) * 0.5 + 0.5, (here.x > -5 ? 0.36 + 0.64 * here.y : 0.24) * there, (0.7 + 0.3 * open) * there)
})

// ── The firs ──
// Near ones are built of boughs, so that each can bend and shed its snow. Those on the far shore are drawn whole.
/** The tall one: from the right edge, above the foot, how tall, and how far its lowest boughs reach. */
const FIR = vec4(24, 206, 486, 152)
const TIERS = 13
const EACH = 5
const BOUGHS = TIERS * EACH
const SHORE = 170
/** The others: across (from the left if above 0, else from the right edge), the foot, how tall. */
const LONE = [vec3(2, 270, 205), vec3(212, 234, 150), vec3(247, 222, 96), vec3(-206, 246, 124), vec3(-242, 250, 88), vec3(-268, 246, 60)]
const LONES = 6
/** Each of them: one dark whole fir as its heart, and boughs around it. */
const LIMBS = 1 + 9 * 4
/** The part of each cell that has something in it: left, foot, right, top. */
const FILLED = [vec4(0.01, 0.23, 1, 0.73), vec4(0.01, 0.06, 1, 0.75), vec4(0.12, 0.08, 1, 0.82), vec4(0.27, 0.1, 1, 0.91), vec4(0.22, 0.13, 0.91, 0.97), vec4(0.17, 0.1, 0.86, 0.98), vec4(0.15, 0.01, 0.85, 1), vec4(0.15, 0.01, 0.85, 1)]
/** Which way a tier's boughs point: 0 toward you, below 0 to the left. */
const TURNS = [-1.5, 0.98, -0.98, 0.42, -0.42]
const FEWER = [-1.5, 1.35, -0.62, 0.5]
/** One bough of the tall fir: which way it points, how far up it grows (0 to 1), how long it is. */
const boughAt = (i: number) => {
  const tier = floor((i + 0.5) / EACH)
  const up = (tier + 0.4 * hash(i * 3.7 + 1.3)) / TIERS
  const turn = TURNS[i - tier * EACH]! + 0.5 * (hash(i * 1.9) - 0.5) + 0.22 * sin(tier * 2.4)
  return vec3(turn, up, FIR.w * (pow(1 - up, 0.86) + 0.1) * (0.8 + 0.36 * hash(i * 5.3)))
}
/** Where that bough leaves the trunk, in units from the right edge and above the foot. */
const boughRoot = (up: number) => vec2(FIR.x, FIR.y + 34 + (FIR.z - 50) * pow(up, 0.94))

const NEEDLES = vec3(0.045, 0.1, 0.086)
const HAZE = vec3(0.0105, 0.0285, 0.062)
const firs = shapes(
  { count: 4, instances: SHORE + LONES * LIMBS + 1 + BOUGHS, cover: 0.92, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const own = hash(n * 2.7 + 3)
    const m = n - SHORE
    const which = clamp(floor((m + 0.5) / LIMBS), 0, LONES - 1)
    const limb = m - which * LIMBS
    const t = m - LONES * LIMBS - 1
    const isShore = m < -0.5
    const isTall = m > LONES * LIMBS - 0.5
    // A heart is dark and stands whole behind the boughs.
    const isHeart = !isShore && (isTall ? t < -0.5 : limb < 0.5)
    const lone = LONE[which]!
    const stands = isTall ? vec3(size.x - FIR.x * k, lift() + (FIR.y - 4) * k, FIR.z * k) : vec3(lone.x > 0 ? fromLeft(lone.x) : size.x + lone.x * k, lift() + lone.y * k, lone.z * k)
    // Which way its bough points, how far up, how long.
    const tier = floor((limb - 0.5) / 4)
    const up = (tier + 0.55 * hash(n * 3.1)) / 9
    const small = vec3(FEWER[clamp(limb - 1 - tier * 4, 0, 3)]! + 0.7 * (own - 0.5) + 0.3 * sin(tier * 2.4 + which), up, lone.z * 0.3 * (pow(1 - min(up, 1), 0.86) + 0.1) * (0.74 + 0.5 * hash(n * 5.3)))
    const bough = isTall ? boughAt(t) : small
    const isWhole = isShore || isHeart
    const way = PI / 2 - min(abs(bough.x), PI / 2)
    const cell = isWhole ? 6 + step(0.5, fract(own * 7)) : clamp(floor((way / 1.52) * 5 + 0.5), 0, 5)
    const box = FILLED[cell]!
    // What would lie past the window's edge is left out.
    const flip = isWhole ? (own < 0.5 ? -1 : 1) : bough.x < 0 ? -1 : 1
    const long = (bough.z / 0.86) * k
    const root0 = rootOf(POINTS[min(cell, 5)]!)
    const seen1 = !isTall ? 1 : isWhole ? 0.5 + (FIR.x + 16) / (FIR.z * 0.54) : flip > 0 ? root0.x + ((FIR.x + 16) * k) / long : 1
    const across = mix(box.x, box.z, mod(vertex, 2))
    const corner = vec2(isWhole && flip < 0 ? max(across, 1 - seen1) : min(across, seen1), mix(box.y, box.w, floor(vertex / 2)))
    // It bends under its snow, and springs up bare when that slides off.
    const its = isTall ? mind.at(vec2(max(t, 0), 0)) : vec4(1, 0, 0, 9)
    const load = mix(1, its.x, smoothstep(0, 0.25, its.w))
    const uv = vec2((mod(cell, 4) + corner.x) / 4, (floor(cell / 4) + corner.y + (load < 0.5 && !isWhole ? 2 : 0)) / 4)
    const far = isTall ? 0 : lone.x > 0 ? 0.1 : 0.16
    let spot = vec2(0)
    let middle1 = vec2(stands.x, stands.y + stands.z * 0.5)
    let paint = vec2(0)
    let isGone = !isTall && which > 3.5
    if (isWhole) {
      // Those of the far shore, the farthest first: how far off, in meters, and where.
      const away = 176 + 320 * square(1 - n / SHORE)
      const x = fract(n * 0.618034 + 0.03 * own) * size.x
      const swells = peaks.sample(vec2(((x / size.x - 0.5) * size.x * away) / k / 6100000 + 0.31, away / 6100 + 0.12), 0).y - 0.4
      const ground1 = EYE + (1000 * (170 * swells * smoothstep(190, 900, away) - 6 + 3 * smoothstep(176, 200, away))) / away
      const place = isHeart ? vec3(stands.x, stands.y, stands.z * 0.97) : vec3(x, lift() + (ground1 - 2) * k, ((4.4 + 9 * square(hash(n * 5.9 + 1))) * 1000 * k) / away)
      const haze = isHeart ? far : 0.36 + 0.24 * smoothstep(176, 480, away)
      spot = vec2(place.x + (corner.x - 0.5) * place.z * flip * (isTall ? 0.56 : isHeart ? 0.8 : 1.02), place.y + (corner.y - 0.05) * place.z * 1.1)
      middle1 = vec2(place.x, place.y + place.z * 0.5)
      paint = vec2(flip * (isHeart && which < 3.5 ? mix(0.05, 0.85, smoothstep(0.86, 0.99, corner.y)) : 0.62), 1 + haze)
      isGone = isShore && (n * 0.0052 > size.x / size.y / k - 0.72 || abs(place.x - fromLeft(94)) < 88 * k || swells + 0.4 * smoothstep(500, 200, away) < 0.02)
    } else {
      const sway = 0.012 * sin(time * 0.7 + n * 1.3) + 0.03 * abs(wind()) * sin(time * 2.6 + n) + its.y * abs(sin(bough.x))
      const arm = vec2((corner - root0) * long + vec2(0, corner.y < 0.5 ? its.y * cos(bough.x) * 0.45 * long : 0))
      const root = isTall ? pointsAt(boughRoot(bough.y)) : vec2(stands.x, stands.y + stands.z * (0.07 + 0.9 * pow(min(up, 1), 0.94)))
      spot = vec2(root + turned(vec2(arm.x * flip, arm.y), sway * flip))
      middle1 = isTall ? spot : middle1
      // The boughs at its back get less light.
      paint = vec2(flip * (0.62 + 0.38 * cos(bough.x)), load + far)
    }
    return { at: onScreen(spot), a: vec4(uv, paint), b: vec4(unitsAt(spot), isTall && !isWhole ? lampNow().z : 0, words(middle1)), hide: isGone }
  },
  s => {
    const own = boughs.sample(vec2(s.a.xy), max(log(length(vec2(dx(s.a.xy))) * 896) * 1.44 + 0.4, 0))
    const there = clamp(own.w / 0.7, 0, 1)
    const thick = own.z / max(there, 0.04)
    const lean = vec2((own.xy * 2 - 1) * vec2(sign(s.a.z), 1))
    const n = vec3(lean, sqrt(max(1 - dot(lean, lean), 0.03)))
    // Above 1 is how much haze lies before it.
    const load = min(s.a.w, 1)
    const isSnow = smoothstep(0.28, 0.36, thick) * step(1.1 - 0.85 * load, thick)
    const lies = own.w > 0.7 ? own.w * 3.34 - 2.34 : 0.85
    const warm = lamplight(vec3(LAMP, s.b.z), n, vec2(s.b.xy), 6, 0.25) * lies
    const moonlit = clamp(dot(n, MOONWARD) * 1.12 + 0.06, 0, 1)
    const light = vec3(MOON * moonlit * 1.05 * lies + DUSK * (0.62 + 0.5 * n.y) * lies * lies + AMBER * warm * 0.7)
    const color = vec3(mix(vec3(mix(NEEDLES * 0.9, vec3(0.9), isSnow) * abs(s.a.z) * light), HAZE, s.a.w - load))
    return painted(color, there * shown(), s.b.w)
  },
)

// ── The cabin, carved once ──
// A log cabin under deep snow, as a solid. Kept is how much cold light comes back from each spot, how much warm
// light (from its windows), what it is made of (0 snow, 1 wood), and how solid it is.
/** Its picture, in units: how wide and high, and where the middle of its floor lies. */
const HUT = vec4(204, 164, 98, 14)
const HUT_TURN = vec2(cos(0.6), sin(0.6))
const HUT_TILT = vec2(cos(0.15), sin(0.15))
const block = (p: vec3, half: vec3, soft: number) => {
  const q = vec3(abs(p) - half)
  return length(vec3(max(q, 0))) + min(max(q.x, max(q.y, q.z)), 0) - soft
}
const closer = (a: vec2, b: vec2) => (a.x < b.x ? a : b)
/** How far it is to the cabin, in meters, and to what: 0 snow, 1 logs, 2 stone, 3 a window's frame, 4 the door. */
const hutAt = (p: vec3) => {
  const ax = abs(p.x)
  const az = abs(p.z)
  const rows = 0.055 * abs(sin(p.y * 11.6))
  const slope = (p.y - 4.3) * 0.766 + az * 0.643
  const walls = max(max(ax - 3.15, az - 2.15), slope) - rows
  const ends = max(min(max(abs(ax - 3.12) - 0.1, az - 2.48), max(abs(az - 2.12) - 0.1, ax - 3.48)), p.y - 2.45) - rows
  // The roof: `a` runs down its slope, `t` out of it.
  const t = (p.y - 4.56) * 0.766 + az * 0.643
  const a = az * 0.766 - (p.y - 4.56) * 0.643
  const lumps = 0.05 * sin(p.x * 1.9 + a) + 0.035 * sin(p.x * 4.3 - a * 2.6)
  const snow = block(vec3(p.x, a - 1.62, t - 0.27 + 0.05 * square(max(a - 2.9, 0))), vec3(3.86, 1.86, 0.1 + 0.5 * lumps), 0.19)
  const boards = block(vec3(p.x, a - 1.6, t), vec3(3.78, 1.86, 0.03), 0.02)
  // Icicles along the eaves.
  const cell = floor(p.x / 0.29)
  const long = 0.12 + 0.6 * square(hash(cell * 3.1 + 2))
  const down = 2.42 - p.y
  const icicle = max(length(vec2(p.x - (cell + 0.5) * 0.29, az - 2.7)) - 0.062 * (1 - down / long), max(-down, ax - 3.75))
  const chimney = block(vec3(p.x + 1.5, p.y - 4.9, p.z + 0.5), vec3(0.34, 0.9, 0.34), 0.03) + 0.02 * sin(p.y * 17) * sin(p.x * 13 + p.z * 13)
  const cap = block(vec3(p.x + 1.5, p.y - 5.92, p.z + 0.5), vec3(0.3, 0.06, 0.3), 0.12)
  const frame = block(vec3(abs(p.x + 0.05) - 1.32, p.y - 1.42, p.z - 2.22), vec3(0.56, 0.48, 0.06), 0.03)
  const sill = block(vec3(abs(p.x + 0.05) - 1.32, p.y - 0.94, p.z - 2.36), vec3(0.56, 0.03, 0.08), 0.07)
  const door = block(vec3(p.x - 3.2, p.y - 0.95, p.z - 0.4), vec3(0.07, 1, 0.5), 0.03)
  const lamp = block(vec3(p.x - 3.4, p.y - 1.75, p.z + 0.5), vec3(0.05, 0.1, 0.05), 0.02)
  const mound = (length(vec3(p.x / 5.1, (p.y + 0.2) / 0.62, p.z / 3.9)) - 1) * 0.62 + 0.04 * sin(p.x * 2.1) * sin(p.z * 2.7)
  let near = closer(vec2(min(walls, ends), 1), vec2(min(min(snow, mound), min(cap, sill)), 0))
  near = closer(near, closer(vec2(boards, 1), vec2(chimney, 2)))
  near = closer(near, closer(vec2(min(frame, lamp), 3), vec2(door, 4)))
  return closer(near, vec2(icicle, 0))
}
const hut = buffer({ size: [320, 256], once: true, float: 16 }, p => {
  const across = p.uv.x * HUT.x - HUT.z
  const high = p.uv.y * HUT.y - HUT.w
  const meters = 0.0515
  // You see its long side and its door, from a little above.
  const right = vec3(HUT_TURN.x, 0, -HUT_TURN.y)
  const back1 = vec3(HUT_TURN.y * HUT_TILT.x, HUT_TILT.y, HUT_TURN.x * HUT_TILT.x)
  const up = vec3(-HUT_TURN.y * HUT_TILT.y, HUT_TILT.x, -HUT_TURN.x * HUT_TILT.y)
  const from = vec3((right * across + up * high) * meters + back1 * 9)
  let far = 0
  let what = -1
  for (let i = 0; i < 46; i++) {
    const near = hutAt(vec3(from - back1 * far))
    if (near.x < 0.004 && what < 0) {
      what = near.y
    }
    far += what < 0 ? near.x * 0.86 : 0
  }
  const at = vec3(from - back1 * far)
  if (what < -0.5 || far > 17) {
    return vec4(0)
  }
  let lean = vec3(0)
  for (let i = 0; i < 4; i++) {
    const to = vec3(i < 0.5 || i > 2.5 ? 1 : -1, i > 1.5 ? 1 : -1, i > 0.5 && i !== 2 ? 1 : -1)
    lean = vec3(lean + to * hutAt(vec3(at + to * 0.02)).x)
  }
  const n = normalize(lean)
  const moon = vec3(right * MOONWARD.x + vec3(0, 1, 0) * MOONWARD.y + vec3(HUT_TURN.y, 0, HUT_TURN.x) * MOONWARD.z)
  // First how much of the moonlight gets there, then how open it lies.
  let lit = 1
  let way = 0.1
  let open = 1
  for (let i = 0; i < 12; i++) {
    const j = i - 8
    const far1 = i < 8.5 ? 0 : 0.16 * j * j
    const near = hutAt(vec3(at + (i < 8.5 ? vec3(n * 0.03 + moon * way) : vec3(n * far1)))).x
    if (i < 8.5) {
      lit = min(lit, clamp(0.5 + (7 * near) / way, 0, 1))
      way += clamp(near, 0.12, 0.7)
    } else {
      open -= (0.55 / j) * clamp(1 - near / far1, 0, 1)
    }
  }
  open = clamp(open, 0.05, 1)
  const pane = vec2(abs(abs(at.x + 0.05) - 1.32), at.y - 1.42)
  const isFrame = what > 2.5 && what < 3.5
  const isPane = isFrame && at.z > 2 && pane.x < 0.47 && abs(pane.y) < 0.4 && pane.x > 0.03 && abs(pane.y - 0.05) > 0.025
  const isLamp = isFrame && at.x > 3
  const isDoorPane = what > 3.5 && abs(at.z - 0.4) < 0.2 && abs(at.y - 1.5) < 0.2 && abs(at.z - 0.4) > 0.02
  // Lamps shine through the panes, and out of them on what is near.
  let warm = 0
  for (let i = 0; i < 4; i++) {
    const lamp = i < 1 ? vec3(-1.37, 1.4, 2.75) : i < 2 ? vec3(1.27, 1.4, 2.75) : i < 3 ? vec3(3.62, 1.8, -0.5) : vec3(3.7, 1.5, 0.4)
    const to = vec3(lamp - at)
    const away = dot(to, to)
    warm += (max(dot(n, to), 0) / sqrt(away)) * (i < 2 ? 0.34 : i < 3 ? 0.3 : 0.1) / (away + 0.12)
  }
  const wood = grain.sample(vec2(at.y * 0.8 + 0.1 * at.x, (at.x + at.z) * 0.06), 0)
  const isSnow = what < 0.5
  const tint = isSnow ? 0.92 : what < 1.5 ? 0.17 + 0.2 * (wood.y - 0.5) : what < 2.5 ? 0.16 + 0.24 * (grain.sample(vec2(at.y * 0.35, (at.x + at.z) * 0.5), 0).x - 0.4) : isFrame ? 0.3 : 0.14 + 0.1 * wood.y
  const facing = clamp(dot(n, moon) * 1.1 + 0.04, 0, 1)
  let cold = tint * (facing * lit + 0.24 * open * (0.62 + 0.42 * n.y))
  let glows = tint * warm * open
  if (isPane) {
    // A room behind the panes: a lamp, and curtains at the sides.
    glows = (1.25 + 1.2 * exp(-dot(pane, pane) * 7)) * (1 - 0.6 * smoothstep(0.28, 0.46, pane.x))
    cold = 0.03
  }
  if (isLamp) {
    glows = 3.4
  }
  if (isDoorPane) {
    glows = 1.1
  }
  const isMound = isSnow && at.y < 0.42
  return vec4(sqrt(cold), sqrt(glows), isSnow || isPane || isLamp ? 0 : what > 1.5 && what < 2.5 ? 0.45 : 1, isMound ? smoothstep(-0.02, 0.3, at.y) : 1)
})

// ── His things, sculpted once ──
// Four cells: a hat, a scarf, a storm lantern, a twig for an arm. Each is a relief. Kept is which way a spot faces,
// what it is made of, and how open it lies.
const bulge = (q: vec2, at: vec2, half: vec2) => 1 - square((q.x - at.x) / half.x) - square((q.y - at.y) / half.y)
const hatAt = (q: vec2) => {
  let its = vec3(-9, 0, 0)
  const lump = 0.05 * sin(q.x * 9 + 1) + 0.03 * sin(q.x * 17)
  const brim = bulge(q, vec2(0, -0.44), vec2(0.82, 0.2))
  if (brim > 0) {
    its = vec3(0.1 - (q.y + 0.44) * 1.5 + 0.08 * square(q.x), 0.12, 0.8)
  }
  const wide = 0.45 + 0.05 * q.y + 0.012 * sin(q.y * 9)
  const round1 = sqrt(max(1 - square(q.x / wide), 0))
  const foot = -0.44 - 0.1 * round1
  if (abs(q.x) < wide && q.y > foot && q.y < 0.64) {
    const isBand = q.y < foot + 0.24
    its = vec3(0.24 + wide * round1 + (isBand ? 0.02 : 0.012 * sin(q.y * 8 + q.x * 3)), isBand ? 0.45 : 0.12, smoothstep(foot - 0.02, foot + 0.12, q.y))
  }
  // Snow lies on it like a cushion.
  const top = bulge(q, vec2(0.01, 0.6), vec2(0.475, q.y > 0.6 ? 0.21 + 0.6 * lump : 0.07 + 0.4 * lump))
  if (top > 0) {
    its = vec3(0.3 + 0.4 * sqrt(top), 1, 1)
  }
  const side = max(bulge(q, vec2(-0.61, -0.41), vec2(0.19, q.y > -0.41 ? 0.12 : 0.05)), bulge(q, vec2(0.63, -0.42), vec2(0.16, q.y > -0.42 ? 0.1 : 0.04)))
  return side > 0 ? vec3(0.35 + 0.18 * sqrt(side), 1, 1) : its
}
const scarfAt = (q: vec2) => {
  let its = vec3(-9, 0, 0)
  const round1 = sqrt(max(1 - square(q.x / 0.87), 0))
  // Two rolls around his neck, two ends that hang down, and the knot.
  for (let i = 0; i < 5; i++) {
    const j = mod(i, 2)
    const isRoll = i < 1.5
    const isKnot = i > 3.5
    const x = j < 0.5 ? 0.18 - 0.08 * sin((0.3 - q.y) * 2.6) : 0.4 + 0.1 * sin((0.3 - q.y) * 2.3)
    const y = 0.66 - 0.17 * j - (0.13 + 0.07 * j) * round1 + 0.02 * sin(q.x * 5 + j * 2)
    const d = isRoll ? 1 - square((q.y - y) / (0.15 + 0.012 * sin(q.x * 9 + j))) : isKnot ? bulge(q, vec2(0.3, 0.31), vec2(0.19, 0.17)) : 1 - square((q.x - x) / (0.146 - 0.02 * q.y))
    const end = j < 0.5 ? -0.62 : -0.86
    const isThere = isRoll ? round1 > 0.02 : isKnot || (q.y < 0.34 && (q.y > end || (q.y > end - 0.12 && abs(fract((q.x - x) * 17) - 0.5) > 0.21)))
    const high = isRoll ? 0.34 * round1 + 0.15 * sqrt(max(d, 0)) + 0.05 * j : isKnot ? 0.44 + 0.17 * sqrt(max(d, 0)) : 0.36 + 0.06 * sqrt(max(d, 0)) + 0.05 * j + 0.03 * sin(q.y * 6)
    if (d > 0 && isThere && high > its.x) {
      // Knitted: rows of small loops, and stripes.
      const along = isRoll ? q.x + j * 0.3 : isKnot ? q.x * 1.3 + q.y : q.y * 1.2 + j * 0.4
      its = vec3(high + 0.018 * abs(sin(along * 34)) * abs(sin(q.x * 40 + q.y * 22)), smoothstep(0.42, 0.5, abs(fract(along * 1.55) - 0.5) * 2 - 0.12) * 0.85, 0.5 + 0.5 * d)
    }
  }
  return its
}
const DRUMS = [vec4(-0.52, 0.24, 0, 0), vec4(-0.9, -0.64, 0.42, 0), vec4(-0.66, -0.5, 0.27, 0), vec4(0.2, 0.3, 0.35, 0), vec4(0.28, 0.54, 0.29, 0.5)]
const lampAt = (q: vec2) => {
  let its = vec3(-9, 0, 0)
  // The glass, then the metal parts, one on the other: from where to where, how wide.
  for (let i = 0; i < 5; i++) {
    const drum = DRUMS[i]!
    const half = i < 0.5 ? 0.12 + 0.2 * sqrt(max(1 - square((q.y + 0.16) / 0.5), 0)) : drum.z - drum.w * max(q.y - 0.28, 0)
    const round1 = 1 - square(q.x / half)
    const bend = 0.05 * sqrt(max(round1, 0))
    if (round1 > 0 && q.y > drum.x - bend && q.y < drum.y - bend && half * sqrt(round1) > its.x) {
      its = vec3(half * sqrt(round1), i < 0.5 ? 1 : 0, 0.6 + 0.4 * smoothstep(drum.x - bend, drum.x + 0.08, q.y))
    }
  }
  // Wires at its sides and across the glass, and the ring that it hangs by.
  const wire = abs(abs(q.x) - 0.45 * sqrt(max(1 - square(max(q.y - 0.05, 0) / 0.42), 0)))
  if (wire < 0.034 && q.y > -0.8 && q.y < 0.44) {
    its = vec3(0.3 + sqrt(max(0.0012 - wire * wire, 0)), 0, 0.9)
  }
  const cross = abs(q.y + 0.16 + 0.07 * sqrt(max(1 - square(q.x / 0.44), 0)))
  if (cross < 0.022 && abs(q.x) < 0.45) {
    its = vec3(0.46, 0, 0.9)
  }
  const ring = abs(length(vec2(q.x, (q.y - 0.52) * 0.95)) - 0.36)
  if (ring < 0.024 && q.y > 0.5) {
    its = vec3(0.1, 0, 0.9)
  }
  const cap = bulge(q, vec2(0, 0.53), vec2(0.2, 0.1))
  return cap > 0 ? vec3(0.2 + 0.14 * sqrt(cap), 0.5, 1) : its
}
/** The twig: from where to where, and how thick at both ends. */
const TWIGS = [vec4(0.62, 0.3, 0.7, 0.8), vec4(-0.05, -0.02, 0.16, 0.44), vec4(-0.97, -0.3, -0.1, -0.04), vec4(-0.1, -0.04, 0.6, 0.29), vec4(0.6, 0.29, 0.94, 0.62), vec4(0.6, 0.29, 0.97, 0.26)]
const THICK = [vec2(0.024, 0.012), vec2(0.028, 0.012), vec2(0.058, 0.046), vec2(0.046, 0.032), vec2(0.03, 0.012), vec2(0.026, 0.012)]
const twigAt = (q: vec2) => {
  let its = vec3(-9, 0, 0)
  for (let i = 0; i < 6; i++) {
    const piece = TWIGS[i]!
    const go = vec2(piece.zw - piece.xy)
    const t = clamp(dot(vec2(q - piece.xy), go) / dot(go, go), 0, 1)
    const off = vec2(q - piece.xy - go * t)
    const r = mix(THICK[i]!.x, THICK[i]!.y, t) * (1 + 0.2 * sin(t * 13 + piece.x * 9))
    const d = 1 - dot(off, off) / (r * r)
    if (d > 0) {
      its = vec3(r * sqrt(d), 0, 0.7)
    }
    // Snow has stayed on its upper side.
    const heap = 1 - square(off.x / (r * 1.2)) - square((off.y - r * 1.15) / (r * (0.5 + 0.5 * sin(t * 17 + piece.y * 20))))
    if (heap > 0) {
      its = vec3(r + 0.04 * sqrt(heap), 1, 1)
    }
  }
  return its
}
const gear = buffer({ size: [768, 192], once: true, filter: 'mipmap', float: 16 }, p => {
  const cell = floor(p.uv.x * 4)
  const q = vec2(fract(p.uv.x * 4) * 2 - 1, p.uv.y * 2 - 1)
  const e = 0.014
  let here = vec3(0)
  let high = vec2(0)
  for (let i = 0; i < 3; i++) {
    const spot = vec2(q.x + (i === 1 ? e : 0), q.y + (i === 2 ? e : 0))
    const its = cell < 0.5 ? hatAt(spot) : cell < 1.5 ? scarfAt(spot) : cell < 2.5 ? lampAt(spot) : twigAt(spot)
    if (i === 0) {
      here = its
    } else {
      high = i === 1 ? vec2(its.x, 0) : vec2(high.x, its.x)
    }
  }
  if (here.x < -5) {
    return vec4(0)
  }
  const lean = vec2(clamp((here.x - high) / e, -2.4, 2.4))
  return vec4(lean / sqrt(1 + dot(lean, lean)), here.y, 0.8 + 0.2 * here.z)
})

// ── What the scene remembers ──
// Three rows of numbers: the boughs of the tall fir, the northern lights as a string that can be plucked, and all
// else that moves. Places are in units, from the right edge and above the foot.
/** Where each thing starts in the third row. Of a ball: its place (.z lifted, .w how large), its way (.w the ball it lies on), its turn, how it is. */
const BALL = 0
const BALL_WAY = 4
const BALL_TURN = 8
const BALL_HOW = 12
const HOLD = 16
const HAND = 17
const MAN = 18
const MAN_SIZE = 19
const MAN_LOOK = 20
const MAN_LEAN = 21
const LAMP_SWING = 22
const ROBIN = 23
const ERMINE = 24
const GUST = 25
const SHED = 26
const SPLAT = 27
const FLOWER = 28
const SKATER = 31
const PUFF = 36
const COUNT = 41
const HOME = 42
const HAND_WAY = 43
const PUFFS = 5
const SKATERS = 5
const FLOWERS = 3
// How a ball is: lying, held, falling, or about to burst (on the ground, on the snowman, in the fir).
const HELD = 1
const FALLS = 2
const BURSTS = 3
const ON_MAN = 4
const IN_FIR = 5
// What a press takes hold of.
const A_BALL = 1
const THE_MAN = 2
const THE_GLASS = 3
const THE_LAMP = 4
const THE_FIR = 6
const THE_HUT = 7
/** The way of a ball that rests on the ground. */
const FREE = vec4(0, 0, 0, -1)
/** Where the snowman is built at first. */
const STAGE = vec2(112, 92)

const recall = (i: number) => mind.at(vec2(i, 2))
/** Of a ball: its place, its way, and how it is. */
const placeOf = (k: number) => recall(k)
const goingOf = (k: number) => recall(BALL_WAY + k)
const howOf = (k: number) => recall(BALL_HOW + k)
const unitsAt = (at: vec2) => vec2((size.x - at.x) / scale(), (at.y - lift()) / scale())
const pointsAt = (at: vec2) => fromFoot(at.x, at.y)
/** How large a ball looks where it lies. */
const seen = (place: vec4) => place.w * nearness(place.y)
/** The middle of a ball. It sinks into the snow a little. */
const middle = (place: vec4) => vec2(place.x, place.y + place.z + 0.9 * seen(place))
const crestAt = (u: number) => crest(size.x - u * scale())
/** The column with the app's words, in units from the right: a ball left there rolls out of it. */
const taken = () => {
  const box = prompt()
  return vec2(((1 - box.z) * size.x) / scale() - 6, ((1 - box.x) * size.x) / scale() + 6)
}
/** Where on the glass his snowball bursts: over the sky, beside the fir. */
const splatPlace = () => vec2(max(taken().x - 56, 60), 520)
/** The cabin's middle at its foot. */
const hutPlace = () => {
  const x = fromLeft(96)
  return vec2((size.x - x) / scale(), crest(x) - 7)
}
/** How far the fir reaches to the left at a height. */
const firReach = (v: number) => FIR.w * clamp(1.02 - (v - FIR.y - 20) / (FIR.z - 30), 0, 1.1) + 14
/** Where a bough's heavy end hangs. */
const boughEnd = (bough: vec3) => {
  const root = boughRoot(bough.y)
  return vec2(root.x - sin(bough.x) * bough.z * 0.62, root.y - bough.z * (0.1 + 0.2 * cos(bough.x)))
}
/** How strongly the wind blows, and which way: below 0 to the left. */
const wind = () => {
  const gust = recall(GUST)
  return gust.x * gust.y
}

const mind: Buffer = buffer({ size: [72, 3], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const me = kept(mind.at(p.cell))
  const s = tick()
  // Your hand: while it presses, and where it is or was last.
  let at = vec2(0)
  let down = 0
  let fresh = 0
  let over = 0
  const last = recall(HAND)
  const way = recall(HAND_WAY)
  let hover = vec2(last.xy)
  let here = 0
  for (const q of pointers) {
    if (q.gone <= 0 && real(q.at, q.was)) {
      if (q.down > 0.5) {
        at = unitsAt(vec2(q.at))
        down = 1
        fresh = q.age <= 0 ? 1 : 0
        over = q.over
      }
      hover = unitsAt(vec2(q.at))
      here = 1
    }
  }
  const pace = length(vec2(way.xy))

  if (p.cell.y < 0.5) {
    // A bough: its snow, how far it is bent up, how fast it swings, how long ago it shed.
    if (first) {
      return vec4(1, 0, 0, 90)
    }
    const bough = boughAt(i)
    const end = boughEnd(bough)
    const shed = recall(SHED)
    // What falls strikes the boughs below it, one after the other.
    const front = shed.y - 190 * shed.z - 260 * shed.z * shed.z
    const struck = shed.w > 0 && end.y > front && end.y < front + (190 + 520 * shed.z) * s + 14 && abs(end.x - shed.x) < 30 + 0.36 * (shed.y - end.y)
    const from = vec2(end - hover)
    const brushed = here * exp(-dot(from, from) / 700)
    let load = me.x
    let since = me.w + s
    let push = brushed * way.y * 0.016 + 0.5 * wind() * sin(time * 3.1 + i)
    if (load > 0.45 && ((struck && hash(i * 4.1 + shed.x) < 0.8) || brushed * pace > 520)) {
      load = 0
      since = 0
      push += 0.9 / max(s, 0.01)
    }
    load = min(load + s * (since > 5 ? 0.014 : 0), 1)
    const swing = (me.z + (push - (me.y - 0.13 * (1 - load)) * 62) * s) * exp(-s * 2.6)
    return vec4(load, clamp(me.y + swing * s, -0.4, 0.5), clamp(swing, -5, 5), min(since, 99))
  }

  if (p.cell.y < 1.5) {
    // The northern lights, as a string: how far out it is, how fast, and how bright it has been struck.
    const left = mind.at(vec2(max(i - 1, 0), 1))
    const right = mind.at(vec2(min(i + 1, 63), 1))
    const x = (i + 0.5) / 64 - pointsAt(hover).x / size.x
    const touched = here * exp(-square(x / 0.045)) * smoothstep(EYE + 40, EYE + 160, hover.y)
    const speed = (me.y + ((left.x + right.x - 2 * me.x) * 30 - me.x * 1.4 + touched * clamp(way.y * 0.03 + pace * 0.012, -9, 9)) * s) * exp(-s * 0.7)
    const spread = (left.z + right.z) * 0.5
    return vec4(clamp(me.x + speed * s, -1, 1), clamp(speed, -4, 4), clamp(mix(me.z, spread, 0.3) * exp(-s * 0.55) + touched * min(pace * 0.011, 6) * s, 0, 1), 0)
  }

  // Everything else goes by what a press takes hold of, so that is found first.
  const crowned = (j: number) => {
    let found = 0
    for (let k = 0; k < 4; k++) {
      found = max(found, placeOf(k).w > 0.5 && goingOf(k).w === j ? 1 : 0)
    }
    return found
  }
  const man = recall(MAN)
  const sizes = recall(MAN_SIZE)
  const look = recall(MAN_LOOK)
  const held = recall(HOLD)
  const lamp = recall(LAMP_SWING)
  const count = recall(COUNT)
  const isAlive = man.w > 0.5 && man.w < 1.5 && man.z > 1.5
  const manNear = nearness(man.y)
  const manTall = (0.9 * sizes.x + 0.84 * (sizes.x + 2 * sizes.y + sizes.z) + sizes.z * 1.9) * manNear
  /** What lies at a place: what it is, which one, and 1 for a new ball. */
  let grab = vec3(0)
  if (fresh > 0.5 && over < 0.5) {
    const hut1 = hutPlace()
    const lantern = vec2(LAMP.x - 46 * sin(lamp.x), LAMP.y)
    grab = vec3(THE_GLASS, 0, 0)
    if (abs(at.x - hut1.x) < 84 && at.y > hut1.y && at.y < hut1.y + 118) {
      grab = vec3(THE_HUT, 0, 0)
    }
    if (at.x < FIR.x + firReach(at.y) && at.y > FIR.y - 4 && at.y < FIR.y + FIR.z) {
      grab = vec3(THE_FIR, 0, 0)
    }
    if (at.y < crestAt(at.x) - 3) {
      // Out of the snow: into the free slot, or that of the smallest ball that lies about.
      let slot = 0
      let least = 999
      for (let k = 0; k < 4; k++) {
        const worth = placeOf(k).w < 0.5 ? 0 : goingOf(k).w > -0.5 || crowned(k) > 0.5 ? 900 : placeOf(k).w
        if (worth < least) {
          least = worth
          slot = k
        }
      }
      grab = vec3(A_BALL, slot, 1)
    }
    if (length(vec2(at - lantern)) < 30) {
      grab = vec3(THE_LAMP, 0, 0)
    }
    if (isAlive && at.y > man.y - 8 && at.y < man.y + manTall && abs(at.x - man.x) < sizes.x * manNear * mix(1.15, 0.7, clamp((at.y - man.y) / manTall, 0, 1))) {
      grab = vec3(THE_MAN, 0, 0)
    }
    let nearest = 1.25
    for (let k = 0; k < 4; k++) {
      const away = length(vec2(at - middle(placeOf(k)))) / (seen(placeOf(k)) + 4)
      if (placeOf(k).w > 0.5 && away < nearest && crowned(k) < 0.5) {
        nearest = away
        grab = vec3(A_BALL, k, 0)
      }
    }
  }
  // Three on top of each other, at rest for a moment: the head, the chest and the base.
  let made = vec3(-1)
  for (let k = 0; k < 4; k++) {
    const chest = goingOf(k).w
    if (placeOf(k).w > 0.5 && chest > -0.5 && howOf(k).z > 0.4 && howOf(k).w < 0.5) {
      const base = goingOf(chest).w
      if (base > -0.5) {
        made = vec3(k, chest, base)
      }
    }
  }
  const born = made.x > -0.5 && man.w < 0.5
  // The glass was only tapped, not written on.
  const isTapped = held.x === THE_GLASS && down < 0.5 && length(vec2(hover - held.zw)) < 9 && held.z + (size.y - lift()) / scale() - held.w > 280

  // In a narrow window only a small strip at the right is free of words.
  const strip = taken()
  const isTight = prompt().z > 0.01 && strip.x < 170

  if (i < 15.5) {
    // ── A ball ──
    const k = mod(i, 4)
    const part = floor((i + 0.5) / 4)
    let its = placeOf(k)
    let move = goingOf(k)
    let turn = recall(BALL_TURN + k)
    let state = howOf(k)
    if (first) {
      its = k < 0.5 ? vec4(STAGE, 0, 46) : k < 1.5 ? vec4(STAGE, 78, 34) : k < 2.5 ? (isTight ? vec4(44, 16, 0, 24) : vec4(196, 64, 0, 24)) : vec4(0)
      move = vec4(0, 0, 0, k > 0.5 && k < 1.5 ? 0 : -1)
      turn = normalize(vec4(hash(k + 0.3) - 0.5, hash(k + 1.7) - 0.5, hash(k + 2.9) - 0.5, 0.6))
      state = vec4(0, 0, 9, 0)
    } else if (grab.z > 0.5 && grab.y === k) {
      its = vec4(at.x, at.y - 2, 0, 2.6)
      move = vec4(FREE)
      state = vec4(0, 0, 0, HELD)
    } else if (its.w > 0.5) {
      const before = vec4(its)
      const r = seen(its)
      const isMine = held.x === A_BALL && held.y === k
      state.z += s
      // The best place to set it: on another that bears none yet, up to three high.
      let seat = vec4(0, 0, -1, 999)
      // How much more snow it can take up: all four have only so much.
      let more = 7600
      if (isMine) {
        const from = down > 0.5 ? vec2(at + held.zw) : middle(its)
        for (let j = 0; j < 4; j++) {
          const other = placeOf(j)
          more -= abs(j - k) > 0.5 ? other.w * other.w : 0
          const under1 = goingOf(j).w
          const isTop = under1 > -0.5 && goingOf(under1).w > -0.5
          if (abs(j - k) > 0.5 && other.w > 8 && howOf(j).w < 0.5 && !isTop && crowned(j) < 0.5 && its.w > 12) {
            const rest = vec2(middle(other) + vec2(0, 0.84 * (seen(other) + min(its.w, 0.9 * other.w) * nearness(other.y))))
            const away = length(vec2(from - rest))
            if (away < seat.w) {
              seat = vec4(rest, j, away)
            }
          }
        }
      }
      if (state.w > 2.5 || (born && (made.x === k || made.y === k || made.z === k))) {
        its = vec4(its.xyz, 0)
        move = vec4(FREE)
        state = vec4(0)
      } else if (isMine && down > 0.5) {
        // In your hand: on the snow it rolls and grows; above it, or beside a ball that can bear it, it is lifted.
        state.w = HELD
        const want = vec2(at + held.zw)
        const base = seat.z > -0.5 ? placeOf(seat.z) : vec4(0)
        const up = seat.z > -0.5 ? smoothstep(seen(base) * 1.2 + 20, seen(base) * 0.6 + 6, abs(want.x - base.x)) * smoothstep(base.y + base.z + 4, base.y + base.z + 46, want.y) : 0
        const ground1 = clamp(want.y - 0.9 * r, -50, min(crestAt(want.x) - 6, max(158, its.y)))
        const v = mix(ground1, base.y, up)
        const pull = seat.z > -0.5 ? smoothstep(46, 16, seat.w) : 0
        const goal = vec2(mix(want, vec2(seat.xy), pull))
        const follow = 1 - exp(-s * mix(30, 13, min(its.w / 46, 1)))
        const nx = its.x + (clamp(goal.x, 6, size.x / scale()) - its.x) * follow
        const ny = its.y + (v - its.y) * follow
        const lifted = max(goal.y - 0.9 * its.w * nearness(ny) - ny, 0)
        its = vec4(nx, ny, its.z + (lifted - its.z) * follow, its.w)
        if (its.z < 4) {
          const rolled = length(vec2(its.x - before.x, (its.y - before.y) * 1.6)) / nearness(its.y)
          its.w = min(its.w + min(rolled, 60) * 0.17 * exp(-its.w / 38), max(its.w, sqrt(clamp(more, 700, 2200))))
        }
        move = vec4((its.xyz - before.xyz) / max(s, 0.01), -1)
      } else if (isMine) {
        // Let go: it stays on top, or flies, or lies down.
        if (seat.w < 64 && seat.z > -0.5) {
          move = vec4(0, 0, 0, seat.z)
          state = vec4(0, 2.4, 0, 0)
        } else if (its.z > 3 || pace > 420) {
          move = vec4(clamp(way.x, -1300, 1300), 0, clamp(way.y, -300, 1200), -1)
          state = vec4(0, 0, 0, FALLS)
        } else {
          move = vec4(clamp(way.x * 0.6, -170, 170), clamp(way.y * 0.3, -60, 60), 0, -1)
          state = vec4(0, 0, 0, 0)
        }
      } else if (move.w > -0.5) {
        // On top of another.
        const base = placeOf(move.w)
        if (base.w < 0.5) {
          move = vec4(FREE)
          state = vec4(0, 0, 0, FALLS)
        } else {
          const speed = (state.y - state.x * 90 * s) * exp(-s * 4)
          state = vec4(state.x + speed * s, speed - brushOf(hover, its) * way.x * 0.002, state.z, 0)
          its.w += (min(its.w, 0.88 * base.w) - its.w) * (1 - exp(-s * 5))
          const rest = middle(base).y + 0.84 * (seen(base) + its.w * nearness(base.y))
          its = vec4(base.x + state.x * r * 0.35, base.y, mix(its.z, rest - base.y - 0.9 * its.w * nearness(base.y), 1 - exp(-s * 18)), its.w)
        }
      } else if (state.w > 1.5) {
        // In the air.
        const speed = move.z - 980 * s
        its = vec4(its.x + move.x * s, its.y, its.z + speed * s, its.w)
        move = vec4(move.x * exp(-s * 0.25), 0, speed, -1)
        const c = middle(its)
        const hard = length(vec2(move.x, speed))
        if (isAlive && hard > 200 && abs(c.x - man.x) < sizes.x * manNear * 0.8 + r && c.y > man.y && c.y < man.y + manTall) {
          state.w = ON_MAN
        } else if (hard > 330 && c.x < FIR.x + firReach(c.y) * 0.7 && c.y > FIR.y + 40 && c.y < FIR.y + FIR.z) {
          state.w = IN_FIR
        } else if (its.z <= 0) {
          its.z = 0
          state.w = -speed > 560 || its.w < 9 ? BURSTS : 0
          state.y = -1.5
          state.z = 0
          move = vec4(move.x * 0.4, 0, 0, -1)
        } else if (its.x < -90 || its.x > size.x / scale() + 60) {
          its.w = 0
        }
      } else {
        // On the ground: it rolls out, larger ones push it, and it does not stay behind words.
        let push = 0
        for (let j = 0; j < 4; j++) {
          const other = placeOf(j)
          const gap = vec2(its.x - other.x, (its.y - other.y) * 1.8)
          const room = (seen(other) + r) * 0.94
          const deep = room - length(gap)
          if (abs(j - k) > 0.5 && other.w > 0.5 && other.z < 4 && deep > 0) {
            push += (gap.x < 0 ? -1 : 1) * deep * 9 * clamp(other.w / its.w - 0.55, 0, 1)
          }
        }
        const isBehind = its.x > strip.x + r * 0.2 && its.x < strip.y - r * 0.2 && prompt().z > 0.01 && crowned(k) < 0.5
        const home = its.x < (strip.x + strip.y) * 0.5 ? -1 : 1
        const speed = (move.x + push * s * 9 + (isBehind && state.z > 1.2 ? home * 150 * s : 0)) * exp(-s * (isBehind ? 0.9 : 2.4))
        // There it comes out in front of the others.
        const deeper = (move.y + (isBehind && isTight ? clamp(16 - its.y, -40, 40) * 3 * s : 0)) * exp(-s * 3)
        its = vec4(clamp(its.x + speed * s, 8, size.x / scale()), clamp(its.y + deeper * s, -50, crestAt(its.x) - 6), 0, its.w)
        move = vec4(speed, deeper, 0, -1)
        // A mere pinch of snow falls apart.
        state.w = its.w < 8 && state.z > 0.15 ? BURSTS : 0
        const wobble = (state.y - state.x * 120 * s) * exp(-s * 5)
        state.x += wobble * s
        state.y = wobble
      }
      // It turns the way it goes.
      const roll = vec2((before.y - its.y) * 1.9, its.x - before.x)
      const by = vec2(clamp(roll / max(seen(its), 2), -1, 1) * (its.z < 4 ? 0.5 : 0.3) * (move.w > -0.5 ? 0 : 1))
      turn = normalize(vec4(turn.x + by.x * turn.w - by.y * turn.y, turn.y - by.x * turn.z + by.y * turn.x, turn.z + by.x * turn.y + by.y * turn.w, turn.w - by.x * turn.x - by.y * turn.z))
    }
    return kept(part < 0.5 ? its : part < 1.5 ? move : part < 2.5 ? turn : state)
  }

  if (i < HOLD + 0.5) {
    // What your hand holds, and how far from the middle it has hold of it.
    if (fresh > 0.5) {
      const isBall = grab.x === A_BALL
      return vec4(grab.x, grab.y, isBall && grab.z < 0.5 ? vec2(middle(placeOf(grab.y)) - at) : isBall ? vec2(0) : at)
    }
    return down > 0.5 ? vec4(me.xy, me.zw * (me.x === A_BALL ? exp(-s * 1.2) : 1)) : vec4(0)
  }
  if (i < HAND + 0.5) {
    // Where your hand was last, and for how long it has rested.
    if (first) {
      return vec4(500, 500, 99, 0)
    }
    const moved = length(vec2(hover - last.xy))
    return vec4(hover, here > 0.5 && moved > 0.4 ? 0 : min(last.z + s, 99), here)
  }
  if (i > HAND_WAY - 0.5) {
    // How fast it goes.
    const goes = here * last.w > 0.5 && s > 0 ? vec2(clamp((hover - last.xy) / s, -3000, 3000)) : vec2(0)
    return vec4(mix(vec2(way.xy), goes, 1 - exp(-s * 18)), 0, 0)
  }

  // ── The snowman ──
  let isHit = 0
  for (let k = 0; k < 4; k++) {
    isHit = max(isHit, howOf(k).w === ON_MAN ? 1 : 0)
  }
  if (i < MAN + 0.5) {
    if (first) {
      return vec4(STAGE, 60, 0)
    }
    if (born) {
      return vec4(placeOf(made.z).xy, 0, 1)
    }
    // As soon as another one is begun, he says goodbye.
    let another = 0
    for (let k = 0; k < 4; k++) {
      another = max(another, placeOf(k).w > 0.5 && goingOf(k).w > -0.5 && howOf(k).z > 0.5 ? 1 : 0)
    }
    if (man.w > 0.5 && man.w < 1.5 && man.z > 4 && another > 0.5) {
      return vec4(man.xy, 0, 2)
    }
    return man.w > 1.5 && man.z > 4.6 ? vec4(man.xy, 0, 0) : vec4(man.xy, min(man.z + s, 999), man.w)
  }
  if (i < MAN_SIZE + 0.5) {
    if (born) {
      return vec4(placeOf(made.z).w, placeOf(made.y).w, placeOf(made.x).w, 0)
    }
    return first ? vec4(46, 34, 24, 0) : vec4(me.xyz, me.w + (grab.x === THE_MAN && look.w > 0.7 ? 1 : 0))
  }
  if (i < MAN_LOOK + 0.5) {
    // He looks at your hand, or about when it rests. Then what he does, and since when.
    const wanders = smoothstep(5, 7, last.z)
    const eyesAt = man.y + manTall * 0.8
    const yaw = mix(atan(man.x - hover.x, 230), 0.7 * sin(time * 0.31) + 0.35 * sin(time * 0.83 + 1), wanders)
    const nod = mix(atan(hover.y - eyesAt, 330), 0.16 * sin(time * 0.47 + 2), wanders)
    let act = me.z
    let age = min(me.w + s, 99)
    if (grab.x === THE_MAN && me.w > 0.7) {
      act = 1 + mod(sizes.w, 4)
      age = 0
    }
    if (isHit > 0.5) {
      act = 4
      age = 0
    }
    if (man.w > 0.5 && man.z < 3.2 && man.z + s >= 3.2) {
      act = 1
      age = 0
    }
    const slow = 1 - exp(-s * 5)
    return first || born ? vec4(0, 0, 0, 99) : vec4(mix(me.x, clamp(yaw, -1.05, 1.05), slow), mix(me.y, clamp(nod, -0.4, 0.26), slow), act, age)
  }
  if (i < MAN_LEAN + 0.5) {
    // Pulled, he leans, and swings back like a tumbler toy.
    const isPulled = held.x === THE_MAN && down > 0.5
    const to = isPulled ? clamp((man.x - at.x) / max(at.y - man.y, 40), -0.5, 0.5) : 0
    const speed = (me.y + ((to - me.x) * (isPulled ? 130 : 46) + (isHit > 0.5 ? 60 : 0) + 0.4 * wind()) * s) * exp(-s * (isPulled ? 9 : 1.5))
    const bounce = (me.w + ((born ? 90 : 0) + (isHit > 0.5 ? 60 : 0) - me.z * 160) * s) * exp(-s * 5)
    return vec4(clamp(me.x + speed * s, -0.6, 0.6), clamp(speed, -6, 6), clamp(me.z + bounce * s, -0.3, 0.3), clamp(bounce, -4, 4))
  }

  // ── What else moves ──
  if (i < LAMP_SWING + 0.5) {
    const from = vec2(hover - vec2(LAMP.x, LAMP.y - 8))
    const brushed = here * exp(-dot(from, from) / 1300) * clamp(way.x * -0.012, -9, 9)
    const isTaken = grab.x === THE_LAMP
    const speed = (me.y + (-15 * me.x + brushed - 1.6 * wind() + (isTaken ? 75 : 0) + 0.05 * sin(time * 0.9)) * s) * exp(-s * 0.55)
    // It flares softly: `z` is what it goes to, `w` how bright it is.
    const goal = isTaken ? 1 : me.z * exp(-s * 0.7)
    return vec4(clamp(me.x + speed * s, -0.7, 0.7), clamp(speed, -5, 5), goal, mix(me.w, goal, 1 - exp(-s * 6)))
  }
  if (i < ROBIN + 0.5) {
    // A robin: from which perch to which, since when, and how often it has flown.
    if (first) {
      return vec4(2, 0, 1.2, 1)
    }
    const c = perch(me.y)
    const away = length(vec2(c - hover))
    const scared = (here > 0.5 && away < 44 && pace > 60) || (fresh > 0.5 && length(vec2(c - at)) < 110) || (me.y > 2.5 && man.w > 1.5)
    if (me.z > 2 && (scared || me.z > 17 + 24 * hash(me.w * 1.7))) {
      const next = mod(me.y + 1 + floor(hash(me.w * 3.3 + time) * 2.99), 4)
      return vec4(me.y, next, 0, me.w + 1)
    }
    return vec4(me.xy, me.z + s, me.w)
  }
  if (i < ERMINE + 0.5) {
    // An ermine that looks out of the snow at the left: where, since when, how often.
    const wide = min((strip.y > 0 ? size.x / scale() - strip.y - 80 : 400) - fromLeft(0) / scale(), 300)
    const next = vec2(size.x / scale() - fromLeft(0) / scale() - mix(20, max(wide, 60), hash(me.w * 5.7 + 1.9)), mix(50, 150, hash(me.w * 2.3 + 0.4)))
    if (first) {
      return vec4(next, 14, 0)
    }
    const away = length(vec2(vec2(me.x, me.y + 17) - hover))
    if (me.z > 26 + 22 * hash(me.w)) {
      return vec4(next, 0, me.w + 1)
    }
    return vec4(me.xy, (here > 0.5 && away < 52 && me.z > 0.8 && me.z < 11 ? 11 : me.z) + s, me.w)
  }
  if (i < GUST + 0.5) {
    // Now and then the wind gets up: how strong, which way, since when.
    const age = me.z + s
    const again = age > 44 + 34 * hash(me.w * 7.1 + 2)
    return first ? vec4(0, -1, 26, 0) : again ? vec4(0, hash(me.w * 3.7) < 0.6 ? 1 : -1, 0, me.w + 1) : vec4(square(sin(clamp(age / 6.5, 0, 1) * PI)), me.y, age, me.w)
  }
  if (i < SHED + 0.5) {
    // Snow that slides off a bough takes other snow along.
    for (let k = 0; k < 4; k++) {
      if (howOf(k).w === IN_FIR) {
        return vec4(middle(placeOf(k)) + vec2(0, 34), 0, 1)
      }
    }
    if (grab.x === THE_FIR) {
      return vec4(at + vec2(0, 26), 0, 1)
    }
    return first ? vec4(0) : vec4(me.xy, me.z + s, me.z > 1.4 ? 0 : me.w)
  }
  const older = first ? vec4(0, 0, 99, 0) : vec4(me.xy, min(me.z + s, 99), me.w)
  if (i < SPLAT + 0.5) {
    // The snowball that he throws at the glass.
    return look.z > 3.5 && look.w < THROWN && look.w + s >= THROWN && man.w > 0.5 ? vec4(splatPlace(), 0, 1) : older
  }
  if (i < FLOWER + FLOWERS - 0.5) {
    // Flowers of frost, where the glass was touched.
    return isTapped && abs(mod(count.z, FLOWERS) - i + FLOWER) < 0.5 ? vec4(held.zw, 0, hash(time * 3.1) * 10) : older
  }
  if (i < SKATER + SKATERS - 0.5) {
    // Those who have gone to skate: since when, and how large their balls are.
    if (first) {
      return vec4(0)
    }
    if (man.w > 1.5 && man.z > 4.6 && abs(mod(count.y, SKATERS) - i + SKATER) < 0.5) {
      return vec4(0.01, hash(time * 1.3) * 10, sizes.y / max(sizes.x, 1), sizes.z / max(sizes.x, 1))
    }
    return vec4(me.x > 0 ? me.x + s : 0, me.yzw)
  }
  // Puffs of snow, one after the other: where, since when, how large.
  let puff = vec3(0)
  for (let k = 0; k < 4; k++) {
    if (howOf(k).w > 2.5 && placeOf(k).w > 0.5) {
      puff = vec3(middle(placeOf(k)), 4 + placeOf(k).w)
    }
  }
  if (man.w > 0.5 && look.z > 2.5 && look.z < 3.5 && look.w < 0.8 && look.w + s >= 0.8) {
    puff = vec3(man.x, man.y + 8, 30)
  }
  if (born) {
    puff = vec3(placeOf(made.z).xy + vec2(0, 20), 34)
  }
  if (i < PUFF + PUFFS - 0.5) {
    return puff.z > 0 && abs(mod(count.x, PUFFS) - i + PUFF) < 0.5 ? vec4(puff.xy, 0, puff.z) : older
  }
  if (i < COUNT + 0.5) {
    return first ? vec4(0) : vec4(me.x + (puff.z > 0 ? 1 : 0), me.y + (man.w > 1.5 && man.z > 4.6 ? 1 : 0), me.z + (isTapped ? 1 : 0), 0)
  }
  if (i < HOME + 0.5) {
    // The cabin: its fire is stirred when you knock, and the chimney puffs.
    const isKnocked = grab.x === THE_HUT
    const goal = isKnocked ? 1 : me.x * exp(-s * 0.5)
    return first ? older : vec4(goal, mix(me.y, goal, 1 - exp(-s * 5)), isKnocked ? 0 : min(me.z + s, 99), 0)
  }
  return vec4(0)
})
/** When in his throw the ball has reached the glass, in seconds. */
const THROWN = 1.25
/** How close your hand is to a ball: 1 on it. */
const brushOf = (hand: vec2, place: vec4) => smoothstep(1.3, 0.6, length(vec2(hand - middle(place))) / max(seen(place), 1))
/** The robin's perches: the lamp, two boughs, and on top of the snowman, or of what is there of him. */
const perch = (which: number) => {
  if (which < 0.5) {
    return vec2(LAMP.x - 22 * sin(recall(LAMP_SWING).x), LAMP.y + 25)
  }
  if (which < 1.5) {
    return vec2(152, 352)
  }
  if (which < 2.5) {
    return vec2(92, 492)
  }
  const man = recall(MAN)
  if (man.w > 0.5) {
    const sizes = recall(MAN_SIZE)
    return vec2(man.x, man.y + (0.9 * sizes.x + 0.84 * (sizes.x + 2 * sizes.y + sizes.z) + sizes.z * 2.25) * nearness(man.y))
  }
  const base = recall(BALL + 1)
  return base.w > 12 && base.z > 20 ? vec2(base.x + 5, middle(base).y + seen(base) * 0.97) : vec2(150, 60)
}

// ── What your hand leaves behind ──
/** How near a place is to the way between two others. */
const beside = (at: vec2, from: vec2, to: vec2) => {
  const go = vec2(to - from)
  const t = clamp(dot(vec2(at - from), go) / max(dot(go, go), 0.0001), 0, 1)
  return length(vec2(at - from - go * t))
}
/** Where the snowman is on his way out, down to the pond. */
const manAt = (man: vec4) => {
  const t = man.w > 1.5 ? smoothstep(1.3, 4.1, man.z) : 0
  return vec2(man.x + 74 * t * t, mix(man.y, crestAt(man.x + 74) + 2, t))
}
// On the glass: how warm it is (x), and where a finger went (y: clear above a half, highest along the middle of its
// line, so that it freezes over from its edges). On the snow: how the tracks lean (x, y) and how deep they are (z).
const touch: Buffer = buffer({ scale: 0.25, float: 16 }, p => {
  const old = kept(touch.at(p.cell))
  const s = tick()
  const k = scale()
  let warm = old.x * exp(-s / 3.2)
  let finger = max(old.y - s / 60, 0)
  let deep = old.z * exp(-s / 80)
  const onGlass = recall(HOLD).x === THE_GLASS
  for (const q of pointers) {
    if (q.gone <= 0 && real(q.at, q.was)) {
      const away = beside(p.point, vec2(q.was), vec2(q.at)) / k
      warm = max(warm, exp(-square(away / 30)) * 0.8)
      if (q.down > 0.5 && onGlass) {
        finger = max(finger, 1 - away / 17)
        warm = max(warm, exp(-square(away / 17)))
      }
    }
  }
  const at = unitsAt(p.point)
  if (at.y > crestAt(at.x) + 6) {
    return vec4(warm, finger, 0, 0)
  }
  // Balls press the snow down. You look along it, so what is round looks flat.
  for (let j = 0; j < 5; j++) {
    const man = recall(MAN)
    const place = j < 4 ? recall(BALL + min(j, 3)) : vec4(manAt(man), 0, man.w > 1.5 && man.z > 1.3 ? recall(MAN_SIZE).x : 0)
    const way = recall(BALL_WAY + min(j, 3))
    const before = j < 4 ? vec2(place.xy - vec2(clamp(way.xy, -2500, 2500)) * s) : manAt(vec4(man.xy, man.z - s, man.w))
    const wide = seen(place) * 0.66
    const flat = vec2(1, 2.5)
    const away = beside(vec2(at * flat), vec2(before * flat), vec2(place.xy * flat)) / max(wide, 0.5)
    if (place.w > 2 && place.z < 4 && (j > 3 || way.w < -0.5)) {
      deep = max(deep, smoothstep(1.05, 0.45, away) * min(place.w / 15, 1))
    }
  }
  const lean = (x: number, y: number) => (touch.at(vec2(p.cell + vec2(x, y))).z - touch.at(vec2(p.cell - vec2(x, y))).z) * 0.6
  return vec4(lean(1, 0), -lean(0, 1), deep, 0)
})

// ── What stands near ──
/** The lamp on its cord: where it is, in units, and how bright it burns. */
const lampNow = () => {
  const its = recall(LAMP_SWING)
  return vec3(LAMP.x - 46 * sin(its.x), LAMP.y + 46 - 46 * cos(its.x), 0.9 + 0.05 * sin(time * 2.3) + 0.03 * sin(time * 5.1 + 1) + 0.7 * its.w)
}
/** How much of its light reaches a place that faces along `n`. */
const lamplight = (lamp: vec3, n: vec3, at: vec2, out: number, soft: number) => {
  const to = vec3(at.x - lamp.x, lamp.y - at.y, 40 - out)
  const away = dot(to, to)
  return (clamp((dot(n, to) / sqrt(away) + soft) / (1 + soft), 0, 1) * lamp.z * 1900) / (away + 1100)
}
/** The light on something near: cold from the moon and the sky, warm from the lamp. */
const lightOn = (lamp: vec3, n: vec3, at: vec2, out: number, open: number, soft: number) =>
  vec3((MOON * clamp((dot(n, MOONWARD) + soft) / (1 + soft), 0, 1) * 1.02 + DUSK * (0.62 + 0.46 * n.y) + AMBER * lamplight(lamp, n, at, out, soft)) * open)
/** A turn, undone: from the window to the ball that has turned. */
const unturned = (turn: vec4, v: vec3) => {
  const a = vec3(-turn.xyz)
  const c = vec3(a.y * v.z - a.z * v.y + turn.w * v.x, a.z * v.x - a.x * v.z + turn.w * v.y, a.x * v.y - a.y * v.x + turn.w * v.z)
  return vec3(v.x + 2 * (a.y * c.z - a.z * c.y), v.y + 2 * (a.z * c.x - a.x * c.z), v.z + 2 * (a.x * c.y - a.y * c.x))
}
/** The snowman as he stands: his three middles from his foot, how large they are, and how he bends. In units. */
const manPose = () => {
  const man = recall(MAN)
  const look = recall(MAN_LOOK)
  const lean = recall(MAN_LEAN)
  const foot = manAt(man)
  const r = vec3(recall(MAN_SIZE).xyz * nearness(foot.y))
  const age = look.w
  const leaves = man.w > 1.5 ? man.z : 0
  const jumps = look.z === 3 && age < 1.5
  const t = clamp((age - 0.22) / 0.58, 0, 1)
  const hop = (jumps ? 112 * t * (1 - t) : 0) + (leaves > 1.3 ? abs(sin((leaves - 1.3) * 7.4)) * 9 : 0) - 190 * square(max(leaves - 4, 0))
  const tall = 1 + lean.z + (jumps ? 0.13 * hop * 0.02 - 0.12 * sin(PI * clamp(age / 0.22, 0, 1)) - 0.17 * exp(-square((age - 0.88) / 0.1)) : 0)
  const bows = look.z === 2 ? smoothstep(0.3, 0.8, age) * smoothstep(2.3, 1.7, age) : leaves > 0 ? smoothstep(0.2, 0.5, leaves) * smoothstep(1.3, 0.9, leaves) : 0
  const throws = look.z === 4 ? -0.16 * smoothstep(0, 0.5, age) * smoothstep(0.95, 0.75, age) + 0.2 * smoothstep(0.75, 0.95, age) * smoothstep(1.7, 1.1, age) : 0
  const bend = lean.x + throws + 0.012 * sin(time * 0.9)
  const c0 = vec2(0, 0.9 * r.x * tall + hop)
  const c1 = vec2(c0 + turned(vec2(0, 0.84 * (r.x + r.y) * tall), -bend))
  const c2 = vec2(c1 + turned(vec2(0, 0.84 * (r.y + r.z) * tall), -bend * 1.7))
  return { foot, r, c0, c1, c2, bend, tall, bows, yaw: look.x + 0.18 * throws, nod: look.y - 0.3 * bows, act: look.z, age }
}
/** A direction on his head, turned the way he looks. */
const facing = (d: vec3, yaw: number, nod: number) => {
  const y = d.y * cos(nod) + d.z * sin(nod)
  const z = d.z * cos(nod) - d.y * sin(nod)
  return vec3(d.x * cos(yaw) + z * sin(yaw), y, z * cos(yaw) - d.x * sin(yaw))
}
// What is drawn, from the back to the front.
const N_LAMP = 5
const N_BALLS = 7
const N_BODY = 11
const N_ARMS = 12
const N_CHEST = 14
const N_COALS = 15
const N_HEAD = 18
const N_FACE = 19
const N_SCARF = 26
const N_NOSE = 27
const N_HAT = 28
const N_FRONT = 29
const N_ERMINE = 33
const N_ROBIN = 34
const NEARS = 36
// How each is painted.
const AS_SHADE = 0
const AS_BALL = 1
const AS_COAL = 2
const AS_CARROT = 3
const AS_GEAR = 4
const AS_CORD = 5
const AS_ROBIN = 6
const AS_ERMINE = 7
/** Where his things lie before he is there: hat, scarf, carrot, two twigs, coal. In units. */
const HAT_LIES = vec2(46, 94)
const SCARF_LIES = vec2(24, 60)
const CARROT_LIES = vec2(84, 58)
const COAL_LIES = vec2(101, 53)
const TWIG_LIES = vec2(14, 82)

const nears = shapes(
  { count: 4, instances: NEARS, cover: 0.125, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const c = cornerOf(vertex)
    const man = recall(MAN)
    const isThere = man.w > 0.5
    const pose = manPose()
    const foot = pointsAt(pose.foot)
    // What each comes to: a place in points, how far it reaches in units, its turn, how to paint it, and more.
    let at = vec2(0)
    let half = vec2(0)
    let angle = 0
    let kind = -1
    let aux = 0
    let b = vec4(0)
    const rise = isThere ? 1 : smoothstep(0, 1.6, man.z)
    // His things: how far each has flown to him (0 to 1), from where to where, over what height.
    const since = isThere ? (man.w > 1.5 ? 99 : man.z / 0.6 - 0.58) : -9
    const fitted = (order: number) => smoothstep(0, 1, since - order * 0.35)
    let e = -1
    let lies = vec2(0)
    let on = vec2(0)
    let arc = 0
    let more = vec2(0)

    if (n < N_LAMP - 0.5) {
      const place = n < 3.5 ? recall(BALL + min(n, 3)) : vec4(pose.foot, 0, isThere ? recall(MAN_SIZE).x : 0)
      const isOn = n < 3.5 && recall(BALL_WAY + min(n, 3)).w > -0.5
      const r = seen(place)
      const high = exp(-place.z / 90)
      if (place.w > 1 && !isOn) {
        kind = AS_SHADE
        const long = n > 3.5 ? 2.5 : 1.2
        at = vec2(pointsAt(place.xy) + vec2(r * (0.45 * long - 0.2) + place.z * 0.5, r * 0.2 * long) * k)
        half = vec2(r * (0.6 + 0.6 * long), r * (0.27 + 0.16 * long))
        angle = 0.2
        aux = 0.66 * high
        b = vec4(high, 0.34, 0, 0)
      }
    } else if (n < N_BALLS - 0.5) {
      const spot = pointsAt(vec2(lampNow().xy))
      const swing = recall(LAMP_SWING).x
      const isCord = n < N_LAMP + 0.5
      kind = isCord ? AS_CORD : AS_GEAR
      half = isCord ? vec2(1.6, 11) : vec2(30)
      at = isCord ? vec2(spot + turned(vec2(0, 36.5), swing) * k) : spot
      angle = swing
      aux = 2
    } else if (n < N_BODY - 0.5 || (n > N_FRONT - 0.5 && n < N_ERMINE - 0.5)) {
      // Balls: those behind the snowman first, and of these the farthest first.
      const isFront = n > N_FRONT - 0.5
      const rank = isFront ? n - N_FRONT : n - N_BALLS
      const border = isThere ? man.y : 72
      let which = -1
      for (let j = 0; j < 4; j++) {
        const its = recall(BALL + j)
        let ahead = 0
        for (let l = 0; l < 4; l++) {
          const other = recall(BALL + l)
          ahead += other.w > 0.5 && abs(l - j) > 0.5 && other.y * 1000 - other.z + l * 0.01 > its.y * 1000 - its.z + j * 0.01 ? 1 : 0
        }
        if (its.w > 0.5 && ahead === rank && (isFront ? its.y <= border : its.y > border)) {
          which = j
        }
      }
      if (which > -0.5) {
        const its = recall(BALL + which)
        const how = recall(BALL_HOW + which)
        const way = recall(BALL_WAY + which)
        const r = seen(its)
        // One that lies about long rocks now and then.
        const rests = way.w < -0.5 && how.w < 0.5 && its.w > 14 ? smoothstep(4, 6, how.z) : 0
        const beat = fract(time / 9) * 9
        const rocks = rests * exp(-beat * 2.2) * sin(beat * 11) * 3
        let above = 0
        for (let j = 0; j < 4; j++) {
          above = max(above, recall(BALL + j).w > 0.5 && recall(BALL_WAY + j).w === which ? 1 : 0)
        }
        kind = AS_BALL
        aux = which
        at = vec2(pointsAt(middle(its)) + vec2(rocks * k, abs(rocks) * 0.3 * k))
        half = vec2(r * 1.06 * (1 - how.x * 0.4), r * 1.06 * (1 + how.x * 0.5))
        b = vec4(above, way.w > -0.5 ? 0.9 : exp(-its.z / 12), r, 0)
      }
    } else if (n < N_BODY + 0.5 || n === N_CHEST || n === N_HEAD) {
      const part = n < N_BODY + 0.5 ? 0 : n < N_CHEST + 0.5 ? 1 : 2
      const r = pose.r[part]!
      if (isThere) {
        kind = AS_BALL
        aux = 4 + part
        at = vec2(foot + (part < 0.5 ? pose.c0 : part < 1.5 ? pose.c1 : pose.c2) * k)
        half = vec2(r * 1.06 * (1.5 - 0.5 * pose.tall), r * 1.06 * (0.5 + 0.5 * pose.tall))
        angle = -pose.bend * (part < 1.5 ? part : 1.7)
        b = vec4(part < 1.5 ? 1 : 0, 0.9, r, 0)
      }
    } else if (n < N_ARMS + 1.5) {
      // His arms: the right one, as you see it, waves, tips the hat, and throws.
      const side = n < N_ARMS + 0.5 ? -1 : 1
      e = fitted(side > 0 ? 7 : 5)
      const age = pose.age
      let lifts = 0.12 + 0.03 * sin(time * 1.1 + side)
      if (side > 0) {
        const isWave = pose.act === 1
        const isThrow = pose.act === 4
        lifts += isWave ? smoothstep(0, 0.35, age) * smoothstep(2.7, 2.2, age) * (0.72 + 0.32 * sin(age * 9)) : 0
        lifts += 1.05 * pose.bows
        lifts += isThrow ? 1.5 * smoothstep(0.1, 0.6, age) * smoothstep(0.98, 0.8, age) - 0.5 * smoothstep(0.8, 0.98, age) * smoothstep(1.7, 1.2, age) : 0
      } else {
        lifts += pose.act === 3 ? 0.9 * smoothstep(0.1, 0.4, age) * smoothstep(1.4, 1, age) : 0
      }
      const reach = mix(33, 0.97 * pose.r.y, e)
      const turn1 = mix(side > 0 ? 1.32 : 1.02, lifts - pose.bend * side, e)
      on = vec2(pose.c1 + turned(vec2(side * 0.72 * pose.r.y, 0.3 * pose.r.y), -pose.bend))
      lies = vec2(TWIG_LIES.x + side * 6, TWIG_LIES.y + side * 5 - 60 * (1 - rise))
      arc = 46
      more = vec2(turned(vec2(0.97, 0.3), turn1) * vec2(side * reach, reach))
      kind = AS_GEAR
      half = vec2(reach * side, reach)
      angle = turn1 * side
      aux = 3
      b = vec4(0, 0, 0, mix(1, 0, smoothstep(0, 0.2, e)))
    } else if (n < N_HEAD - 0.5 || (n > N_FACE - 0.5 && n < N_SCARF - 0.5)) {
      // Coal: three buttons, two eyes, a mouth of five.
      const j = n < N_HEAD - 0.5 ? n - N_COALS : n - N_FACE + 3
      const isButton = j < 2.5
      const isEye = j > 2.5 && j < 4.5
      const m = j - 7
      const smile = 0.03 + 0.02 * smoothstep(0.5, 0.2, abs(pose.age - 1))
      const d0 = isButton ? vec3(0, 0.52 - 0.4 * j, 1) : isEye ? vec3((j - 3.5) * 0.66, 0.25, 0.92) : vec3(m * 0.165, -0.34 + smile * m * m, 0.9)
      const d = facing(normalize(d0), isButton ? pose.yaw * 0.3 : pose.yaw, isButton ? 0 : pose.nod)
      const r = isButton ? pose.r.y : pose.r.z
      const c1 = isButton ? pose.c1 : pose.c2
      e = fitted(isButton || isEye ? j : 2.5 + j * 0.4)
      const wide = isButton ? 0.115 * r : isEye ? 0.165 * r : 0.075 * r
      // Even an eye of coal blinks now and then.
      const blink = isEye && e > 0.99 ? 1 - 0.85 * exp(-square((fract(time / 4.7) * 4.7 - 2) / 0.07)) : 1
      lies = vec2(COAL_LIES.x + 30 * hash(j * 3.1), COAL_LIES.y + 18 * hash(j * 5.3))
      on = vec2(c1 + turned(vec2(d.xy * r * 0.985), -pose.bend * 1.4))
      arc = 30 + 8 * j
      half = vec2(vec2(mix(1, 0.45 + 0.55 * d.z, e), blink) * mix(3.1 * rise, wide, e) * 1.6)
      kind = d.z < 0.1 && e > 0.9 ? -1 : AS_COAL
      aux = j
      angle = j * 1.3 * (isEye ? 0 : 1)
    } else if (n < N_SCARF + 0.5) {
      e = fitted(8)
      const reach = mix(27, 1.42 * pose.r.z, e)
      on = vec2(pose.c2 - turned(vec2(0, pose.r.z * 0.96), -pose.bend * 1.5) - vec2(0, 0.45 * reach))
      lies = vec2(SCARF_LIES)
      arc = 60
      kind = AS_GEAR
      aux = 1
      half = vec2(reach, reach * mix(0.62, 1, e) * rise)
      angle = mix(0.5, -pose.bend + 0.02 * sin(time * 1.3) + 0.12 * wind(), e)
    } else if (n < N_NOSE + 0.5) {
      e = fitted(6)
      const d = facing(vec3(0, -0.02, 1), pose.yaw, pose.nod)
      const long = mix(24, pose.r.z * 0.98, e)
      on = vec2(pose.c2 + d.xy * pose.r.z * 0.9)
      lies = vec2(CARROT_LIES)
      arc = 74
      // On the snow it lies on its side; on him it points where he looks.
      const go = vec2(mix(vec2(-20, 5), d.xy * long, e))
      const flat = max(length(go), 0.01)
      const thick = mix(4.6, pose.r.z * 0.19, e)
      kind = AS_CARROT
      more = vec2(go * 0.5)
      half = vec2(flat * 0.5 + thick * 1.15, thick * 1.15 * rise)
      angle = atan(go.y, go.x)
      aux = flat
      b = vec4(thick, 0, 0, 1 - e)
    } else if (n < N_HAT + 0.5) {
      e = fitted(10)
      const reach = mix(33, 1.5 * pose.r.z, e)
      on = vec2(pose.c2 + turned(vec2(pose.r.z * (0.1 * sin(pose.yaw) + 0.5 * pose.bows), pose.r.z * (1.5 + 0.3 * max(pose.nod, 0) + 0.7 * pose.bows)), -pose.bend * 1.7))
      kind = AS_GEAR
      half = vec2(reach, reach * mix(1, rise, 1 - e))
      lies = vec2(HAT_LIES)
      arc = 90
      angle = mix(0.42, -0.1 - pose.bend * 1.7 - 0.1 * sin(pose.yaw) - 0.75 * pose.bows, e) + 3.1 * sin(e * PI) * (1 - e)
      aux = 0
      b = vec4(0, 0, 0, 1 - e)
    } else if (n < N_ERMINE + 0.5) {
      const its = recall(ERMINE)
      const up = smoothstep(0, 0.45, its.z) * smoothstep(11.5, 11.15, its.z)
      const near = nearness(its.y)
      if (up > 0.01) {
        kind = AS_ERMINE
        half = vec2(27 * near)
        at = vec2(pointsAt(its.xy) + vec2(0, 17 * near) * k)
        aux = up
        const hand = recall(HAND)
        const calmly = smoothstep(5, 7, hand.z)
        b = vec4(mix(clamp((its.x - hand.x) / 200, -1, 1), sin(time * 0.6) * 0.8, calmly), mix(clamp((hand.y - its.y) / 200, -1, 1), 0.1, calmly), 0, 0)
      }
    } else if (n < N_ROBIN + 0.5) {
      const its = recall(ROBIN)
      const from = perch(its.x)
      const to = perch(its.y)
      const t = clamp(its.z / 1.3, 0, 1)
      const e = t * t * (3 - 2 * t)
      const flies = t < 1 ? 1 : 0
      const spot = vec2(mix(from, to, e) + vec2(0, 60 * sin(e * PI)))
      const hop = flies > 0.5 ? 0 : 5 * max(sin(clamp(fract(its.z / 6.3) * 14, 0, PI)), 0) * step(1, its.z / 6.3)
      const looks = flies > 0.5 ? from.x - to.x : hash(floor(its.z / 6.3 + 0.1) * 3.7 + its.w) - 0.5
      kind = AS_ROBIN
      half = vec2(13 * (looks < 0 ? -1 : 1), 13)
      at = vec2(pointsAt(spot) + vec2(0, 9.5 + hop) * k)
      angle = flies > 0.5 ? 0.35 * cos(e * PI) * (looks < 0 ? -1 : 1) : 0
      aux = flies
      b = vec4(0.5 + 0.5 * sin(time * 40), hash(floor(time * 0.9) + 5) - 0.5, 0, 0)
    } else {
      // The snowball he throws, right at the glass.
      const t = clamp((pose.age - 0.88) / (THROWN - 0.88), 0, 1)
      if (isThere && pose.act === 4 && pose.age > 0.3 && t < 1) {
        const hand = vec2(foot + (pose.c1 + vec2(pose.r.y * (1.2 + 0.5 * t), pose.r.y * (1.75 - 0.5 * smoothstep(0.6, 0.88, pose.age)))) * k)
        kind = AS_BALL
        aux = 5
        const r = mix(6 * smoothstep(0.3, 0.6, pose.age), 27, t * t)
        at = vec2(mix(hand, pointsAt(splatPlace()), t) + vec2(0, 60 * t * (1 - t)) * k)
        half = vec2(r * 1.06)
        b = vec4(0, 0, r, 0)
      }
    }
    if (e > -0.5) {
      at = vec2(mix(pointsAt(lies), foot + on * k, e) + (more + vec2(0, sin(e * PI) * arc)) * k)
    }
    const spot = vec2(at + turned(vec2(c * half * k), angle))
    return { at: onScreen(spot), a: vec4(c, kind, aux), b: vec4(b.xyz, kind === AS_GEAR ? angle : b.w), hide: kind < 0 || shown() < 0.01 }
  },
  s => {
    const c = vec2(s.a.xy)
    const kind = s.a.z
    const aux = s.a.w
    const at = unitsAt(vec2(s.point))
    const lamp = lampNow()
    const look = recall(MAN_LOOK)
    // Of each spot: what it is made of, what it shines by itself, which way it faces, how far it stands out, how open
    // it lies, how softly light goes round it, how solid it is. Then all are lit the same way.
    let stuff = vec3(0)
    let glows = vec3(0)
    let n = vec3(0, 0, 1)
    let out = 20
    let open = 1
    let soft = 0.2
    let solid = 0
    // A ball: which way it faces there, and which part of it that is, as it has turned.
    const q = vec2(c * 1.06)
    const far = length(q)
    const n0 = vec3(q, sqrt(max(1 - far * far, 0)))
    const half1 = vec2(look.y * -0.5, look.x * 0.5)
    const turn = aux < 3.5 ? recall(BALL_TURN + clamp(aux, 0, 3)) : aux < 5.5 ? normalize(vec4(0.3, 0.2 + aux * 0.4, 0.1, 0.7)) : vec4(sin(half1.x) * cos(half1.y), cos(half1.x) * sin(half1.y), 0, cos(half1.x) * cos(half1.y))
    const o = unturned(turn, n0)
    // All that is rough takes its grain from here.
    const isBall = abs(kind - AS_BALL) < 0.5
    const g0 = grain.sample(isBall ? vec2(o.yz * 0.16 + 0.1) : kind < AS_GEAR + 0.5 ? vec2(c * 0.21 + aux * 0.3) : kind < AS_ROBIN + 0.5 ? vec2(c * vec2(0.1, 0.16) + 0.3) : vec2(c * vec2(0.11, 0.05) + 0.6), 0)
    if (kind < AS_SHADE + 0.5) {
      solid = max(smoothstep(1, 0.1, length(c)) * aux, 0.85 * s.b.x * exp(-square((c.x + s.b.y) / 0.3) - square((c.y + 0.3) / 0.26)))
      glows = vec3(0.0026, 0.0072, 0.0165)
    } else if (kind < AS_BALL + 0.5) {
      const r = s.b.z
      const w0 = vec3(o * o * o * o)
      const w = vec3(w0 / (w0.x + w0.y + w0.z + 0.0001))
      const g1 = grain.sample(vec2(o.zx * 0.16 + 0.4), 0)
      const g2 = grain.sample(vec2(o.xy * 0.16 + 0.7), 0)
      const mixed = vec4(g0 * w.x + g1 * w.y + g2 * w.z)
      // Pressed snow: lumps, with small crumbs on them.
      const high = mixed.x * 0.6 + mixed.y * 0.38
      const pixels = (r * scale()) / s.px
      const slope = vec2(clamp(vec2(dx(high), dy(high)) * pixels, -4, 4))
      n = normalize(vec3(n0.xy - slope * 0.2, n0.z + 0.12))
      solid = smoothstep(0, 1.6 / max(pixels, 1), 0.985 + 0.1 * (high - 0.47) - far)
      open = clamp((1 - 0.72 * s.b.x * smoothstep(0.42, 0.95, q.y)) * (1 - 0.78 * s.b.y * smoothstep(-0.25, -0.98, q.y)) * (0.78 + 0.5 * (high - 0.44)), 0, 1.1)
      soft = 0.16
      out = n0.z * r
      const crystal = max(max(g0.w * step(0.7, w.x), g1.w * step(0.7, w.y)), g2.w * step(0.7, w.z))
      stuff = vec3(0.92 + 1.2 * smoothstep(0.988, 1, crystal) * square(sin(time * 0.9 + crystal * 3000)))
      // Moonlight goes a little way into snow: its shaded side is blue, not black.
      glows = vec3(vec3(0.006, 0.018, 0.046) * smoothstep(-0.7, 0.3, dot(n0, MOONWARD)) * open)
    } else if (kind < AS_COAL + 0.5) {
      // A lump of coal. In his eyes there is a gleam.
      const e = vec2(c * 1.6)
      const way = atan(e.y, e.x)
      const round1 = length(e) * (1 + 0.05 * sin(way * 3 + aux * 2) + 0.03 * sin(way * 5 + aux))
      const body = smoothstep(1.06, 0.84, round1)
      solid = max(body, 0.28 * smoothstep(1.4, 0.9, round1))
      stuff = vec3(0.02 * body)
      glows = vec3(vec3(0.003, 0.004, 0.0058) * (1.2 + e.y) + MOON * (abs(aux - 3.5) < 0.6 ? 1.1 : 0.16) * smoothstep(0.4, 0.12, length(vec2(e.x + 0.3, e.y - 0.36))))
    } else if (kind < AS_CARROT + 0.5) {
      const thick = s.b.x
      const x = c.x * (aux * 0.5 + thick * 1.15) + aux * 0.5
      const t = clamp(x / max(aux, 0.01), 0, 1)
      const off = vec2(vec2(x - aux * t, c.y * thick * 1.15) / (thick * (1 - 0.82 * t)))
      const d = length(off)
      n = vec3(turned(off, -atan(dy(c).x, dx(c).x)), sqrt(max(1 - d * d, 0)))
      solid = smoothstep(1.05, 0.93, d)
      stuff = vec3(vec3(1.2, 0.29, 0.032) * (0.82 + 0.18 * sin(x * 2.3 + 2 * sin(x * 0.9))))
      glows = vec3(0.02, 0.0035, 0)
      soft = 0.35
    } else if (kind < AS_GEAR + 0.5) {
      const raw = gear.sample(vec2((aux + c.x * 0.5 + 0.5) / 4, c.y * 0.5 + 0.5), max(log(length(vec2(dx(c).x, dy(c).x)) * 96) * 1.44 + 0.45, 0))
      solid = clamp(raw.w / 0.8, 0, 1)
      const its = vec4(raw.xy, raw.z / max(solid, 0.05), raw.w)
      const flip = dx(c).x * cos(s.b.w) + dy(c).x * sin(s.b.w) < 0 ? -1 : 1
      n = vec3(turned(vec2(its.x * flip, its.y), s.b.w), sqrt(max(1 - dot(its.xy, its.xy), 0.02)))
      open = raw.w > 0.8 ? raw.w * 5 - 4 : 0.7
      soft = 0.14
      // Felt with a red band, red and white wool, dark metal, bark: and on them snow.
      const isSnow = aux < 0.5 ? smoothstep(0.55, 0.8, its.z) : aux < 1.5 ? 0 : aux < 2.5 ? smoothstep(0.2, 0.45, its.z) : smoothstep(0.35, 0.7, its.z)
      const rough = 0.6 + 0.8 * g0.y
      const cloth =
        aux < 0.5 ? vec3(mix(vec3(0.021, 0.022, 0.03) * rough, vec3(0.34, 0.021, 0.026), smoothstep(0.2, 0.4, its.z)))
        : aux < 1.5 ? vec3(mix(vec3(0.42, 0.022, 0.03), vec3(0.6, 0.55, 0.5), its.z) * rough)
        : aux < 2.5 ? vec3(0.05, 0.055, 0.065) : vec3(vec3(0.055, 0.036, 0.024) * rough)
      stuff = vec3(mix(cloth, vec3(0.88), isSnow))
      if (aux > 1.5 && aux < 2.5) {
        // A flame behind glass. The metal shines where it is near.
        const isGlass = smoothstep(0.75, 0.95, its.z)
        const f = vec2((c.x - 0.03 * sin(time * 3.1) * smoothstep(-0.4, 0.1, c.y)) / (0.075 * smoothstep(0.24, -0.28, c.y) + 0.012), (c.y + 0.22) / 0.21)
        const around = exp(-square(c.x / 0.24) - square((c.y + 0.16) / 0.3))
        stuff = vec3(stuff * (1 - isGlass))
        glows = vec3(mix(AMBER * 0.12 * around, vec3(1, 0.5, 0.15) * (0.065 + 0.54 * around) + vec3(1.08, 0.76, 0.36) * exp(-dot(f, f) * 1.1), isGlass) * lamp.z)
      }
    } else if (kind < AS_CORD + 0.5) {
      solid = smoothstep(1, 0.4, abs(c.x)) * 0.9
      glows = vec3(0.004, 0.005, 0.007)
    } else if (kind < AS_ROBIN + 0.5) {
      const flies = aux
      const skull = vec2(c - vec2(0.2 + 0.05 * s.b.y, 0.33))
      const body = bulge(c, vec2(-0.08, -0.14), vec2(0.52, 0.45))
      const head = bulge(skull, vec2(0), vec2(0.34, 0.31))
      const round1 = max(body, head)
      const m = head > body ? vec2(skull / 0.33) : vec2((c - vec2(-0.08, -0.14)) / vec2(0.52, 0.45))
      const tail = beside(c, vec2(-0.42, -0.26), vec2(-0.95, -0.44 + 0.1 * flies))
      const beak = beside(skull, vec2(0.28, 0.03), vec2(0.5, 0.01))
      const leg = beside(vec2(abs(c.x - 0.04), c.y), vec2(0.09, -0.5), vec2(0.07, -0.86))
      // The wing: folded at its side, or beating.
      const w = turned(vec2(c - vec2(0.05, 0.02)), 0.32 - 1.2 * flies * (s.b.x * 1.3 - 0.5))
      const wing = bulge(w, vec2(-0.36, -0.1), vec2(0.46 + 0.12 * flies, 0.2))
      solid = max(smoothstep(0, 0.16, max(round1, wing * 0.8)), max(smoothstep(0.09, 0.05, tail), max(smoothstep(0.06, 0.03, beak + 0.03 * smoothstep(0.5, 0.7, c.x)), smoothstep(0.035, 0.015, leg) * (1 - flies))))
      n = normalize(vec3(clamp(m, -0.95, 0.95) * vec2(dx(c).x < 0 ? -1 : 1, 1), 0.7))
      const red = smoothstep(0.1, -0.12, length(vec2((c.x - 0.36) / 0.36, (c.y - 0.1) / 0.52)) - 1 + 0.2 * (g0.z - 0.5))
      const belly = smoothstep(0.05, 0.3, bulge(c, vec2(0.02, -0.52), vec2(0.42, 0.26)) + 0.2 * (g0.z - 0.5))
      stuff = vec3(mix(mix(vec3(0.17, 0.13, 0.085), vec3(0.8, 0.2, 0.027), red), vec3(0.66, 0.66, 0.63), belly * (1 - red * 0.6)) * (0.7 + 0.6 * g0.y))
      if (wing > 0.05) {
        stuff = vec3(vec3(0.11, 0.086, 0.06) * (0.6 + 0.6 * smoothstep(0.1, 0.5, abs(fract(w.y * 11 + w.x * 2.4) - 0.5) * 2)))
      } else if (round1 < 0) {
        stuff = vec3(0.065, 0.052, 0.04)
      }
      stuff = vec3(stuff * smoothstep(0.045, 0.062, length(vec2(skull - vec2(0.11, 0.07)))))
      glows = vec3(0.25 * smoothstep(0.024, 0.01, length(vec2(skull - vec2(0.13, 0.09)))))
      soft = 0.3
    } else {
      // It stands in its hole up to the chest, and looks at you.
      const e = vec2(c.x, c.y + (1 - aux) * 1.5)
      const turnTo = s.b.x
      const face = vec2(e - vec2(0.1 * turnTo, 0.36))
      const neck = beside(e, vec2(0, -1), vec2(0.04 * turnTo, 0.26))
      const wide = 0.19 + 0.17 * smoothstep(0.15, -0.85, e.y)
      const skull = bulge(face, vec2(0), vec2(0.3, 0.25))
      const muzzle = bulge(face, vec2(0.13 * turnTo, -0.1 + 0.05 * s.b.y), vec2(0.17, 0.13))
      const ears = bulge(vec2(abs(face.x), face.y), vec2(0.2, 0.2), vec2(0.1, 0.1))
      const m = skull > 0 ? vec2(face / 0.28) : vec2((e.x - 0.04 * turnTo) / wide, 0.1)
      // The snow it has pushed up, in front of it.
      const heap = -0.62 + 0.06 * sin(c.x * 7) + 0.04 * sin(c.x * 17) - 0.36 * c.x * c.x
      const isSnow = smoothstep(heap + 0.03, heap - 0.03, c.y) * smoothstep(-1, -0.72, c.y) * smoothstep(1, 0.5, abs(c.x))
      const eyes1 = vec2(face - vec2(0.1 * turnTo, 0.02 + 0.04 * s.b.y))
      const dark = max(smoothstep(0.06, 0.035, length(vec2(abs(eyes1.x) - 0.12, eyes1.y))), smoothstep(0.055, 0.03, length(vec2(face - vec2(0.18 * turnTo, -0.09 + 0.06 * s.b.y)))))
      n = normalize(vec3(mix(vec3(clamp(m, -0.95, 0.95), 0.65 + 0.5 * max(muzzle, 0)), vec3(sin(c.x * 9) * 0.3 - 0.3, 1, 0.5), isSnow)))
      stuff = vec3(mix(vec3(0.84, 0.84, 0.8) * (0.72 + 0.5 * g0.z) * (1 - dark), vec3(0.9), isSnow))
      glows = vec3(0.2 * (1 - isSnow) * smoothstep(0.022, 0.008, length(vec2(abs(eyes1.x + 0.014) - 0.12, eyes1.y - 0.018))))
      open = 0.5 + 0.5 * smoothstep(-0.7, 0, e.y)
      soft = 0.3
      solid = max(smoothstep(0, 0.1, max(max(1 - square(neck / wide), skull), max(muzzle, ears))) * smoothstep(heap - 0.1, heap, c.y), isSnow)
    }
    // Whoever slides over the edge to the pond goes behind the snow.
    const man = recall(MAN)
    if (man.w > 1.5 && man.z > 3.9 && kind > AS_SHADE + 0.5 && kind < AS_GEAR + 0.5 && abs(at.x - man.x - 74) < 90) {
      solid *= smoothstep(-1, 1, at.y - crestAt(at.x))
    }
    return painted(vec3(stuff * lightOn(lamp, n, at, out, open, soft) + glows), solid * shown(), words(vec2(s.point)))
  },
)

// ── What is farther off ──
// The cabin with a cat at its window, smoke, snowmen on skates, a sleigh in the sky every few minutes, a shooting star.
/** Where a skater glides, in units: he comes over the edge of the snow, and then goes round. */
const skates = (i: number, t: number) => {
  const man = recall(MAN)
  const round1 = vec2(345 + 150 * sin(t * 0.17 + i * 2.4 + 4.6) + 30 * sin(t * 0.41 + i), 284 + 19 * sin(t * 0.23 + i * 1.7))
  return vec2(mix(vec2(man.x + 74, 214), round1, smoothstep(0, 5, t)))
}
// Three reindeer, piece by piece (from where to where), the sleigh, who drives it, the reins, and a red nose.
const DEER = [vec4(-5, 0, 5, 0.6), vec4(5, 1, 10, 7), vec4(10, 7, 14, 6), vec4(5, -1, 7, -9), vec4(-5, -1, -7, -9), vec4(9, 8, 6, 14), vec4(7, 11, 10, 14)]
const DEER_WIDE = [2.7, 1.3, 1.1, 0.6, 0.6, 0.4, 0.4]
const SLEIGH = [vec4(-52, 0, -34, 0), vec4(-54, 3, -56, 9), vec4(-58, -7, -30, -7), vec4(-30, -7, -25, -2), vec4(-46, 6, -46, 9), vec4(-46, 13, -46, 14), vec4(-47, 17, -44, 16), vec4(-32, 4, 64, 4), vec4(78, 7.5, 78, 7.6)]
const SLEIGH_WIDE = [4, 1.6, 0.6, 0.6, 3.6, 2, 0.9, 0.25, 0.8]
const PIECES = 30
const N_SKATES = 2
const N_SLEIGH = N_SKATES + SKATERS
const fars = shapes(
  { count: 4, instances: N_SLEIGH + PIECES + 1, cover: 0.075, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const c = cornerOf(vertex)
    const stands = hutPlace()
    let at = vec2(0)
    let half = vec2(0)
    let angle = 0
    let b = vec4(0)
    let isGone = false
    let shade = 0
    if (n < 0.5) {
      at = pointsAt(vec2(stands.x + HUT.z - HUT.x * 0.5, stands.y - HUT.w + HUT.y * 0.5))
      half = vec2(HUT.xy * 0.5)
    } else if (n < 1.5) {
      half = vec2(48, 100)
      at = pointsAt(vec2(stands.x + 18.5 - 34, stands.y + 100 + 112))
      b = vec4(wind(), recall(HOME).z, 0, 0)
    } else if (n < N_SLEIGH - 0.5) {
      const i = n - N_SKATES
      const its = recall(SKATER + i)
      const here = skates(i, its.x)
      const next = skates(i, its.x + 0.1)
      const tall = 0.3 * (EYE - here.y)
      isGone = its.x <= 0
      half = vec2(tall * 0.78)
      at = vec2(pointsAt(here) + vec2(0, tall * 0.27) * k)
      b = vec4(clamp((here.x - next.x) * 0.6, -1, 1), its.x, i, 0)
      angle = b.x * -0.16
    } else if (n < N_SLEIGH + PIECES - 0.5) {
      const t = (mod(time + 172, 230) - 8) / 26
      isGone = t < 0 || t > 1
      const i = n - N_SLEIGH
      const j = min(floor((i + 0.5) / 7), 3)
      const piece = i - j * 7
      const isDeer = j < 2.5
      const its = isDeer ? DEER[min(piece, 6)]! : SLEIGH[piece]!
      const from = vec2(its.xy + (isDeer ? vec2(64 - j * 27, 1.5 + 1.5 * sin(time * 5 + j * 2)) : vec2(0)))
      const go = vec2(its.zw - its.xy + vec2(isDeer && abs(piece - 3.5) < 1 ? 3.4 * sin(time * 7 + j * 2.1) * (piece < 3.5 ? 1 : -1) : 0, 0))
      const tilt = 0.24 * cos(t * 2.8)
      const wide = isDeer ? DEER_WIDE[min(piece, 6)]! : SLEIGH_WIDE[piece]!
      // The sleigh and who drives it are red, all else is grey in the moonlight.
      shade = isDeer || (piece > 1.5 && piece < 3.5) || piece > 5.5 ? 0.14 : 0.34
      b = vec4(length(go) * 0.5, wide, from.y + go.y * 0.5, i > PIECES - 1.5 ? 1 : 0)
      half = vec2(b.x + wide + 0.8, wide + 0.8)
      at = vec2(vec2(mix(-0.08, 1.08, t) * size.x, eyes() + (size.y - eyes()) * (0.42 + 0.22 * sin(t * 2.8))) + turned(vec2(from + go * 0.5), tilt) * k)
      angle = tilt + atan(go.y, go.x)
    } else {
      const turn1 = floor(time / 43)
      const t = (mod(time, 43) - 12 - 20 * hash(turn1)) / 0.9
      isGone = t < 0 || t > 1
      const sky = size.y - eyes()
      const from = vec2((0.1 + 0.8 * hash(turn1 + 5)) * size.x, eyes() + sky * (0.78 + 0.2 * hash(turn1 + 9)))
      angle = -0.35 - 0.4 * hash(turn1 + 2)
      half = vec2((0.14 * sky * smoothstep(0, 0.4, t)) / k, 1.6)
      at = vec2(from + turned(vec2(0.44 * sky * t, 0), angle))
      b = vec4(sin(t * PI), 0, 0, 0)
    }
    const spot = vec2(at + turned(vec2(c * half * k), angle))
    return { at: onScreen(spot), a: vec4(c, n, shade), b, hide: isGone || shown() < 0.01 }
  },
  s => {
    const c = vec2(s.a.xy)
    const n = s.a.z
    const at = unitsAt(vec2(s.point))
    const behind = words(vec2(s.point))
    let color = vec3(0)
    let solid = 0
    // Smoke: it widens as it climbs, and leans with the wind.
    const v = c.y * 0.5 + 0.5
    const wide = 0.05 + 0.55 * pow(v, 0.8)
    const x1 = (c.x + 0.7 - 0.62 * pow(v, 1.3) - 0.09 * sin(v * 7 - time * 0.5) - s.b.x * 0.7 * v) / wide
    const g0 = grain.sample(n < 0.5 ? vec2(c * vec2(0.36, 0.3)) : vec2(x1 * 0.11 + 0.3, v * 0.42 - time * 0.022), 0)
    if (n < 0.5) {
      const own = hut.sample(vec2(c * 0.5 + 0.5), 0)
      const home = recall(HOME)
      const tint = vec3(mix(vec3(1), vec3(1.25, 0.95, 0.7), own.z))
      const warm = own.y * own.y * (0.9 + 0.05 * sin(time * 1.7) + 0.04 * sin(time * 4.3) + 0.8 * home.y)
      // A cat sits at the window and turns its head. When you knock, it is gone for a while.
      const q = vec2(c.x * HUT.x * 0.5 + HUT.x * 0.5 - HUT.z + 4.6, c.y * HUT.y * 0.5 + HUT.y * 0.5 - HUT.w - 14.6)
      const looks = clamp((recall(HAND).x - at.x) * -0.01, -1, 1)
      const head = vec2(q.x - looks * 0.8, q.y - 5.6)
      const ears = vec2(abs(abs(head.x) - 1.25), head.y - 1.9)
      const cat = max(max(1 - square(q.x / 2.7) - square((q.y - 1) / 4.2), 1 - square(head.x / 2.1) - square(head.y / 1.8)), step(ears.x * 1.5 + ears.y, 1.2) * step(-0.8, ears.y))
      // Someone comes to the window instead, and looks who is there.
      const up = q.y + 13 - 13 * smoothstep(0.9, 1.5, home.z) * smoothstep(5.6, 5, home.z)
      const who = max(1 - square((q.x + looks) / 2.6) - square((up - 6.6) / 3.1), 1 - square(q.x / 5.4) - square((up + 1) / 4.6))
      const sits = max(smoothstep(0, 0.25, cat) * smoothstep(6, 9, home.z), smoothstep(0, 0.2, who)) * step(0.4, own.y)
      color = vec3(MOON * tint * own.x * own.x * (0.86 + 0.34 * g0.y) * 0.98 + AMBER * tint * warm * 0.42 * (1 - 0.96 * sits))
      solid = own.w
    } else if (n < 1.5) {
      const puffs = g0.x * 0.7 + grain.sample(vec2(x1 * 0.3 - v * 0.2, v * 1.1 - time * 0.05), 0).x * 0.5
      const puff = exp(-square((v - s.b.y * 0.13) / 0.09)) * smoothstep(9, 2, s.b.y)
      solid = smoothstep(1, 0.1, abs(x1)) * smoothstep(0.3, 0.78, puffs + 0.25 * puff) * smoothstep(0, 0.04, v) * pow(1 - v, 1.1) * (0.75 + 0.25 * puff)
      color = vec3(vec3(0.062, 0.1, 0.165) * (0.5 + 0.8 * smoothstep(0.6, -0.6, x1)) + AMBER * 0.05 * exp(-v * 16))
    } else if (n < N_SLEIGH - 0.5) {
      // A snowman on skates, and below him his image in the ice.
      const isBelow = c.y < -0.35
      const y = abs(c.y + 0.35) / 1.3
      const x = c.x * 0.6
      const spin = s.b.x
      const base = bulge(vec2(x, y), vec2(0, 0.2), vec2(0.2, 0.2))
      const chest = bulge(vec2(x, y), vec2(0, 0.47), vec2(0.15, 0.15))
      const head = bulge(vec2(x, y), vec2(0, 0.69), vec2(0.11, 0.11))
      const hat = step(abs(x), y > 0.8 ? 0.085 : 0.15) * step(0.775, y) * step(y, 0.95)
      // His scarf flies out behind him.
      const tail = -x * (spin < 0 ? -1 : 1)
      const scarf = step(abs(y - 0.6 + 0.04 * sin(x * 26 + time * 9) * smoothstep(0.08, 0.3, tail)), 0.028) * step(-0.12, tail) * step(tail, 0.12 + 0.24 * abs(spin))
      const arms = min(beside(vec2(abs(x), y), vec2(0.12, 0.5), vec2(0.36, 0.6 + 0.1 * sin(s.b.y * 1.7 + s.b.z))), 1)
      const body = max(base, max(chest, head))
      const m = head > 0 ? vec2(x / 0.11, (y - 0.69) / 0.11) : chest > 0 ? vec2(x / 0.15, (y - 0.47) / 0.15) : vec2(x / 0.2, (y - 0.2) / 0.2)
      const light = lightOn(vec3(0), normalize(vec3(clamp(m, -1, 1), 0.7)), at, 0, 0.8, 0.2)
      color = vec3(mix(vec3(light * 0.9), vec3(0.006, 0.007, 0.01), max(hat, smoothstep(0.03, 0.015, arms))))
      color = vec3(mix(color, vec3(0.09, 0.006, 0.01), scarf))
      solid = max(max(smoothstep(0, 0.15, body), hat), max(scarf, smoothstep(0.035, 0.015, arms))) * (isBelow ? 0.3 * smoothstep(0.75, 0.1, y) : 1)
    } else if (n < N_SLEIGH + PIECES - 0.5) {
      const wide = s.b.y
      solid = smoothstep(0.6, -0.6, length(vec2(max(abs(c.x) * (s.b.x + wide + 0.8) - s.b.x, 0), c.y * (wide + 0.8))) - wide)
      color = vec3(s.a.w * (0.5 + 0.8 * smoothstep(-6, 8, s.b.z)) * vec3(1, 0.13 + 0.87 * step(s.a.w, 0.2), 0.12 + 1.38 * step(s.a.w, 0.2)) + vec3(1.4, 0.16, 0.04) * s.b.w)
    } else {
      const light = s.b.x * smoothstep(-1, 0.96, c.x) * smoothstep(1, 0.96, c.x) * smoothstep(1, 0, abs(c.y)) * 0.6 * shown()
      return vec4(vec3(vec3(0.75, 0.88, 1) * light * (1 - 0.7 * behind)), 0)
    }
    return painted(color, solid * shown(), behind)
  },
)

// ── The frost on the glass ──
/** How far the frost reaches from the window's top right corner, in units. */
const FROST = 390
/** One frond, `along` its stem and `off` to a side: its barbs, the thin ice between them, and when it grew (0 to 1). */
const frond = (along: number, off: number, long: number, wide: number, seed: number) => {
  const a = abs(off)
  const root = along - a * 0.5 - a * a * 0.0028
  const step1 = 9.5
  const j = floor(root / step1)
  const own = hash(j * 1.7 + (off < 0 ? 31 : 0) + seed)
  const e = (root / step1 - j - 0.5) * step1 * 0.89 + 1.4 * sin(a * 0.13 + own * 9)
  const t = a * 1.12
  const reach = min((long - root) * 0.6, wide * smoothstep(-6, 40, root)) * (0.55 + 0.6 * own) * step(0, root)
  const stem = exp(-square(off / (0.5 + 1.1 * clamp(1 - along / long, 0, 1)))) * step(0, along) * step(along, long)
  const inside = smoothstep(reach + 1, reach - 1, t)
  const barb = exp(-square(e / (0.42 + 0.55 * clamp(1 - t / max(reach, 1), 0, 1)))) * inside
  const b = abs(e)
  const twig = t - b * 0.62
  const f = (fract(twig / 3.4) - 0.5) * 3.4
  const fine = exp(-square(f / 0.55)) * inside * step(b, (reach - twig) * 0.62) * 0.62
  // Toward their tips the ice between them thins out.
  return vec3(max(stem, max(barb * 0.85, fine)), max(inside * (0.3 + 0.7 * exp(-b * 0.6)) * smoothstep(1, 0.25, t / max(reach, 1)), stem), (max(root, 0) + t * 0.7) / 430)
}
const STEMS = 12
// The fronds, the thin ice around them, when each spot freezes (0 first), how its crystals lie.
const frost = buffer({ size: [704, 704], once: true }, p => {
  const at = vec2(p.uv * FROST)
  const rough = grain.sample(vec2(at / 300), 0)
  const bent = vec2(at + (rough.xy - 0.47) * vec2(26, 22))
  let line = 0
  let film = 0
  let when = 1
  let lies = 0
  for (let i = 0; i < STEMS; i++) {
    // They start at the right edge and at the top, and curl as they grow.
    const own = hash(i * 3.3 + 0.9)
    const other = hash(i * 5.7 + 2.1)
    const isTop = i > 6.5
    const n = isTop ? i - 7 : i
    const from = isTop ? vec2(26 + 62 * n + 22 * own, -4) : vec2(-4, 8 + 56 * n + 22 * own)
    const turn = isTop ? 1.2 - 0.09 * n + 0.6 * (other - 0.4) : 0.42 + 0.06 * n - 0.6 * (other - 0.4)
    const curl = (isTop ? 1 : -1) * (0.0012 + 0.0042 * own) * (other > 0.72 ? -1 : 1)
    const long = (240 - 24 * n) * (0.62 + 0.55 * other)
    const middle1 = vec2(from + vec2(-sin(turn), cos(turn)) / curl)
    const v = vec2(bent - middle1)
    const r = abs(1 / curl)
    const w = vec2(from - middle1)
    const cross = w.x * v.y - w.y * v.x
    const along = r * atan(cross * (curl < 0 ? -1 : 1), dot(w, v))
    const its = frond(along, length(v) - r, long, 30 + 34 * own, i * 13.1)
    if (its.x > line) {
      line = its.x
      lies = own
    }
    film = max(film, its.y)
    when = min(when, its.y > 0.05 ? its.z * 0.8 + 0.12 * other : 1)
  }
  // Close to the frame the glass is white all over.
  const close = exp(-min(at.x, at.y) / (15 + 26 * rough.x)) * smoothstep(370, 130, max(at.x, at.y)) + exp(-length(at) / 74)
  const grit = 0.55 + 0.9 * (rough.y - 0.3)
  film = clamp(film * (0.42 + 0.5 * grit) * 0.7 + close * grit, 0, 1)
  when = min(when, 1 - 0.9 * clamp(close * 1.4, 0, 1))
  const fades = smoothstep(FROST, FROST - 70, max(at.x, at.y))
  return vec4(line * fades, film * fades, when, lies)
})
/** In a narrow window the frost keeps more to its corner. */
const frostWide = () => FROST * clamp(size.x / 1250, 0.66, 1)
/** Flowers of frost, and the snowball that burst on the glass. */
const glass = shapes(
  { count: 4, instances: 2 + FLOWERS, cover: 0.2, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const c = cornerOf(vertex)
    const isFlower = n > 0.5 && n < FLOWERS + 0.5
    const its = recall(isFlower ? FLOWER + n - 1 : SPLAT)
    const isCorner = n < 0.5
    const half = isCorner ? frostWide() / 2 : isFlower ? 50 : 62
    const slides = isFlower || isCorner ? 0 : 46 * square(max(its.z - 1, 0) * 0.34)
    const at = isCorner ? vec2(size - frostWide() * 0.5 * k) : vec2(pointsAt(its.xy) - vec2(0, slides * k))
    const spot = vec2(at + c * half * k)
    return { at: onScreen(spot), a: vec4(c, n, its.z), b: vec4(its.w, slides, 0, 0), hide: shown() < 0.01 || (!isCorner && its.z > (isFlower ? 26 : 8)) }
  },
  s => {
    const c = vec2(s.a.xy)
    const n = s.a.z
    const age = s.a.w
    const k = scale()
    const melted = touch.sample(s.uv, 0)
    const behind = words(vec2(s.point))
    let line = 0
    let film = 0
    let lies = 0.3
    let ridge = 0
    if (n < 0.5) {
      const own = frost.sample(vec2(0.5 - c * 0.5), 0)
      // It grows from nothing after another theme, else on from what the still picture has of it.
      const grown = 1.2 * mix(0.6 - 0.6 * rises, 1, smoothstep(0, 7, time - 0.4)) * mix(1, shown(), 0.6)
      // Warmth takes the thin ice first, the stems last. A finger takes all, and leaves a ridge beside its line.
      const warm = melted.x * 1.05
      const there = smoothstep(own.z, own.z + 0.2, grown)
      const wiped = smoothstep(0.46, 0.53, melted.y)
      line = own.x * there * smoothstep(1.02, 0.7, warm + 0.35 * (1 - own.x)) * (1 - wiped)
      film = own.y * there * smoothstep(0.62, 0.12, warm - 0.3 * own.y) * (1 - wiped)
      ridge = smoothstep(0.36, 0.45, melted.y) * (1 - wiped) * own.y * there
      lies = own.w
    } else if (n < FLOWERS + 0.5) {
      // A star of ice: six arms, each of them a frond.
      const far = length(c) * 50
      const turn = atan(c.y, c.x) + s.b.x
      const a = ((fract((turn * 3) / PI + 0.5) - 0.5) * PI) / 3
      const its = frond(far * cos(a), far * sin(a), 47, 24, 3 + s.b.x)
      const here = smoothstep(far - 8, far, 60 * (1 - exp(-age * 1.1))) * smoothstep(26, 14, age + far * 0.1)
      line = its.x * here
      film = its.y * here * 0.2
    } else {
      // Snow sticks to the glass, slides down and melts.
      const grit = grain.sample(vec2(c * 0.21 + 0.3), 0)
      const rays = grain.sample(vec2(atan(c.y, c.x) / (2 * PI), 0.3), 0)
      const spread = (0.24 + 0.2 * smoothstep(0, 0.1, age)) * (1 + 1.1 * (rays.x - 0.45)) - 0.05 * max(age - 1.5, 0)
      const out = length(c) - spread
      const heap = max(smoothstep(0.08, -0.1, out - 0.75 * (grit.y - 0.5) - 0.55 * (grit.x - 0.47)), smoothstep(0.6, 0.7, grain.sample(vec2(c * 0.5 + 0.7), 0).y) * smoothstep(0.5, 0.12, out))
      const solid = heap * smoothstep(8, 6, age) * shown()
      const lean = vec2(dx(grit.y), dy(grit.y)) * 9
      const light = lightOn(lampNow(), normalize(vec3(clamp(lean, -0.8, 0.8) + c * 0.3, 0.8)), unitsAt(vec2(s.point)), 60, 0.62 + 0.5 * grit.y, 0.2)
      return painted(vec3(light * 0.8), solid, behind)
    }
    // Ice scatters the light of the moon and of the sky behind it. Its crystals flash as you move.
    const up = (s.point.y - eyes()) / (size.y - eyes())
    const sky = vec3(glow.sample(vec2(s.uv.x, up), 1).rgb)
    const hand = recall(HAND)
    const glint = pow(0.5 + 0.5 * sin(lies * 40 + (s.point.x * 0.021 + s.point.y * 0.017) / k + hand.x * 0.02 + time * 0.12), 6)
    const bright = line * (0.55 + 1.1 * glint) + film * 0.26 + ridge * 0.6
    const color = vec3(vec3(0.085, 0.145, 0.235) * bright + sky * (film * 0.45 + line * 0.25))
    const solid = clamp(film * 0.4 + line * 0.42 + ridge * 0.3, 0, 0.9) * shown()
    return vec4(vec3(sqrt(calm(color, behind)) * min(shown(), 1) * smoothstep(0, 0.02, bright)), solid)
  },
)

// ── Falling snow ──
// Flakes that fall, puffs of powder, and what slides off the boughs of the fir.
const FALLING = 230
const EACH_PUFF = 20
const FLAKES = FALLING + PUFFS * EACH_PUFF
/** In a small window there are fewer of all. */
const isSpare = (i: number) => fract(i * 0.618) > clamp((size.x * size.y) / 1300000, 0.35, 1)
/** A flake: how near it is (0 far), whether it is out of focus, how wide, how fast it falls. */
const flake = (i: number) => {
  const depth = i < FALLING - 0.5 ? i / FALLING : 0.25 + 0.45 * hash(i + 0.7)
  const close = smoothstep(0.955, 1, depth)
  return vec4(depth, close, 1 + 3.3 * depth * depth + 8 * close, 12 + 36 * depth + 34 * close + 9 * hash(i + 11.3))
}
// Its place and way, in points; then how long it still lies or lives, and how flat it lies.
const flakes: Buffer = buffer({ size: [FLAKES, 2], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const s = tick()
  const me = flake(i)
  const motion = kept(flakes.at(vec2(i, 0)))
  const more = kept(flakes.at(vec2(i, 1)))
  let at = first ? vec2(vec2(hash(i + 3.1), hash(i + 5.7)) * (size + 80) - 40) : vec2(motion.xy)
  let way = vec2(motion.zw)
  let left = more.x
  let rest = more.y
  const beat = time * (0.5 + 0.9 * hash(i + 31.1)) + i * 2.4
  const sway = 5 + 13 * hash(i + 23.9)
  const blows = -(8 + 7 * sin(time * 0.13)) * (0.4 + 1.2 * me.x) + 300 * wind() * (0.4 + 0.6 * me.x)
  const air = vec2(blows + sway * cos(beat) + 0.4 * sway * cos(beat * 2.7 + 1), -me.w * (0.86 + 0.2 * sin(beat * 1.3)))
  way = vec2(mix(way, air, 1 - exp(-s * 1.5)))
  for (const q of pointers) {
    if (real(q.at, q.was)) {
      // Your hand drags the air along that it passes through.
      const path = vec2((q.at - q.was) * step(0.0001, q.age))
      const far = length(path)
      const from = vec2(at - q.was - path * clamp(dot(vec2(at - q.was), path) / max(far * far, 0.01), 0, 1))
      const gap = length(from)
      const pace = min(far / max(s, 0.004), 1300)
      way = vec2(mix(way, (path / max(far, 0.01)) * pace * 0.34 + (from / max(gap, 1)) * pace * 0.2, exp((-gap * gap) / 14000) * smoothstep(30, 260, pace) * (1 - exp(-s * 9))))
      if (q.down > 0.5 && q.age <= 0) {
        const out = vec2(at - q.at)
        const reach = max(length(out), 1)
        way = vec2(way + (out / reach) * mix(260, 120, q.over) * exp((-reach * reach) / 30000))
      }
    }
  }
  const slot = i - FALLING
  if (slot > -0.5) {
    // Powder, thrown up where a ball bursts or someone jumps.
    const puff = recall(PUFF + min(floor((slot + 0.5) / EACH_PUFF), PUFFS - 1))
    const isNew = puff.w > 0 && puff.z <= 0
    const aim = hash(i + time) * 2 * PI
    const force = (24 + 5.2 * puff.w) * hash(i + time * 1.7)
    if (isNew) {
      at = vec2(pointsAt(puff.xy) + vec2(cos(aim), sin(aim)) * puff.w * 0.5 * hash(i + time * 0.9))
      way = vec2(cos(aim) * force, sin(aim) * force * 0.7 + 2.4 * puff.w)
    }
    left = isNew ? 1.3 + 1.3 * hash(i * 2.2) : max(left - s, 0)
    return kept(p.cell.y < 0.5 ? vec4(at + way * s, clamp(way, -1500, 1500)) : vec4(left, 0, 0, 0))
  }
  const box = prompt()
  const floorY = box.w * size.y + 0.5
  const isOver = at.x > box.x * size.x + 14 && at.x < box.z * size.x - 14
  if (left > 0) {
    // It lies on the prompt box until it melts, or the wind takes it.
    left -= s
    rest = mix(rest, 1, 1 - exp(-s * 6))
    at = vec2(at.x, mix(at.y, floorY, 1 - exp(-s * 14)))
    if (!isOver || length(way) > 110) {
      left = -1
    } else if (left <= 0) {
      at = vec2(size.x * hash(i + time * 0.7), size.y + 20)
      left = 0
      rest = 0
    }
  } else {
    const before = at.y
    at = vec2(at + way * s)
    rest *= exp(-s * 5)
    if (left > -0.5 && isOver && before > floorY && at.y <= floorY && me.y < 0.01 && me.x > 0.35) {
      at = vec2(at.x, floorY)
      left = 5 + 6 * hash(i + time)
    }
    if (at.y < -30) {
      at = vec2(size.x * (hash(i + time * 0.7) * 1.15 - 0.02), size.y + 12 + 30 * hash(i + time))
      way = air
      left = 0
    }
    at = vec2(at.x < -40 ? size.x + 36 : at.x > size.x + 40 ? -36 : at.x, at.y)
  }
  return kept(p.cell.y < 0.5 ? vec4(at, clamp(way, -1500, 1500)) : vec4(left, rest, 0, 0))
})
// Stars, and snow so far off that each flake is a dot.
const STARS = 230
const dots = shapes(
  { count: 1, instances: STARS + 480, cover: 0.03, draw: 'points' },
  (vertex, i) => {
    const k = scale()
    const a = hash(i + 3.9)
    const b = hash(i * 1.3 + 8.3)
    const c = hash(i + 0.3)
    const isStar = i < STARS - 0.5
    const pace = 9 + 15 * c
    const span = vec2(size + 40)
    const at = isStar
      ? vec2(a * size.x, mix(eyes() + 50 * k, size.y, b))
      : vec2(mod(a * span.x - time * pace * 0.35 + 7 * sin(time * (0.3 + 0.5 * b) + i), span.x) - 20, mod(b * span.y - time * pace, span.y) - 20)
    const clear = shown() * (1 - 0.6 * words(at))
    if (isStar) {
      const behind = land.sample(landUv(at), 0).w * step(at.y, eyes() + (LAND.y - EYE - 1) * k)
      const light = glow.sample(vec2(a, (at.y - eyes()) / (size.y - eyes())), 0)
      const bright = ((0.09 + 0.8 * square(c * c)) * (0.8 + 0.2 * sin(time * (0.7 + b) + i))) / (1 + 9 * (light.y + light.z))
      return { at: onScreen(at), size: clamp(((1 + 1.5 * c * c * c) * k * 1.7) / px, 1, 9), a: vec4(bright * clear, c, 0, 0), hide: behind > 0.3 || isSpare(i) }
    }
    return { at: onScreen(at), size: clamp(((0.75 + 0.95 * c) * k * 2.4) / px, 1, 12), a: vec4(clear * (0.12 + 0.2 * c), 0, 0, 0), hide: isSpare(i) }
  },
  s => {
    const cover = smoothstep(1, 0.1, length(vec2(s.coord * 2 - 1))) * s.a.x
    return vec4(vec3(vec3(mix(0.7, 0.98, s.a.y), 0.84, 1) * cover), cover * 0.6)
  },
)
const snow = shapes(
  { count: 4, instances: BOUGHS + FLAKES + 1, cover: 0.12, draw: 'strip' },
  (vertex, n) => {
    const k = scale()
    const c = cornerOf(vertex)
    if (n < BOUGHS - 0.5) {
      // Snow that has slid off a bough: a clump that comes apart in powder as it falls.
      const its = mind.at(vec2(n, 0))
      const t = its.w
      const end = boughEnd(boughAt(n))
      const wide = (10 + 14 * smoothstep(0, 0.9, t) + 4 * hash(n)) * min(k, 1)
      const at = vec2(pointsAt(vec2(end.x - 26 * wind() * t, end.y)) - vec2(0, (30 * t + 190 * t * t) * k))
      return { at: onScreen(vec2(at + c * vec2(wide * 0.72, wide * (0.8 + 0.4 * smoothstep(0, 0.6, t))))), a: vec4(c, 0.85 * smoothstep(0, 0.06, t) * smoothstep(1.15, 0.3, t) * shown(), 2), b: vec4(hash(n + 1.7), hash(n + 4.4), t, 0), hide: t > 1.15 || shown() < 0.01 }
    }
    const i = n - BOUGHS
    const isHaze = i > FLAKES - 0.5
    const lamp = lampNow()
    const motion = flakes.at(vec2(i, 0))
    const middle1 = isHaze ? pointsAt(lamp.xy) : vec2(motion.xy)
    const behind = words(middle1)
    if (isHaze) {
      // The haze of light around the lamp.
      return { at: onScreen(vec2(middle1 + c * 100 * k)), a: vec4(c, lamp.z * shown(), 3), b: vec4(behind, 0, 0, 0), hide: shown() < 0.01 }
    }
    const me = flake(i)
    const more = flakes.at(vec2(i, 1))
    const isPowder = i > FALLING - 0.5
    // One that lies on the box melts away before it goes.
    const fade = isPowder ? smoothstep(0, 1.1, more.x) : mix(1, smoothstep(0, 1.6, more.x), step(0.001, more.x))
    const wide = me.z * k * (isPowder ? 1.9 : 1.45)
    const turn = i * 2.4 + time * (hash(i + 2.2) - 0.5) * 1.6 * (1 - more.y)
    const spot = turned(c, turn)
    // Near ones are a little drawn out by their speed.
    const run = vec2(motion.zw * 0.006 * (1 - more.y))
    const at = vec2(motion.xy + vec2(0, more.y * me.z * 0.4) + spot * wide + run * dot(spot, run) / max(length(run), 0.2))
    const from = vec2(unitsAt(middle1) - lamp.xy)
    const seen1 = shown() * fade * mix(1, 0.4, behind) * mix(0.4 + 0.3 * me.x, 0.26, me.y)
    return { at: onScreen(at), a: vec4(c, seen1, me.y), b: vec4(hash(i + 1.7), hash(i + 4.4), me.x, exp(-dot(from, from) / 5200)), hide: (!isPowder && isSpare(i)) || seen1 < 0.004 }
  },
  s => {
    const c = vec2(s.a.xy)
    const r = length(c)
    if (s.a.w > 2.5) {
      const near = smoothstep(1, 0.6, r)
      return vec4(vec3(sqrt(calm(vec3(AMBER * (0.085 * exp(-r * 8) + 0.028 * exp(-r * 3)) * near * s.a.z), s.b.x)) * 0.8 * near), 0)
    }
    const isFall = s.a.w > 1.5
    // A flake is a loose clump with a ragged edge.
    const rough = grain.sample(vec2(c * (isFall ? 0.2 : 0.13) + s.b.xy * 7.3 + (isFall ? vec2(0, s.b.z * 0.16) : vec2(0))), 0)
    const clump = smoothstep(0.86, 0.12, r + (rough.x - 0.5) * 1.9) * (0.7 + 0.9 * (rough.y - 0.35))
    const soft = exp(-r * r * 3.4) * smoothstep(1, 0.8, r)
    const powder = smoothstep(1, 0.2, r) * smoothstep(0.42 + 0.12 * s.b.z, 0.72, rough.x * 0.6 + rough.y * 0.5)
    const cover = clamp(isFall ? powder : mix(clump, soft, s.a.w), 0, 1) * s.a.z
    const tint = isFall ? vec3(0.3, 0.4, 0.56) : vec3(mix(vec3(0.7, 0.82, 1), vec3(1, 0.72, 0.42), s.b.w * 0.85))
    return vec4(vec3(tint * cover), cover)
  },
)

// ── The whole picture ──
const back = picture(() => vec4(0.05, 0.08, 0.14, 1))
const upper = shapes(
  { count: 4, cover: 0.72, draw: 'strip' },
  vertex => ({ at: vec2(mod(vertex, 2) * 2 - 1, mix(((eyes() - 34 * scale()) / size.y) * 2 - 1, 1, floor(vertex / 2))) }),
  s => {
    const at = vec2(s.point)
    const shore = land.sample(landUv(at))
    const up = (at.y - eyes()) / (size.y - eyes())
    const light = vec3(glow.sample(vec2(s.uv.x, up), 1).rgb)
    const sky = vec3(mix(vec3(0.0105, 0.0285, 0.062), vec3(0.0018, 0.0048, 0.0155), smoothstep(0, 0.8, sqrt(max(up, 0)))))
    const cover = shore.w * step(at.y, eyes() + (LAND.y - EYE - 1) * scale())
    const ground2 = vec3(MOON * shore.x * shore.x * 0.34 + (DUSK * 0.8 + light * 0.04) * shore.y * shore.y)
    const color = vec3(mix(sky + light * 0.42, mix(ground2, vec3(0.0105, 0.0285, 0.062) + light * 0.1, shore.z), cover))
    return vec4(vec3(painted(color, 1, words(at)).rgb + speckled(s.pixel)), 1)
  },
)
const lower = shapes(
  { count: 4, cover: 0.42, draw: 'strip' },
  vertex => ({ at: vec2(mod(vertex, 2) * 2 - 1, mix(-1, ((eyes() - 33 * scale()) / size.y) * 2 - 1, floor(vertex / 2))), a: vec4(lampNow(), recall(HOME).y), b: recall(HAND) }),
  s => {
    const at = vec2(s.point)
    const k = scale()
    const lie = ground.sample(groundUv(at))
    const below = (eyes() - at.y) / (size.y - eyes())
    let color = vec3(0)
    if (lie.w < 0.45) {
      // Ice mirrors the sky, dulled by the snow on it.
      const light = vec3(glow.sample(vec2(s.uv.x, below * 1.5 + 0.02), 1).rgb)
      const mirrored = vec3(vec3(0.0048, 0.0135, 0.031) + light * 0.26)
      const dull = vec3(MOON * 0.2 + DUSK * 0.9 + light * 0.05)
      const lies = clamp(1 - lie.x * 2, 0, 1)
      color = vec3(mix(mirrored * (0.15 + 0.85 * lie.z), dull, lies * 0.72) + vec3(0.02, 0.045, 0.075) * clamp(lie.y * 2 - 1, 0, 1))
    } else {
      const here = unitsAt(at)
      const place = onSnow(at)
      // Where something has rolled, the snow is pressed down, until new snow fills the track.
      const track = touch.sample(s.uv, 0)
      const deep = track.z
      const lean = vec2(lie.xy * 2 - 1 + clamp(track.xy * 1.5, -0.7, 0.7))
      const n = vec3(lean.x, sqrt(max(1 - dot(lean, lean), 0.05)), lean.y)
      const near = place.z
      const open = clamp(lie.w * 2 - 1, 0.24, 1) * (1 - 0.42 * deep)
      const moonlit = clamp(dot(n, MOONWARD) * 1.7 - 0.38, 0, 1.4) * lie.z
      const to = vec3(place.x + (s.a.x - (size.x * 0.5) / k) / 0.92, 165, place.y - 890)
      const away = dot(to, to)
      const lamp = max((-to.x * n.x + to.y * n.y - to.z * n.z) / sqrt(away) * 0.7 + 0.3 * n.y, 0) * s.a.z * (4300 / (away + 9000)) * smoothstep(130000, 12000, away)
      // Light falls out of the cabin's windows.
      const home = hutPlace()
      const door = 0.055 * exp(-square((here.x - home.x - 6) / 74) - square((here.y - home.y + 9) / 10)) * (1 + s.a.w)
      // Crystals that catch the light, more of them near your hand.
      const spot = vec2(place.xy / vec2(4.2, 8))
      const own = fract(sin(dot(floor(spot), vec2(12.9898, 78.233))) * 43758.5453)
      const glint = smoothstep(0.984, 1, own) * smoothstep(0.45, 0.05, length(vec2(fract(spot) - 0.5))) * square(sin(time * 0.8 + own * 5000)) * smoothstep(0.45, 0.9, near) * (0.7 + 3 * s.b.w * exp(-(square(here.x - s.b.x) + square((here.y - s.b.y) * 1.6)) / 5000))
      color = vec3(MOON * (moonlit * 0.3 + glint * 0.8) + DUSK * (0.36 + 0.5 * n.y) * open + (AMBER * door * open + vec3(0.96, 0.67, 0.4) * lamp * (open + glint * 3)) * shown())
    }
    return vec4(vec3(painted(color, 1, words(at)).rgb + speckled(s.pixel)), 1)
  },
)
export default shader({ fps: 30, passes: [grain, peaks, land, ground, mould, boughs, hut, gear, frost, mind, touch, flakes, glow, curtains, back, upper, dots, lower, fars, firs, nears, snow, glass] })
