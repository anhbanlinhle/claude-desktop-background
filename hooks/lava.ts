// The inside of a volcano at night. You stand on the shore of a lake of lava. Across it stands a wall of
// basalt columns, half lost in red haze. On the right lava pours over a ledge into the lake, on the left a
// dragon sleeps by a fire: rock at first sight, until the pointer comes near. The lava lights all of it,
// from below. Fire and smoke are a real flow of air, which the pointer stirs.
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
import type { Buffer } from 'claude-code/shader'

// `awake` drops to 0 when another theme is picked. `rises` is 1 in a scene that takes over from
// another one. The app holds the old scene still for a good second while it loads the new one, so
// all but the dark rock melts away first: still rock doesn't look stuck.
const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the dark rock, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3), so this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
/** Smooth noise, 0 to 1, that comes round again after `wide` (and `high`, going up). */
const noise = (x: number, y: number, wide: number, high = wide) => {
  const ix = floor(x)
  const iy = floor(y)
  const ux = smoothstep(0, 1, x - ix)
  const uy = smoothstep(0, 1, y - iy)
  const x0 = mod(ix, wide)
  const x1 = mod(ix + 1, wide)
  const y0 = mod(iy, high) * 57.31
  const y1 = mod(iy + 1, high) * 57.31
  return mix(mix(hash(x0 + y0), hash(x1 + y0), ux), mix(hash(x0 + y1), hash(x1 + y1), ux), uy)
}
const square = (x: number) => x * x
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

/** A point measured from the window's bottom right corner, in units that grow a little with the window. */
const fromFoot = (x: number, y: number) => vec2(size.x - x * scale(), y * scale())
/** A point measured from the window's top right corner. */
const fromCorner = (x: number, y: number) => vec2(size.x - x * scale(), size.y - y * scale())
/** How far from the left, past the app's side panel. A phone has none. */
const fromLeft = (x: number) => 262 * smoothstep(520, 820, size.x) + x * scale()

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
  // A phone is all words: there the scene may shine through a little more.
  return all * all * mix(0.6, 1, smoothstep(420, 760, size.x))
}

/**
 * Hold a color back where `behind` is 1 (behind words): what is dark stays as it is, and nothing gets
 * too bright to read on. The more it is held back the redder it gets, as cooling lava does: orange that is only darkened is brown.
 */
const calm = (color: vec3, behind: number) => {
  const over = (behind * dot(color, vec3(0.2126, 0.7152, 0.0722))) / 0.066
  const left = 1 / sqrt(1 + over * over)
  return vec3(color * left * vec3(1.12 - 0.12 * left, 0.1 + 0.9 * left * left, 0.05 + 0.95 * left * left * left))
}

// ── The place ───────────────────────────────────────────────────────────────
// Everything is measured in units that grow a little with the window: from its right edge, and up from its foot.
/** How high up the lake ends at the far wall, and where it would end if there were no wall. */
const SHORE = 236
const VANISH = 300
/** How much of the lake a step back takes in: more is flatter. */
const DEEP = 760
/** Where the fall lands: from the right edge, and up. */
const LANDS = vec2(122, 172)
/** How far below the window's top edge its ledge is, and where its middle leaves it. */
const LEDGE = 128
const LIP = 98
const lipHigh = () => min(size.y / scale() - LEDGE, 1150)
/** The middle of the fall at this height, from the right edge. */
const fallAt = (y: number) => LANDS.x - (LANDS.x - LIP) * exp(-max(lipHigh() - y, 0) / 170)

/**
 * How high up the two ledges are that the lava falls on, `across` units right of its middle. Both are broken in
 * two: one half lies higher than the other, so the lava widens now on this side, now on that.
 */
const ledge = (i: number, across: number) => {
  const part = i < 0.5 ? mix(0.37, 0.27, smoothstep(-3, 9, across)) : mix(0.59, 0.7, smoothstep(-10, 2, across))
  return mix(lipHigh(), LANDS.y, part) - 0.005 * across * across
}

/** Where a point of the lake lies when seen from above: to the right, and away from you. */
const onLake = (x: number, y: number) => {
  const far = VANISH / (VANISH - min(y, SHORE + 10))
  return vec2(-(x - 620) * far, DEEP * far)
}
/** A point of the window in those units, from the right edge and up. */
const inPlace = (at: vec2) => vec2((size.x - at.x) / scale(), at.y / scale())

/** And back: a point of the window, from its place. */
const inWindow = (x: number, y: number) => vec2(size.x - x * scale(), y * scale())

/** What glows at a heat from 0 to 1: black, dull red, lava red, orange, and only at the very top yellow. */
const hot = (heat: number) => {
  const a = clamp(heat, 0, 1)
  const b = a * a
  return vec3(min(4.2 * b * a, 1), 0.55 * b * b, 0.17 * b * b * b)
}
/** A quad from `low` to `high` (both in points), as two triangles. */
const quad = (vertex: number, low: vec2, high: vec2) => {
  const c = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : 0, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : 0)
  return vec2(mix(low, high, c))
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
    long += part * noise(p.uv.x * wide * 8, p.uv.y * wide + o * 7 + 2, wide * 8, wide)
    part *= 0.5
    wide *= 2
  }
  return vec4(broad, fine, long, hash(p.cell.x + p.cell.y * 57.31))
})


// ── The cavern, drawn once ──────────────────────────────────────────────────
type Pipe = { face: vec3; mid: number; across: number; chip: number; part: number }
/**
 * Basalt columns, each `wide` or so: which way the face at x, y looks (to the right, up), then how much
 * light it takes in (below 0: how deep a crack it is instead). `mid` is where the middle of its column
 * is, `across` how far across that x is, 0 to 1, and `part` 1 on its right face. `rough` and `fine` are noise.
 */
const pipes = (x: number, y: number, wide: number, own: number, rough: vec4, fine: vec4): Pipe => {
  // None stands quite straight, and neighbours lean alike. Thick ones and thin ones stand in groups.
  const c0 = (x + wide * (0.62 * sin(y / 470 + x / 900 + own * 2.3) + 0.2 * sin(y / 170 + x / 260 + own * 5.1))) / wide
  const c = c0 + 0.44 * sin(c0 * 0.83 + own * 1.9) + 0.19 * sin(c0 * 2.17 + own * 4.4)
  const border = (i: number) => i + 0.5 * (hash(i + own * 31) - 0.5)
  let i = floor(c)
  i = c < border(i) ? i - 1 : c > border(i + 1) ? i + 1 : i
  const from = border(i)
  const to = border(i + 1)
  const t = (c - from) / (to - from)
  const mine = hash(i * 1.7 + own * 13)
  // They break across at uneven heights, and no two pieces sit quite alike.
  const tall = wide * (1.5 + 3.6 * fract(mine * 7.3))
  const v = y / tall + mine * 9 + (rough.x - 0.5) * 0.16 + (t - 0.5) * 0.3 * (fract(mine * 3.9) - 0.5)
  const piece = hash(floor(v) * 3.1 + i * 17.3 + own * 5)
  // Two or three of the six sides show, with a worn edge between them.
  const two = step(0.52, fract(mine * 11.3))
  const slip = 0.1 * (piece - 0.5) + (rough.y - 0.5) * 0.1
  const a = mix(0.14 + 0.26 * mine, -0.5, two) + slip
  const b = mix(0.64 + 0.22 * fract(mine * 5.7), 0.3 + 0.4 * fract(mine * 5.7), two) + slip * 0.8
  let nx = mix(-0.85, mix((mine - 0.5) * 0.5, -0.58, two), smoothstep(a - 0.025, a + 0.025, t))
  nx = mix(nx, mix(0.86, 0.7, two), smoothstep(b - 0.025, b + 0.025, t)) + (piece - 0.5) * 0.3 + (fine.x - 0.5) * 0.4
  const ny = (fract(piece * 7.7) - 0.5) * 0.4 + (fine.y - 0.5) * 1.1 + (rough.y - 0.5) * 0.7
  // How far it is to the next column and to the next break, in units.
  const side = min(t, 1 - t) * (to - from) * wide
  const joint = min(fract(v), 1 - fract(v)) * tall
  const chip = (rough.y - 0.42) * wide * 0.2
  const crack = max(smoothstep(0.05 * wide + 0.6, 0.2, side + chip), 0.62 * smoothstep(0.028 * wide + 0.6, 0.2, joint + chip) * step(0.3, fract(piece * 3.7)))
  // A neighbour that stands out more keeps light away.
  const before = hash((i - 1) * 1.7 + own * 13) - mine
  const after = hash((i + 1) * 1.7 + own * 13) - mine
  const open = (1 - 0.85 * max(before, 0) * smoothstep(0.7, 0, t)) * (1 - 1.05 * max(after, 0) * smoothstep(0.3, 1, t))
  const tone = (0.35 + 0.65 * piece) * open * (0.35 + 0.65 * smoothstep(0, 0.16 * wide, side)) * (0.35 + 1.3 * fine.y)
  return { face: vec3(clamp(nx, -0.95, 0.95), clamp(ny, -0.9, 0.9), crack > 0.35 ? -crack : tone * (1 - crack)), mid: (i + 0.5) * wide, across: t, chip: rough.y - 0.5, part: smoothstep(b - 0.03, b + 0.03, t) }
}

// Which way the rock looks (to the right, up), how much light it takes in (below 0: a crack), and how much
// haze lies before it: under 0.2 for all that stands in front of the lake, 0 for what stands before the dragon too.
// The first three go from -1 to 1, packed into 0 to 1.
const rock = buffer({ once: true, scale: 1 }, p => {
  const q = inPlace(p.point)
  const right = -q.x
  const left = (p.point.x - fromLeft(0)) / scale()
  const wide = (size.x - fromLeft(0)) / scale()
  const high = size.y / scale()
  const lip = lipHigh()
  const rough = grain.sample(vec2(q.x / 230, q.y / 230), 0)
  const fine = grain.sample(vec2(q.x / 64, q.y / 64), 0)
  const broad = (n: number, at: number) => grain.sample(vec2(n / 2900 + at, at * 3.7), 0).x
  // Such walls cooled in fans: the higher up, the more their columns lean, now this way, now that.
  const fan = (x: number, much: number, slow: number, own: number) => x + (q.y - SHORE) * much * sin(x / slow + own)

  // The far wall goes up until the smoke swallows it.
  let face = vec3(pipes(fan(right, 0.13, 390, 1), q.y, 15, 1, rough, fine).face)
  let far = 0.9
  /** Columns that stand from `low` to `top`. They broke off there, slanting, one side lower than the other. You look down on the ends of those that are low. */
  const stand = (own: Pipe, low: number, top: number, wide: number, haze: number) => {
    const other = hash(own.mid * 0.7 + 0.1)
    const slant = other - 0.5
    const lost = max(fract(other * 13.7) - 0.45, 0) * 2.6 * wide * (fract(other * 5.3) < 0.5 ? own.part : 1 - own.part)
    const edge = top + (own.across - 0.5) * wide * 1.5 * slant - lost + own.chip * wide * 0.9
    if (q.y > low && q.y < edge) {
      const flat = clamp((VANISH - top) / VANISH, 0, 1) * wide * 0.85
      const middle = 0.3 + 0.4 * fract(slant * 7.7 + 1)
      const rim = edge - flat * (own.across < middle ? own.across / middle : (1 - own.across) / (1 - middle))
      const cap = flat > 1 ? smoothstep(-0.8, 0.8, q.y - rim) : 0.7 * smoothstep(3.5, 0.8, edge - q.y)
      face = vec3(mix(own.face.x, slant * 0.5, cap), mix(own.face.y, 0.92, cap), mix(max(own.face.z, 0) + min(own.face.z, 0) * (1 - cap), 0.5 + own.chip, cap * step(1, flat)))
      far = haze
    }
  }
  // Before it stand broken rows of them, lower toward the middle of the lake.
  const mid = pipes(fan(right, 0.2, 310, 2.2), q.y, 21, 2, rough, fine)
  stand(mid, SHORE, 286 + 360 * smoothstep(0.36, 0.68, broad(mid.mid, 0.13)) + 44 * hash(floor(mid.mid)), 21, 0.6)
  const low2 = pipes(fan(right, 0.3, 230, 4.4), q.y, 27, 6, rough, fine)
  stand(low2, SHORE, 214 + 220 * smoothstep(0.42, 0.74, broad(low2.mid, 0.71)) + 40 * hash(floor(low2.mid)), 27, 0.42)
  // More of them hang from the roof, broken off at their lower ends. They come down farthest at the sides.
  const roof = pipes(fan(right, 0.07, 280, 3), q.y, 30, 3, rough, fine)
  const side = roof.mid + wide
  const low = high - 24 - 230 * smoothstep(0.38, 0.7, broad(roof.mid, 0.57)) - 90 * hash(floor(roof.mid) + 0.3) - 200 * exp(-max(side, 0) / 120) + (roof.across - 0.5) * 40 * (hash(roof.mid) - 0.5) + roof.chip * 26 + roof.part * 40 * (hash(roof.mid + 2) - 0.5)
  if (q.y > low) {
    // You see their lower ends from below.
    const flat = 12 * (1 - abs(roof.across * 2 - 1))
    const under = smoothstep(-0.8, 0.8, low + flat - q.y)
    face = vec3(mix(roof.face.x, 0, under), mix(roof.face.y, -0.9, under), mix(roof.face.z, 0.7 + roof.chip, under))
    far = 0.38
  }
  // The cliff of the fall, near and big. Its top steps down toward the middle of the window.
  const near = pipes(fan(right, 0.05, 160, 0.4), q.y, 31, 4, rough, fine)
  const at = -near.mid
  const step1 = hash(floor(near.mid) + 0.7)
  stand(near, 194 + 9 * step1, at < 54 ? lip + 40 + 50 * step1 : at < 134 ? lip - 7 : at < 168 ? lip + 14 + 22 * step1 : at < 420 ? lip + 20 - 2.4 * (at - 160) - 130 * step1 : -99, 31, 0.14)
  // Two rows stand out before it. Their ends are the ledges that the lava splits on.
  const first2 = pipes(right, q.y, 24, 11, rough, fine)
  const off1 = fallAt(ledge(0, 0)) + first2.mid
  stand(first2, 190, abs(off1 + 4) < 58 ? ledge(0, off1) - 7 + 15 * hash(floor(first2.mid) + 0.4) : -99, 24, 0.13)
  const other2 = pipes(right, q.y, 28, 12, rough, fine)
  const off2 = fallAt(ledge(1, 0)) + other2.mid
  stand(other2, 184, abs(off2) < 90 ? ledge(1, off2) - 8 + 17 * hash(floor(other2.mid) + 0.4) : -99, 28, 0.12)
  // One on the left, behind the dragon.
  const west = pipes(fan(left, 0.05, 150, 2), q.y, 34, 5, rough, fine)
  stand(west, 170, west.mid < 26 ? high + 40 : 470 - 4.4 * west.mid - 130 * hash(floor(west.mid) + 0.9), 34, 0.2)

  // What broke off lies in heaps at the foot of the cliff, across one another.
  const tilt = 0.55 + 0.95 * hash(floor(q.x / 41 + 0.5 * rough.x + q.y / 90))
  const c = cos(tilt)
  const s = sin(tilt)
  const heap = pipes(right * c + q.y * s, q.y * c - right * s, 17, 9, rough, fine)
  const pile = 66 * exp(-square((q.x - 182) / 50)) + 34 * exp(-square((q.x - 26) / 34))
  if (q.y > 208 - 12 * rough.x && q.y < SHORE - 30 + pile * (0.7 + 1.1 * hash(floor(heap.mid) + 0.6)) && pile > 6) {
    face = heap.face
    far = 0.16
  }

  // The shore you stand on: the ends of six-sided columns, row before row, lower toward the lake. Both corners have one,
  // and an islet lies off the right one.
  for (let j = 0; j < 9; j++) {
    const n = 8 - j
    const near2 = DEEP / (DEEP + 58 * n)
    const base = VANISH * (1 - near2)
    const across = (-(q.x - 620) / near2 + 9 * (rough.x - 0.5)) / 66 + 0.5 * mod(n, 2)
    const edge = (i: number) => i + 0.36 * (hash(i * 3.3 + n * 17.9) - 0.5)
    let i = floor(across)
    i = across < edge(i) ? i - 1 : across > edge(i + 1) ? i + 1 : i
    const half = (edge(i + 1) - edge(i)) * 0.5
    const dx = (across - edge(i) - half) / half
    const me = hash(i * 5.7 + n * 23.1 + 0.5)
    // Where its middle is in the window: from the right edge, and past the app's side panel.
    const x = 620 - (edge(i) + half - 0.5 * mod(n, 2)) * 66 * near2
    const l = wide - x
    const bank = max(min((112 + 14 * n - l) * 0.28, 17), min((128 - 15 * n - x) * 0.3, 11))
    const isle = 15 - 0.011 * (x - 196) * (x - 196) - 7 * (n - 4.6) * (n - 4.6)
    const stands = max(bank, isle) + 15 * (me - 0.5) - (fract(me * 9.1) > 0.86 ? 12 : 0)
    // Its end is a six-sided plate with a corner toward you, a little out of true.
    const deep = 38 * near2 * (0.39 * near2) * (1 - 0.5 * abs(dx - 0.5 * (fract(me * 3.7) - 0.5)))
    const top = base + stands * near2 + 5 * near2 * (fract(me * 6.1) - 0.5) * dx + 2.5 * (rough.y - 0.5)
    const foot = base - deep
    if (stands > 2.5 && q.y > foot && q.y < top + deep) {
      const isEnd = q.y > top - deep
      const side2 = dx > 0.5 * (fract(me * 3.7) - 0.5) ? 1 : -1
      const rim = min(min(1 - abs(dx), (isEnd ? min(q.y - top + deep, top + deep - q.y) : top - deep - q.y + 1) / (9 * near2)), 1)
      const worn = smoothstep(0, 0.16, rim + 0.3 * (rough.y - 0.5))
      const wet = 0.4 + 1.2 * fine.y
      face = isEnd
        ? vec3((fine.x - 0.5) * 0.7 + 0.5 * (me - 0.5), 0.86 + (fine.y - 0.5) * 0.5, (0.35 + 0.5 * fract(me * 8.3)) * wet * mix(0.3, 1, worn))
        : vec3(side2 * 0.62 + (fine.x - 0.5) * 0.5, (fine.y - 0.5) * 0.9, (0.3 + 0.3 * me) * wet * mix(0.2, 1, worn))
      // Where it stands in the lava, its foot glows.
      const line = q.y - foot
      face = line < 2.6 * near2 && !isEnd ? vec3(face.xy, -0.94) : face
      far = 0.05
    }
  }
  // Last, a pillar before the dragon, and what is left of the one next to it.
  const pillar = pipes(left, q.y, 37, 7, rough, fine)
  stand(pillar, -99, pillar.mid < 8 ? high + 40 : pillar.mid < 40 ? 168 + 26 * hash(floor(pillar.mid)) : -99, 37, 0)

  if (face.z < 0) {
    // Some cracks glow by themselves, over 0.7: most near the foot and beside the fall.
    const vein = smoothstep(0.44, 0.7, grain.sample(vec2(q.x / 900 + 0.31, q.y / 700 + 0.17), 0).x)
    const by = max(exp(-max(q.y - SHORE, 0) / 190), exp(-abs(q.x - fallAt(q.y)) / 100))
    face = vec3(face.xy, face.z < -0.93 && far < 0.06 ? -0.9 : -max(0.66 * smoothstep(0.3, 1, -face.z), 0.06) - 0.34 * vein * by * smoothstep(0.5, 1, -face.z))
  }
  return vec4(face * 0.5 + 0.5, far)
})

// ── The skin of the lake, drawn once ────────────────────────────────────────
/** How much of the lake the sheet covers before it comes round again. */
const TILE = 1500
/** Plates, `many` to a side of the sheet: how far it is to the nearest seam (in plates), and a number of the plate's own. */
const plates = (at: vec2, many: number, own: number) => {
  const cell = vec2(floor(at))
  const part = vec2(at - cell)
  const spot = (c: vec2) => {
    const id = mod(c.x, many) + mod(c.y, many) * 57.31 + own
    return vec2(c - cell - part + 0.08 + 0.84 * vec2(hash(id), hash(id * 1.71 + 9.2)))
  }
  let near = 99
  let mine = vec2(0)
  let who = vec2(0)
  for (let j = -1; j < 2; j++) {
    for (let i = -1; i < 2; i++) {
      const c = vec2(cell + vec2(i, j))
      const to = spot(c)
      const d = dot(to, to)
      if (d < near) {
        near = d
        mine = to
        who = c
      }
    }
  }
  let edge = 9
  for (let j = -1; j < 2; j++) {
    for (let i = -1; i < 2; i++) {
      const to = spot(vec2(who + vec2(i, j)))
      const gap = vec2(to - mine)
      const wide = length(gap)
      edge = wide > 0.001 ? min(edge, dot(vec2(mine + to), gap) / (2 * wide)) : edge
    }
  }
  return vec2(edge, hash(mod(who.x, many) * 3.3 + mod(who.y, many) * 41.7 + own))
}

// How far it is to the next seam between plates and to the next split within one, and how high the skin stands.
const folds = buffer({ once: true, size: [1024, 1024], wrap: 'repeat' }, p => {
  const slow = grain.sample(p.uv)
  const other = grain.sample(vec2(p.uv * 3 + 0.37))
  const quick = grain.sample(vec2(p.uv * 8 + 0.71))
  const bent = vec2(p.uv + vec2(slow.x - 0.5, other.x - 0.5) * 0.11 + vec2(other.y - 0.5, slow.y - 0.5) * 0.035 + vec2(quick.x - 0.5, quick.y - 0.5) * 0.011)
  const main = plates(vec2(bent * 6), 6, 3.1)
  const split = plates(vec2(bent * 15 + vec2(quick.y - 0.5, other.y - 0.5) * 0.3), 15, 8.7)
  // Where a plate was pushed together it lies in folds, side by side like ropes.
  const turn = main.y * 2 * PI
  const along = dot(p.uv, vec2(cos(turn), sin(turn))) * 150 + slow.x * 46 + other.x * 9 - main.x * 16
  const much = smoothstep(0.36, 0.62, grain.sample(vec2(p.uv * 2 + main.y)).x)
  const high = 0.3 + 0.34 * (1 - abs(sin(along))) * much + 0.2 * (quick.x - 0.5) + 0.36 * (quick.y - 0.4) + 0.3 * smoothstep(0, 0.12, main.x) - 0.1 * smoothstep(0.05, 0, split.x)
  return vec4(sqrt(clamp(main.x * 2, 0, 1)), sqrt(clamp(split.x * 2, 0, 1)), clamp(high, 0, 1), 1)
})
// The same distances (as square roots), and which way the skin leans: to the right, and away from you.
const crust = buffer({ once: true, size: [1024, 1024], wrap: 'repeat', filter: 'mipmap' }, p => {
  const e = 1 / 1024
  const here = folds.at(p.cell)
  const lean = vec2(folds.sample(vec2(p.uv - vec2(e, 0))).z - folds.sample(vec2(p.uv + vec2(e, 0))).z, folds.sample(vec2(p.uv - vec2(0, e))).z - folds.sample(vec2(p.uv + vec2(0, e))).z)
  return vec4(here.xy, lean * 2.4 + 0.5)
})

// ── The dragon, sculpted once ───────────────────────────────────────────────
// A relief: how far each spot stands out toward you. It lies asleep with its head on a foreleg. Its neck and
// its back, with a ridge of spines, run off to the left behind the rock. Places are measured from its eye.
/** The piece of it that shows: from the eye to its left and lower edge, and how wide and high it is. */
const PIECE = vec4(-176, -150, 340, 352)
/** How many points one of its units is. */
const GROWN = 0.8
/** The nearest of two, with a smooth join `soft` wide. */
const merge = (a: number, b: number, soft: number) => {
  const h = clamp(0.5 + (0.5 * (a - b)) / soft, 0, 1)
  return mix(b, a, h) + soft * h * (1 - h)
}
const dome = (s: number) => (s > 0 ? sqrt(s) : 3 * s)
/** A round body: its middle, half its size, and how far its middle stands out. */
const ball = (x: number, y: number, cx: number, cy: number, rx: number, ry: number, rz: number, z: number) => {
  const a = vec2((x - cx) / rx, (y - cy) / ry)
  return z + rz * dome(1 - dot(a, a))
}
/** A limb from a to b that gets thinner. */
const limb = (x: number, y: number, ax: number, ay: number, bx: number, by: number, ra: number, rb: number, za: number, zb: number) => {
  const go = vec2(bx - ax, by - ay)
  const t = clamp(((x - ax) * go.x + (y - ay) * go.y) / dot(go, go), 0, 1)
  const off = vec2(x - ax - go.x * t, y - ay - go.y * t)
  const r = mix(ra, rb, t)
  return mix(za, zb, t) + r * dome(1 - dot(off, off) / (r * r))
}
/** A horn, bent from a by b to c. */
const tusk = (x: number, y: number, a: vec2, b: vec2, c: vec2, ra: number, rb: number, z: number) => {
  let high = -999
  let was = a
  for (let i = 1; i < 9; i++) {
    const t = i / 8
    const now = vec2(mix(vec2(mix(a, b, t)), vec2(mix(b, c, t)), t))
    high = max(high, limb(x, y, was.x, was.y, now.x, now.y, mix(ra, rb, (i - 1) / 8), mix(ra, rb, t), z, z))
    was = now
  }
  return high
}
/** Where its lips meet. */
const lips = (x: number) => -47 - 0.075 * x + 2.2 * sin(x * 0.055 + 0.4) + 7 * exp(-max(x + 26, 0) / 14)
/** The outline of its back: a flat oval. */
const BACK = vec4(-190, -46, 238, 186)

/**
 * Scales in rows, each lying over the one behind it: s runs toward the tail, t across. Answers how high
 * this spot of its scale stands (0 to 1), how near its free edge is, and a number of the scale's own.
 */
const scales = (s: number, t: number) => {
  const row = floor(s)
  let found = 0
  let answer = vec3(0)
  for (let j = 0; j < 2; j++) {
    const r = row - 1 + j
    const across = t + 0.5 * mod(r, 2)
    const c = floor(across)
    const x = abs(across - c - 0.5) * 2
    const own = hash(r * 7.31 + c * 57.13)
    // Its free end is a blunt point. The one nearer to the head lies on top.
    const end = 1.06 + 0.54 * (1 - pow(x, 1.7)) + 0.1 * (own - 0.5)
    const y = s - r
    if (found < 0.5 && (y < end || j > 0)) {
      found = 1
      const t2 = clamp(y / end, 0, 1)
      // It bulges, has a keel along its middle, and is thickest just before its end.
      const high = (0.25 + 0.75 * t2) * (1 - 0.5 * x * x) * (1 - 0.55 * smoothstep(0.86, 1, t2)) + 0.2 * exp(-x * x * 22) * smoothstep(0.1, 0.5, t2)
      answer = vec3(high * (0.8 + 0.4 * own), t2, own)
    }
  }
  return answer
}

// x: how far it stands out. y: how light it is. z: 1 for its back, which lies farther off. w: how solid it is, or how dark a shadow.
const mould = buffer({ once: true, size: [595, 616], float: 16 }, p => {
  const x = PIECE.x + p.uv.x * PIECE.z
  const y = PIECE.y + p.uv.y * PIECE.w
  const rough = grain.sample(vec2(x / 210, y / 210), 0)
  const fine = grain.sample(vec2(x / 74 + 0.3, y / 74), 0)

  // The neck goes back into its shoulder. Then the skull with its cheek, the snout, the lower jaw.
  let skin = limb(x, y, -70, -26, -200, -4, 44, 62, -10, -34)
  skin = merge(skin, ball(x, y, -176, -78, 96, 62, 44, -22), 18)
  skin = merge(skin, ball(x, y, -34, -2, 56, 45, 40, 0), 14)
  skin = merge(skin, ball(x, y, -40, -36, 36, 32, 30, 16), 10)
  skin = merge(skin, limb(x, y, 2, -13, 118, -35, 36, 21, 0, -2), 14)
  skin = merge(skin, ball(x, y, 124, -34, 23, 19, 22, 0), 9)
  const jaw = limb(x, y, -46, -56, 114, -71, 21, 10, 2, -2)
  // The upper lip hangs over the lower jaw.
  const lip = lips(x)
  const cheek = merge(skin, jaw - 3, 5)
  skin = mix(cheek, y < lip ? merge(jaw, skin - 0.5 * (lip - y), 2) : cheek, smoothstep(-48, -16, x))
  skin -= 8 * exp(-((y - lip) * (y - lip)) / 5) * smoothstep(-34, -18, x) * smoothstep(146, 128, x)
  // A heavy brow over the eye, a fold under it, the pit it lies in.
  const brow = max(limb(x, y, -44, 22, 4, 29, 11, 13, 33, 38), limb(x, y, 4, 29, 46, 7, 13, 6, 38, 27))
  skin = merge(skin, brow, 5)
  skin = merge(skin, limb(x, y, -24, -21, 36, -19, 8, 5, 33, 25), 7)
  const pit = vec2(x / 25, (y + 1 - 0.1 * x) / 15)
  skin -= 20 * exp(-1.4 * dot(pit, pit) * dot(pit, pit))
  // The nostril: a slit in a raised rim.
  const nose = vec2((x - 128) * 0.9 + (y + 27) * 0.42, (y + 27) * 0.9 - (x - 128) * 0.42)
  const slit = vec2(nose / vec2(9, 4))
  skin += 5 * exp(-0.35 * dot(slit, slit)) - 15 * exp(-1.7 * dot(slit, slit))

  // The foreleg lies under the jaw, with its fingers over the edge of the stone.
  let leg = merge(limb(x, y, -190, -96, 30, -104, 30, 19, -8, 2), ball(x, y, 52, -102, 30, 17, 16, 6), 9)
  let claw = -99
  for (let i = 0; i < 4; i++) {
    const cx = 62 - 5 * i
    const cy = -97 - 6.5 * i
    const z = 2 + 5 * i
    leg = merge(leg, max(limb(x, y, cx, cy, cx + 27, cy + 5, 9, 8, z, z + 4), limb(x, y, cx + 27, cy + 5, cx + 47, cy - 7, 8, 6, z + 4, z)), 3)
    claw = max(claw, max(limb(x, y, cx + 48, cy - 6, cx + 60, cy - 11, 5, 3.2, z + 1, z + 2), limb(x, y, cx + 60, cy - 11, cx + 67, cy - 23, 3.2, 0.5, z + 2, z)))
  }
  const isLeg = leg > skin ? 1 : 0
  skin = max(skin, leg)

  // Its back, farther off, with a ridge of spines that lean toward the tail.
  const around = vec2((x - BACK.x) / BACK.z, (y - BACK.y) / BACK.w)
  const far = length(around)
  const angle = atan(around.y, around.x)
  let back = -150 + 60 * dome(1 - far * far)
  // Ribs and muscles under the skin.
  back += (4 * sin(angle * 21 + 3 * far) * smoothstep(0.97, 0.8, far) - 9 * exp(-square((far - 0.8) / 0.05))) * step(far, 1)
  let spine = -999
  for (let i = 0; i < 14; i++) {
    const turn = 0.4 + i * 0.105 + 0.03 * hash(i + 0.3)
    const c = cos(turn)
    const s = sin(turn)
    const tall = (18 + 2.5 * i) * (0.7 + 0.6 * hash(i * 3.7 + 1))
    const from = vec2(BACK.x + BACK.z * c * 0.975, BACK.y + BACK.w * s * 0.975)
    const mid = vec2(from + vec2(c - 0.2 * s, s + 0.2 * c) * tall * 0.55)
    const tip = vec2(mid + vec2(c - 1.3 * s, s + 1.1 * c) * tall * 0.5)
    const thick = 2.1 + 0.095 * tall
    spine = max(spine, max(limb(x, y, from.x, from.y, mid.x, mid.y, thick * 1.7, thick * 0.8, -94, -90), limb(x, y, mid.x, mid.y, tip.x, tip.y, thick * 0.8, 0.3, -90, -91)))
  }

  // Horns, spikes and teeth.
  let horn = max(tusk(x, y, vec2(-36, 32), vec2(-88, 62), vec2(-92, 146), 14.5, 0.6, 13), tusk(x, y, vec2(-14, 38), vec2(-56, 66), vec2(-54, 138), 9.5, 0.5, -16))
  horn = max(horn, max(limb(x, y, -64, -14, -112, -2, 8.5, 0.8, 26, 22), limb(x, y, -64, -40, -108, -50, 8, 0.8, 26, 20)))
  horn = max(horn, max(limb(x, y, -52, -62, -86, -82, 6.5, 0.7, 16, 14), limb(x, y, -80, 20, -122, 40, 7, 0.7, 18, 12)))
  horn = max(horn, max(limb(x, y, 56, 6, 48, 19, 5.5, 0.6, 14, 12), max(limb(x, y, 78, -1, 71, 10, 5, 0.6, 12, 10), limb(x, y, 99, -10, 93, -1, 4, 0.5, 10, 9))))
  // They grew in rings, and are worn.
  horn += 0.2 * sin(length(vec2(x + 30, y - 30)) * 0.74 + 11 * rough.x) + (fine.y - 0.5) * 2.2 + 1.6 * (rough.y - 0.5)
  let tooth = max(limb(x, y, 106, -55, 109, -68, 3.2, 0.5, 21, 21), limb(x, y, 88, -54, 89, -62, 2.5, 0.4, 22, 22))
  tooth = max(tooth, limb(x, y, 122, -54, 125, -62, 2.4, 0.4, 19, 19))

  // Small scales on the snout that get larger toward the neck, and heavy ones on its back.
  const isBack = max(back, spine) > max(max(skin, horn), max(tooth, claw)) ? 1 : 0
  const from = vec2(242 - x, y + 62)
  const reach = sqrt(dot(from, from) + 700)
  const bent = vec2((fine.x - 0.5) * 0.7, (rough.y - 0.5) * 1.3)
  const grid = isBack > 0.5 ? vec2(angle * 17, far * 15) : vec2(log(reach) * 33, atan(from.y, from.x) * 31)
  const one = scales(grid.x + bent.x, grid.y + bent.y)
  const wide = isBack > 0.5 ? 12 : reach / 33
  // Around the eye and on the lids they are fine as beads.
  const beads = smoothstep(1.1, 2.4, length(vec2(x / 24, y / 17)))
  const much = isBack > 0.5 ? 0.42 : 0.4 * mix(0.12, 1, beads) * smoothstep(0, 5, abs(y - lip) + 5 * smoothstep(-20, -40, x))
  skin += much * wide * one.x + (fine.y - 0.5) * 1.5 + (rough.y - 0.5) * 2.4
  back += much * wide * one.x + (fine.y - 0.5) * 2 + (rough.y - 0.5) * 6
  spine += (fine.y - 0.5) * 2.6 + (rough.y - 0.5) * 2

  const bone = max(horn, claw)
  const body = max(max(skin, bone), tooth)
  const solid = smoothstep(-52, -49, body)
  const all = max(body, max(back, spine))
  const seam = smoothstep(0.93, 1, one.y) * mix(0.25, 1, beads)
  const hide = (0.5 + 0.5 * one.z) * (0.45 + 0.75 * one.y) * (0.6 + 0.8 * fine.y) * (1 - 0.75 * seam)
  const light = isBack > 0.5 ? (spine > back ? 1.15 * (0.6 + 0.8 * fine.y) : 0.8 * hide) : tooth > max(skin, bone) ? 1.9 : bone > skin ? 0.75 + 0.8 * fine.y : hide * (1 - 0.15 * isLeg)
  // Between two scales, and where its lips meet, its fire can show. Such spots are marked by a light below 0.
  const slit2 = exp(-square((y - lip) / 1.5)) * smoothstep(-34, -20, x) * smoothstep(140, 126, x) * (1 - isLeg)
  const gap = isBack < 0.5 && bone <= skin && tooth <= skin ? max(smoothstep(0.86, 0.97, one.y) * beads, slit2) : 0
  const there = max(solid, smoothstep(-151, -148.5, max(back, spine)))
  // It throws a soft shadow on the stone it lies on.
  const under = vec2((x + 30) / 190, (y + 122) / 22)
  return vec4(max(all, -170), gap > 0.4 ? -gap : light, isBack, max(there, 0.75 * smoothstep(1, 0.2, length(under))))
})

// What the light needs to know about it: which way it faces (to the right, up), how much light it takes in (below 0:
// the same, for its back; right at 0: a gap that its fire shows through), all packed from -1..1 into 0..1, and how solid it is.
const beast = buffer({ once: true, size: [595, 616] }, p => {
  const e = vec2(1 / mould.size)
  const here = mould.at(p.cell)
  const at = (x: number, y: number) => mould.at(vec2(p.cell + vec2(x, y))).x
  // Seven quarters of a cell to a unit.
  const lean = vec2(at(-1, 0) - at(1, 0), at(0, -1) - at(0, 1))
  const n = vec2(lean / sqrt(dot(lean, lean) + 1.3))
  // What stands out nearby takes away light.
  let dark = 0
  for (let i = 0; i < 18; i++) {
    const far = 2.5 + i * 2.1
    const turn = i * 2.4
    dark += clamp((mould.sample(vec2(p.uv + vec2(cos(turn), sin(turn)) * far * e), 0).x - here.x) / (far * 0.75) - 0.12, 0, 1)
  }
  // Most light comes from the right: what stands high there throws a shadow.
  let shade = 0
  for (let i = 1; i < 9; i++) {
    const far = i * 3.4
    shade = max(shade, min((mould.sample(vec2(p.uv + vec2(far, 0.16 * far) * 2 * e), 0).x - here.x) / far, 2) - 0.3)
  }
  const open = clamp(1.12 - dark / 10, 0.03, 1) * (1 - 0.7 * smoothstep(0, 0.7, shade))
  const tone = here.y < 0 ? 0 : clamp(max(here.y * 0.6 * open * mix(open, 1, 0.3), 0.04), 0, 1)
  return vec4(vec3(clamp(n, -0.97, 0.97), here.z > 0.5 ? -tone : tone) * 0.5 + 0.5, here.w)
})

// ── What happens ────────────────────────────────────────────────────────────
// One texel each. 0 the lamp the pointer carries: its eased place, how bright it is, how many presses
// there have been. 1 the mountain: seconds until it rumbles (below 0 while it does), how far the fall has
// swelled, how many times. 2 the dragon's eye: where it looks, how far it is open, seconds until it
// blinks. 3 the dragon: seconds it stays awake, seconds since it was poked, how near a pointer is, the
// phase of its breath. 4 to 9 what broke the skin of the lake: where on it, seconds since, how hard (three
// presses, the stone, two bubbles). 10 the stone: where, how fast it falls, whether it is there.
// 11 and 12 the bubbles: where, seconds since they began to swell (below 0: until they do), how big.
// 16 to 25 the fires.
const HITS = 6
const SWELLS = 3.4
const RUMBLES = 5
/** The dragon's eye: from the left, and up. */
const EYE = vec2(114, 214)
const eyeAt = () => vec2(fromLeft(EYE.x), EYE.y * scale())
/** Its nostril. */
const noseAt = () => vec2(fromLeft(EYE.x + 132 * GROWN), (EYE.y - 30 * GROWN) * scale())
/** Whether a press lands on it, 0 or 1. */
const isPoked = (at: vec2) => step(length(vec2(((at - eyeAt()) / scale() - vec2(18, -14)) / vec2(1.35, 1))), 84)
/** How much more lava comes down while the mountain rumbles, 0 to 1. */
const surge = () => mind.at(vec2(1, 0)).y * shown()
const breath = () => 0.5 + 0.5 * sin(mind.at(vec2(3, 0)).w)

const mind: Buffer = buffer({ size: [26, 1], float: 32, filter: 'nearest' }, p => {
  const i = floor(p.cell.x)
  const now = tick()
  const me = mind.at(p.cell)
  const lamp = mind.at(vec2(0, 0))
  const hill = mind.at(vec2(1, 0))
  const stone = mind.at(vec2(10, 0))
  const k = scale()

  if (i < 0.5) {
    let place = vec2(me.xy)
    let bright = 0
    let presses = me.w
    for (const q of pointers) {
      if (real(q.at, q.was) && q.gone <= 0 && q.down < 0.5) {
        bright = 1
        place = me.z < 0.02 ? q.at : vec2(mix(place, q.at, 1 - exp(-now * 7)))
      }
      if (q.down > 0.5 && q.age <= 0) {
        presses = mod(presses + 1, 12)
      }
    }
    return first ? vec4(0) : kept(vec4(place, clamp(mix(me.z, bright, 1 - exp(-now * 3)), 0, 1), presses))
  }
  if (i < 1.5) {
    let next = me.x - now
    let many = me.z
    if (next < -RUMBLES) {
      next = 38 + 38 * hash(time)
      many = mod(many + 1, 64)
    }
    const on = next < 0 ? sin((min(-next / RUMBLES, 1)) * PI) : 0
    return first ? vec4(24, 0, 0, 0) : kept(vec4(next, mix(me.y, on, 1 - exp(-now * 2.5)), many, 0))
  }
  if (i < 3.5) {
    const eye = mind.at(vec2(2, 0))
    const mood = mind.at(vec2(3, 0))
    let near = 0
    let gaze = vec2(0.25 * sin(time * 0.31), -0.1)
    let poked = min(mood.y + now, 99)
    for (const q of pointers) {
      if (real(q.at, q.was) && q.gone <= 0) {
        const gap = vec2((q.at - eyeAt()) / k)
        const far = length(gap)
        near = max(near, smoothstep(185, 90, length(vec2(gap - vec2(20, -15)))))
        gaze = vec2(gap / (far + 60))
        if (q.down > 0.5 && q.age <= 0 && isPoked(q.at) > 0.5) {
          poked = 0
        }
      }
    }
    if (i > 2.5) {
      // It stays awake for a while after the pointer has gone.
      const awakeFor = max(max(mood.x - now, near > 0.35 ? 6.5 : 0), poked < 0.1 ? 8 : 0)
      const pace = mix(1.05, 1.7, smoothstep(0, 2, awakeFor))
      return first ? vec4(0, 99, 0, 0) : kept(vec4(awakeFor, poked, mix(mood.z, near, 1 - exp(-now * 4)), mod(mood.w + now * pace, 2 * PI)))
    }
    // The lid is heavy: it opens at once when poked, slowly when it only senses you, and sinks by and by.
    let blink = eye.w - now
    if (blink < -0.26) {
      blink = 2.2 + 4.5 * hash(time)
    }
    const drowsy = smoothstep(0, 3.2, mood.x)
    const wants = drowsy * (poked < 5 ? 1 : 0.86 + 0.1 * sin(time * 0.9)) * (blink < 0 && drowsy > 0.6 ? 0.04 : 1)
    const pace = blink < 0 ? 26 : wants > eye.z ? (poked < 1 ? 12 : 3.6) : 7
    return first ? vec4(0, 0, 0, 3) : kept(vec4(mix(eye.xy, gaze, 1 - exp(-now * 8)), mix(eye.z, wants, 1 - exp(-now * pace)), blink))
  }
  if (i < 9.5) {
    const slot = i - 4
    let hit = vec4(me.xy, min(me.z + now, 99), me.w)
    if (slot < 2.5) {
      let nth = lamp.w
      for (const q of pointers) {
        if (q.down > 0.5 && q.age <= 0 && real(q.at, q.at)) {
          if (abs(mod(nth, 3) - slot) < 0.5) {
            const on = inPlace(q.at)
            hit = vec4(onLake(on.x, on.y), 0, (on.y < SHORE ? 1 : 0) * mix(1, 0.6, q.over))
          }
          nth += 1
        }
      }
    } else if (slot < 3.5) {
      if (stone.w > 0.5 && stone.y + stone.z * now < 150 * k) {
        hit = vec4(onLake((size.x - stone.x) / k, 150), 0, 1.15)
      }
    } else {
      const bubble = mind.at(vec2(i + 3, 0))
      if (bubble.z < SWELLS && bubble.z + now >= SWELLS) {
        const on = inPlace(bubble.xy)
        hit = vec4(onLake(on.x, on.y), 0, 0.6)
      }
    }
    return first ? vec4(0, 0, 99, 0) : kept(hit)
  }
  if (i < 10.5) {
    // The rumble shakes a stone loose above the lake.
    if (first) {
      return vec4(0)
    }
    if (stone.w < 0.5) {
      const falls = hill.x > -1 && hill.x - now <= -1
      return falls ? vec4(size.x - (60 + 30 * hash(time) + (hash(time * 3.1) < 0.5 ? 150 : 0)) * k, size.y + 30 * k, -40 * k, 1) : vec4(stone.xyz, 0)
    }
    const speed = stone.z - 420 * k * now
    const y = stone.y + speed * now
    return kept(vec4(stone.x, y, speed, y < 150 * k ? 0 : 1))
  }
  if (i < 12.5) {
    let age = me.z + now
    let at = vec2(me.xy)
    let big = me.w
    if (age > SWELLS + 0.1) {
      // The next one comes somewhere else, after a while. Most come where the lake is open to see.
      age = -(5 + 12 * hash(time + i))
      const near = hash(time * 1.3 + i)
      at = vec2(size.x - (near < 0.7 ? 20 + 190 * hash(time * 2.1 + i) : 260 + 500 * hash(time * 2.1 + i)) * k, (112 + 60 * hash(time * 0.7 + i)) * k)
      big = 13 + 11 * hash(time * 1.9 + i)
    }
    return first ? vec4(size.x - (i < 11.5 ? 176 : 520) * k, (i < 11.5 ? 128 : 168) * k, i < 11.5 ? -3 : -9, 19) : kept(vec4(at, age, big))
  }
  let own = vec4(0)
  for (let j = 0; j < FIRES; j++) {
    own = vec4(i === 16 + j ? kindle(j) : own)
  }
  return own
})

// ── Air and fire ────────────────────────────────────────────────────────────
// A small wind tunnel, seen from the side: hot air rises and rolls up, the pointer stirs it, and fire
// and smoke ride on it. One cell of the wind is CELL points wide, one of the fire not much over half that.
const CELL = 8
const RISES = 190
const FIRES = 10

/** Fire i: where its middle is, half its width, and how strong it burns. The last ones only burn where a wide window leaves room for them. */
const burns = (i: number) => mind.at(vec2(16 + i, 0))
const kindle = (i: number) => {
  const k = scale()
  const x = [198, 170, 222, 42, 12, 42, 68, 150, 470, 700][i]!
  const y = [98, 104, 92, 56, 66, 50, 44, 58, 128, 150][i]!
  const wide = [33, 18, 16, 28, 17, 28, 15, 13, 26, 20][i]!
  const strong = [0.8, 0.7, 0.58, 0.76, 0.6, 0.8, 0.6, 0.5, 0.85, 0.7][i]!
  const isLeft = i > 4.5 && i < 7.5
  const at = isLeft ? vec2(fromLeft(x), y * k) : vec2(inWindow(x, y))
  // Each of them swells and sinks in its own slow time.
  return vec4(at, wide * k, strong * (i < 8 ? 1 : 1 - words(vec2(at + vec2(0, 60 * k)))) * (0.8 + 0.2 * sin(time * (0.7 + 0.13 * i) + i * 2.4) + (isLeft ? 0.2 : 0.4) * surge()))
}

/** The air's speed, in points a second, without what would squeeze it. */
const flowAt = (uv: vec2) => {
  const e = vec2(1 / wind.size)
  const own = wind.sample(uv)
  const x = press.sample(vec2(uv + vec2(e.x, 0))).x - press.sample(vec2(uv - vec2(e.x, 0))).x
  const y = press.sample(vec2(uv + vec2(0, e.y))).x - press.sample(vec2(uv - vec2(0, e.y))).x
  return vec3(own.xy - vec2(x, y) * (0.5 / CELL), own.w)
}

// x, y: how fast the air goes. z: how much it turns there. w: what burns there.
const wind: Buffer = buffer({ scale: 1 / CELL, float: 16 }, p => {
  const now = tick()
  const k = scale()
  const e = vec2(1 / wind.size)
  const at = vec2(p.uv * size)
  const came = vec2(p.uv - (flowAt(p.uv).xy * now) / size)
  let v = vec2(flowAt(came).xy)
  const west = wind.sample(vec2(p.uv - vec2(e.x, 0)))
  const east = wind.sample(vec2(p.uv + vec2(e.x, 0)))
  const south = wind.sample(vec2(p.uv - vec2(0, e.y)))
  const north = wind.sample(vec2(p.uv + vec2(0, e.y)))
  const curl = (east.y - west.y - north.x + south.x) * 0.5
  // Coarse cells swallow small whirls. This winds them up again.
  const rim = vec2(vec2(abs(east.z) - abs(west.z), abs(north.z) - abs(south.z)) * 0.5)
  const way = vec2(rim / (length(rim) + 0.6))
  v = vec2(v + vec2(way.y, -way.x) * curl * 7 * now)
  const near = fire.sample(p.uv)
  // Hot air rises. A slow draught wanders through the cave.
  const draught = vec2(grain.sample(vec2(at.x / 2100 + time * 0.013, at.y / 1500 - time * 0.021), 0).xy - 0.5)
  v = vec2(v + vec2(draught.x * 60 * (0.3 + near.x), RISES * k * (near.x + 0.12 * near.y) + draught.y * 20) * now)
  v = vec2(v * exp(-now * (0.55 + 0.9 * (1 - min(near.x * 3, 1)))))
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    // The pointer takes the air along, all along its path.
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const far = length(path)
    const part = clamp(dot(at - q.was, path) / max(far * far, 0.01), 0, 1)
    const gap = vec2((at - (q.was + path * part)) / (30 * k))
    const pace = vec2((path / max(far, 0.01)) * min(far / max(now, 0.004), 900))
    v = vec2(mix(v, pace * 0.62, exp(-dot(gap, gap)) * smoothstep(20, 200, length(pace)) * (1 - exp(-now * 14)) * (1 - q.down)))
    if (q.down > 0.5 && q.age < 0.14) {
      const out = vec2((at - q.at) / (34 * k))
      v = vec2(v + out * exp(-dot(out, out)) * 2600 * k * now * mix(1, 0.5, q.over))
    }
  }
  // A snort: it goes down along the snout, and forward.
  const mood = mind.at(vec2(3, 0))
  if (mood.y < 0.5) {
    const nose = vec2((at - noseAt() - vec2(8, -3) * k) / (17 * k))
    v = vec2(v + vec2(1, -0.3) * 5200 * k * exp(-dot(nose, nose)) * now * smoothstep(0.5, 0.25, mood.y))
  }
  v = vec2(v * smoothstep(0, 0.012, p.uv.y))
  let fuel = 0
  for (let i = 0; i < FIRES; i++) {
    const me = burns(i)
    const gap = vec2((at - me.xy) / vec2(me.z, 9 * k))
    fuel = max(fuel, me.w * (1 - 0.5 * dot(gap, gap)))
  }
  return first ? vec4(0) : kept(vec4(clamp(v, -900, 900), curl, fuel))
})

// What evens it out again, so that air goes around things and rolls up: a few rounds of it a frame.
const press: Buffer = buffer({ scale: 1 / CELL, float: 16, repeat: 10 }, p => {
  const west = vec2(p.cell - vec2(1, 0))
  const east = vec2(p.cell + vec2(1, 0))
  const south = vec2(p.cell - vec2(0, 1))
  const north = vec2(p.cell + vec2(0, 1))
  const swells = (wind.at(east).x - wind.at(west).x + wind.at(north).y - wind.at(south).y) * 0.5 * CELL
  const p4 = (press.at(west).x + press.at(east).x + press.at(south).x + press.at(north).x - swells) * 0.25
  return first ? vec4(0) : vec4(sound(p4, 0), 0, 0, 1)
})

/** The fire, read so that it stays crisp although it is moved a little every frame. */
const crisp = (uv: vec2) => {
  const s = vec2(fire.size)
  const at = vec2(uv * s - 0.5)
  const i = vec2(floor(at))
  const f = vec2(at - i)
  const a = vec2(f * (f * (1 - 0.5 * f) - 0.5))
  const b = vec2(1 + f * f * (1.5 * f - 2.5))
  const c = vec2(f * (0.5 + f * (2 - 1.5 * f)))
  const d = vec2(f * f * (0.5 * f - 0.5))
  const both = vec2(b + c)
  const mid = vec2((i + 0.5 + c / both) / s)
  const low = vec2((i - 0.5) / s)
  const high = vec2((i + 2.5) / s)
  const sum = vec4(
    fire.sample(mid) * both.x * both.y +
      fire.sample(vec2(mid.x, low.y)) * both.x * a.y +
      fire.sample(vec2(low.x, mid.y)) * a.x * both.y +
      fire.sample(vec2(high.x, mid.y)) * d.x * both.y +
      fire.sample(vec2(mid.x, high.y)) * both.x * d.y,
  )
  return vec4(sum / max(both.x * both.y + both.x * (a.y + d.y) + both.y * (a.x + d.x), 0.5))
}

// x: how hot the fire is, y: how thick the smoke.
const fire: Buffer = buffer({ scale: 1.7 / CELL, float: 16 }, p => {
  const now = tick()
  const k = scale()
  const at = vec2(p.uv * size)
  const here = fire.at(p.cell)
  // It rides on the air, and up by itself: that keeps flames tall. Whirls that rise with it make them lick to the sides.
  const lick = vec2(grain.sample(vec2(at.x / (520 * k), at.y / (640 * k) - time * 0.17), 0).xy - 0.5)
  const curls = vec2(grain.sample(vec2(at.x / (230 * k) + 0.4, at.y / (300 * k) - time * 0.4), 0).yx - 0.5)
  const up = min(here.x * 5, 1)
  const air2 = flowAt(p.uv)
  const v = vec2(air2.xy + vec2(lick.x * 250 + curls.x * 150, 235 + lick.y * 170 + curls.y * 80) * k * (0.22 + 0.78 * up))
  const was = crisp(vec2(p.uv - (v * now) / size))
  // It burns out from its thin edges, and leaves smoke.
  const left = max(was.x - now * (0.16 + 0.5 * was.x), 0)
  let heat = left
  let smoke = max(was.y, 0) * exp(-now * 0.55) + (max(was.x, 0) - left) * 0.4
  // Its foot is restless: tongues wander along it, each as tall as it is hot.
  const tongues = grain.sample(vec2(at.x / (300 * k), time * 0.085), 0).y
  const fuel = max(air2.z, 0)
  heat = mix(heat, max(heat, fuel * 1.3 * smoothstep(0.26, 0.66, tongues + 0.3 * fuel - 0.08)), (1 - exp(-now * 22)) * step(0.02, fuel))
  for (const q of pointers) {
    if (q.down > 0.5 && q.age < 0.16 && real(q.at, q.at)) {
      // A press is a puff of fire.
      const gap = vec2((at - q.at) / (19 * k))
      heat = mix(heat, 1, clamp(exp(-dot(gap, gap)) * now * 30 * mix(1, 0.55, q.over) * (1 - isPoked(q.at)), 0, 1))
    }
  }
  const mood = mind.at(vec2(3, 0))
  // Asleep it breathes a little smoke with every breath out.
  const sniff = vec2((at - noseAt() - vec2(4, 2) * k) / (6 * k))
  smoke += exp(-dot(sniff, sniff)) * now * 2.6 * smoothstep(0.1, -0.9, cos(mood.w)) * shown()
  if (mood.y < 0.6) {
    const nose = vec2((at - noseAt() - vec2(5, -2) * k) / (9 * k))
    const out = exp(-dot(nose, nose)) * now
    heat = mix(heat, 1.2, min(out * 34 * smoothstep(0.45, 0.2, mood.y), 1))
    smoke += out * 11
  }
  if (first) {
    // It burns already when it is first seen.
    let burnt = 0
    for (let i = 0; i < FIRES; i++) {
      const me = burns(i)
      const up2 = (at.y - me.y) / (me.z * 4.6)
      const thin = me.z * (1.05 - 0.85 * clamp(up2, 0, 1))
      const off = (at.x - me.x - (curls.x * 60 + lick.x * 50) * k * max(up2, 0)) / thin
      burnt = max(burnt, me.w * 1.15 * (1 - clamp(up2, 0, 1)) * exp(-off * off) * smoothstep(-0.12, 0.04, up2))
    }
    return vec4(burnt, 0.2 * burnt, 0, 1)
  }
  return kept(vec4(clamp(heat, 0, 1.3), clamp(smoke, 0, 1.5), 0, 1))
})

// The light the fire throws around. Every spot passes on most of what its neighbours had, so light spreads
// out softly and always lags a little: it never flickers. y and z tell which way it comes from.
const glow: Buffer = buffer({ scale: 1 / 16, float: 16 }, p => {
  const e = vec2(2.5 / glow.size)
  const west = glow.sample(vec2(p.uv - vec2(e.x, 0))).x
  const east = glow.sample(vec2(p.uv + vec2(e.x, 0))).x
  const south = glow.sample(vec2(p.uv - vec2(0, e.y))).x
  const north = glow.sample(vec2(p.uv + vec2(0, e.y))).x
  const h = vec2(0.25 / glow.size)
  const heat = (fire.sample(vec2(p.uv + h)).x + fire.sample(vec2(p.uv - h)).x + fire.sample(vec2(p.uv + vec2(h.x, -h.y))).x + fire.sample(vec2(p.uv + vec2(-h.x, h.y))).x) * 0.25
  const light = (west + east + south + north) * 0.25 * 0.945 + heat * heat * 0.12
  if (first) {
    let shines = 0
    let way = vec2(0)
    for (let i = 0; i < FIRES; i++) {
      const me = burns(i)
      const to = vec2((me.xy + vec2(0, me.z * 1.6) - p.uv * size) / (me.z * 3.4))
      const much = 0.42 * me.w * exp(-length(to))
      shines += much
      way = vec2(way + to * much * 0.5)
    }
    return vec4(shines, way, 1)
  }
  return kept(vec4(clamp(light, 0, 4), east - west, north - south, 1))
})

// Fire and smoke in finer detail than the flow has: noise that rises with them pulls them into wisps and folds.
const blaze = buffer({ scale: 0.45 }, p => {
  const k = scale()
  const at = vec2(p.point / k)
  const wisp = grain.sample(vec2(at.x / 420, at.y / 700 - time * 0.21), 0)
  const small = grain.sample(vec2(at.x / 150 + wisp.x * 0.3, at.y / 460 - time * 0.36), 0)
  const f = fire.sample(vec2(p.uv + (vec2(wisp.y - 0.45, wisp.x - 0.5) * vec2(24, 18) + vec2(small.y - 0.45, small.x - 0.5) * vec2(13, 20)) * k / size))
  const heat = max(f.x * (0.12 + 0.6 * wisp.y + 1.75 * small.y) - 0.03, 0)
  // Fire is thin, glowing gas: the more of it lies behind a spot, the brighter that is. So its edges are soft.
  const dense = 1 - exp(-heat * heat * 7.5 - heat * 0.45)
  // A flame is a sheet that folds: its folds shine.
  const fold = 1 - abs(small.x * 2 - 1)
  const color = calm(hot(0.4 + 0.54 * smoothstep(0, 1.15, heat) - 0.03 + 0.17 * fold * fold * fold * fold * fold * fold), air.sample(p.uv).w)
  const smoke = 0.34 * smoothstep(0.08, 1, f.y * (0.5 + small.y)) * (1 - dense)
  // What lies behind it still shows through.
  return vec4(vec4(vec3(sqrt(color) * dense + sqrt(HAZE * 0.05) * smoke), max(dense * 0.68, smoke)) * shown())
})

const flames = shapes(
  { count: 6, cover: 1.1 },
  vertex => ({ at: (quad(vertex, vec2(0), vec2(size)) / size) * 2 - 1 }),
  s => blaze.sample(s.uv),
)

// ── The cavern as you see it ────────────────────────────────────────────────
// The haze (two banks that drift past each other), the smoke, what rises where the fall lands, and w where the words
// are. All of it is soft, so few pixels do.
const air = buffer({ scale: 0.1 }, p => {
  const q = vec2(p.point / scale())
  const a = grain.sample(vec2(q.x / 1150 - time * 0.0042, q.y / 560 - time * 0.0026)).x
  const b = grain.sample(vec2(q.x / 620 + time * 0.0061, q.y / 380 - time * 0.009)).x
  const c = grain.sample(vec2(q.x / 330 + a * 0.4, q.y / 420 - time * 0.034)).x
  return vec4(smoothstep(0.28, 0.78, a * 0.5 + b * 0.5), b, c, words(p.point))
})

/** The color of haze that is lit by lava, and of the lava's light on rock. */
const HAZE = vec3(0.4, 0.0215, 0.0052)
const LAMP = vec3(1, 0.105, 0.016)
/** Light of lava that rock gives back: the less of it, the redder. */
const lit = (much: number) => vec3(much, much * (0.027 + 0.075 * much), much * (0.006 + 0.01 * much))

/** How much of the fall's light gets to a place: it is a long lamp, so go by the nearest part of it. x, y: the way there. */
const fallLight = (q: vec2) => {
  const y = clamp(q.y, LANDS.y + 10, lipHigh())
  const to = vec2(q.x - fallAt(y), y - q.y)
  const far = dot(to, to)
  return vec3(to, 0.72 / (1 + far / 8000) + 0.15 / (1 + far / 170000))
}

// What the pointer has heated: rock and crust glow behind it, and cool off within some seconds.
const heat: Buffer = buffer({ scale: 0.125, float: 16 }, p => {
  const now = tick()
  const k = scale()
  const at = vec2(p.uv * size)
  const flat = at.y < SHORE * k
  let warm = max(heat.at(p.cell).x * exp(-now * 0.36) - now * 0.17, 0)
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const part = clamp(dot(at - q.was, path) / max(dot(path, path), 0.01), 0, 1)
    // The lake lies flat, so a spot on it is wide and low.
    const gap = vec2((at - (q.was + path * part)) / (vec2(52, flat ? 20 : 52) * k))
    const much = exp(-dot(gap, gap)) * step(q.gone, 0) * mix(1, 0.4, air.sample(p.uv).w)
    // It heats what it passes. Where it rests, only a faint glow stays.
    const moves = smoothstep(10, 140, length(path) / max(now, 0.004))
    warm += (1 - warm) * (1 - exp(-now * much * (q.down > 0.5 && q.age < 0.2 ? 14 : mix(0.4, 8, moves))))
  }
  return first ? vec4(0) : kept(vec4(clamp(warm, 0, 1.2), 0, 0, 1))
})

const back = picture(p => {
  const here = shown()
  const k = scale()
  const q = inPlace(p.point)
  const mist = air.sample(p.uv)
  const behind = mist.w
  const high = max(q.y - SHORE, 0)
  // Hot air trembles over the lake, but not behind words.
  const trembles = exp(-abs(q.y - SHORE - 50) / 70) * (1 - behind) * here
  const wave = vec2(grain.sample(vec2(q.x / 330, q.y / 170 - time * 0.12), 0).xy - 0.5)
  // The rock is drawn at one texel a point. Reading each pixel a hair beside its place turns the steps in its edges to grain.
  const speck = fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453)
  const beside = vec2(vec2(speck, fract(speck * 57.31)) - 0.5)
  const wall = rock.sample(vec2(p.uv + (wave * trembles * vec2(7, 4) * k + beside * 1.1) / size))
  const face = vec3(wall.xyz * 2 - 1)
  const n = vec3(face.xy, sqrt(max(1 - dot(face.xy, face.xy), 0.04)))
  const tone = max(face.z, 0)
  const crack = max(-face.z, 0)
  const haze = wall.w
  // Without the rest this is a plain dark cavern that keeps most of its light: a change of themes begins and ends with it.
  const glows = mix(0.5, 1, here)
  const rush = 1 + 0.35 * surge()

  // The fall lights what faces it, the lake all that leans over it.
  const lamp = fallLight(q)
  const near = length(vec2(lamp.xy))
  const toFall = vec3(normalize(vec3(lamp.xy, 34)))
  const facing = clamp(dot(n, toFall) * 1.12 - 0.12, 0, 1)
  const fall = facing * facing * lamp.z * rush
  // Rock that is turned away gets what the walls around it throw back.
  const thrown = lamp.z * (0.03 + 0.3 * square(clamp(0.35 + 0.5 * n.y - 0.55 * n.x + 0.2 * n.z, 0, 1)))
  const under = clamp(-n.y * 0.75 + n.z * 0.3 + n.x * 0.16, 0, 1)
  const lake = under * (0.62 * exp(-high / 105) + 0.06 * exp(-high / 480))
  let color = vec3(lit(tone * (fall * 1.15 + thrown + lake * 0.7) * glows) + vec3(0.011, 0.0017, 0.0018) * tone)
  // The stones at your feet are wet and smooth: their ends mirror the red haze over the lake.
  const front = smoothstep(0.1, 0.06, haze)
  const over = clamp(n.y, 0, 1)
  color = vec3(color * (1 - 0.35 * front) + HAZE * front * tone * (0.34 * over * over + 0.5 * pow(clamp(dot(n, vec3(0.42, 0.86, 0.29)), 0, 1), 14)) * (0.5 + mist.x) * glows)
  // The pillars before you are nearly black, but for the sides that are turned to the lake.
  const isPillar = smoothstep(0.04, 0.015, haze)
  color = vec3(color * (1 - isPillar * (0.72 - 0.5 * smoothstep(0.3, 0.8, n.x) * exp(-high / 420))))
  // Fires nearby light it too, from where they are.
  const fires = glow.sample(p.uv)
  const from = vec2(fires.yz / (length(vec2(fires.yz)) + 0.02))
  color = vec3(color + lit(tone * fires.x * clamp(dot(vec2(n.xy), from) * 0.8 + 0.3, 0, 1) * 1.6 * here))
  // Some cracks glow by themselves. All of them do where the pointer has heated the rock.
  const warm = heat.sample(p.uv).x
  // It cools from orange through red to black.
  const ember = 0.8 * sqrt(clamp(warm, 0, 1)) * smoothstep(0, 0.12, warm)
  color = vec3(color + hot(min(smoothstep(0.7, 1, crack) * (0.52 + 0.07 * sin(time * 0.5 + q.x * 0.013)), 0.84)) * here)
  color = vec3(color + lit(warm * warm * 0.2 * (0.12 + tone)) * here)

  // Red haze stands between the rows of columns: thick over the lake, thinner higher up, where black smoke gathers.
  const lies = 0.5 * exp(-high / 95) + 0.24 * exp(-high / 330) + 0.02
  const shines = 0.75 * exp(-sqrt(near * near + 900) / 150) + 0.2 * exp(-near / 520)
  const smoke = smoothstep(0.35, 0.7, mist.y) * smoothstep(300, 720, q.y)
  const veil = haze * (0.55 + 0.9 * mist.x)
  color = vec3(color * (1 - min(veil, 0.94)) + HAZE * (lies + shines * rush) * veil * (1 - 0.6 * smoke) * mix(0.72, 1, here) * mix(1, smoothstep(SHORE - 70, SHORE, q.y), smoothstep(0.15, 0.3, haze)))
  // Where the pointer has been, lava shows in the cracks, and in finer ones that only the heat brings out.
  const veins = grain.sample(vec2(q.x / 210 + 0.3, q.y / 290), 0)
  const line = 1 - abs(veins.x * 2 - 1)
  const torn = max(smoothstep(0.05, 0.4, crack), smoothstep(0.93, 0.99, line) * step(SHORE, q.y + 1000 * step(haze, 0.2)))
  color = vec3(color + (hot(torn * ember) + lit(0.16 * warm * warm * smoothstep(0.6, 1, line))) * here * (1 - 0.5 * haze) * (1 - 0.55 * behind))
  // Right around the fall even the near air glows.
  color = vec3(color + HAZE * rush * glows * (0.42 * exp(-near / 40) + 0.075 * exp(-near / 150)) * (0.6 + 0.8 * mist.z))
  color = vec3(color + HAZE * fires.x * (0.1 + 0.5 * haze) * (0.5 + 0.8 * mist.z) * here)
  color = calm(color, behind)
  // A little grain, so the dark has no bands.
  const dots = (speck - 0.5) / 160
  return vec4(vec3(sqrt(color) + dots), 1)
})

// ── The lake ────────────────────────────────────────────────────────────────
// What is slow and soft on it, in few pixels, for the strip below the far shore. x: how hot it is there,
// y: how hot bare lava is, z: how much of the fall's light arrives, w: how far a ring lifts the crust.
const melt = buffer({ size: [256, 112], float: 16 }, p => {
  const q = vec2(((1 - p.uv.x) * size.x) / scale(), p.uv.y * SHORE)
  const g = onLake(q.x, q.y)
  const from = vec2(g - onLake(LANDS.x, LANDS.y))
  const r = length(from)
  // The fall keeps its landing open, and warm streams cross the lake.
  const warm = grain.sample(vec2(g / vec2(2300, 1500) + vec2(time * 0.004, time * 0.0023)), 0).x
  let open = 1.25 * exp((-r * r) / 42000) + (0.5 + 0.3 * surge()) * exp(-r / 420) + 0.55 * smoothstep(0.44, 0.72, warm)
  const there2 = vec2(p.uv.x, (p.uv.y * SHORE * scale()) / size.y)
  open += 1.25 * sqrt(clamp(heat.sample(there2).x, 0, 1))
  // On the left a warm stream comes up between the plates. Behind the words the lake lies quiet.
  const behind = air.sample(there2).w
  const past = (p.uv.x * size.x - fromLeft(0)) / scale()
  const streams = grain.sample(vec2(g / vec2(1500, 620) + vec2(0.37 - time * 0.003, 0.2 + time * 0.0016)), 0).x
  open = open * (1 - 0.4 * behind) + (1 - behind) * smoothstep(440, 260, past) * smoothstep(168, 96, q.y) * (0.42 + 0.34 * smoothstep(0.42, 0.62, streams))
  let lifts = 0
  for (let i = 0; i < HITS; i++) {
    const hit = mind.at(vec2(4 + i, 0))
    const off = length(vec2(g - hit.xy))
    const ring = (off - 330 * (1 - exp(-hit.z * 0.8))) / 34
    lifts += exp(-ring * ring) * exp(-hit.z * 1.1) * hit.w
    open += (1.25 - 0.45 * behind) * exp((-off * off) / 5200) * exp(-hit.z * 0.8) * hit.w
  }
  // Bubbles push the skin up before they burst.
  for (let i = 0; i < 2; i++) {
    const me = mind.at(vec2(11 + i, 0))
    const on = inPlace(me.xy)
    const swells = smoothstep(0, SWELLS, me.z) * step(0, me.z) * smoothstep(SWELLS + 0.1, SWELLS, me.z)
    const round = exp(-square(length(vec2(g - onLake(on.x, on.y))) / (me.w * 3.2)))
    lifts += 0.8 * round * swells
    open += 1.1 * round * swells * swells
  }
  // Bare lava flows outward from the fall, in streaks.
  const way = atan(from.y, from.x)
  const flows = grain.sample(vec2(way * 0.55, r / 900 - time * 0.055), 0).y * 0.6 + grain.sample(vec2(g / 420 + vec2(-time * 0.02, time * 0.013)), 0).x * 0.6
  const bare = 0.5 + 0.34 * smoothstep(0.3, 0.75, flows) + 0.24 * exp((-r * r) / 9000)
  return vec4(open + 0.9 * lifts, bare - 0.16 * smoothstep(700, 200, past), 1.3 / (1 + (r * r) / 150000) + 0.12, lifts)
})

const lake = shapes(
  { count: 6, cover: 0.285 },
  vertex => ({ at: (quad(vertex, vec2(0), vec2(size.x, SHORE * scale())) / size) * 2 - 1 }),
  s => {
    const here = shown()
    const k = scale()
    const q = inPlace(s.point)
    const far = VANISH / (VANISH - min(q.y, SHORE))
    const g = onLake(q.x, q.y)
    const slow = melt.sample(vec2(s.uv.x, q.y / SHORE))
    // The plates drift away from the fall, slowly. A wide, slow bend hides that the sheet repeats.
    const bend = vec2(sin(g.y / 1100 + 0.7) + sin(g.x / 1900), sin(g.x / 1300 + 2.1)) * 0.035
    const at = vec2((g + vec2(time * 8.5, time * 4)) / TILE + bend)
    // Seen this flat, a sharpness between that of its width and that of its depth looks best.
    const lod = max(log((1024 / TILE) * (px / k) * far * sqrt(far) * 1.6) * 1.4427 - 0.35, 0)
    const skin = crust.sample(at, lod)
    const seam = skin.x * skin.x * 0.5
    const split = skin.y * skin.y * 0.5
    const lean = vec2(skin.zw - 0.5)

    // The skin melts back from its seams where it is hot.
    const open = slow.x
    const gone = 0.42 * smoothstep(0.55, 1.5, open)
    const there = smoothstep(gone - 0.012, gone + 0.02 + 0.03 * gone, seam)
    const main = exp(-max(seam - gone, 0) / (0.006 + 0.02 * open)) * (0.5 + 0.34 * min(open, 1.2))
    const fine = exp(-split / (0.01 + 0.022 * open)) * (0.2 + 0.42 * min(open, 1.1)) * smoothstep(0.05, 0.5, open)
    const glows = mix(slow.y, max(main, fine), there)

    // The crust itself: black, but its folds catch the light of the fall and of the haze.
    const way = vec2(onLake(LANDS.x, LANDS.y) - g)
    const facing = dot(lean, vec2(way / (length(way) + 60))) * 5 + lean.y * 1.4 + 2.5 * slow.w * lean.x
    const shine = (0.008 + 0.022 * max(facing + 0.3, 0) + 0.05 * max(facing, 0) * max(facing, 0)) * slow.z
    // The smooth skin mirrors the fall and its spray as a long, broken streak that comes toward you.
    const aside = (q.x - LANDS.x) / (52 + 0.34 * (LANDS.y - min(q.y, LANDS.y)))
    const mirror = exp(-aside * aside) * smoothstep(LANDS.y + 6, LANDS.y - 40, q.y) * (0.05 + 0.2 * square(clamp(0.5 + 2.6 * lean.y + 0.9 * lean.x, 0, 1.5))) * (0.55 + 0.45 * smoothstep(-20, 150, q.y))
    let color = vec3(lit(shine + mirror * (1 + 0.4 * surge())) * there * mix(0.6, 1, here) + hot(glows) * here)
    // Far off the haze lies over it.
    const back = smoothstep(120, SHORE, q.y)
    color = vec3(mix(color, HAZE * (0.45 + 0.35 * slow.z) * mix(0.72, 1, here), 0.55 * back * back))
    // Where it meets the far wall its skin breaks: an uneven, glowing line, wide where it is warm.
    const warm = clamp(slow.x * 1.15 - 0.12 + 0.5 * (slow.y - 0.62), 0, 1)
    const rim = exp(-square((q.y - SHORE + 1.6 + 2.6 * slow.y) / (0.5 + 2.1 * warm)))
    color = vec3(color + hot(0.36 + 0.24 * warm) * rim * here)
    const seen = smoothstep(0.2, 0.3, rock.sample(s.uv).w)
    return vec4(vec3(sqrt(calm(color, air.sample(s.uv).w)) * seen), seen)
  },
)

// ── The fall ────────────────────────────────────────────────────────────────
// Lava leaves the lip, and each ledge below, at SPEED and gets faster by PULL each second, so what is painted on it
// is drawn out as it falls, and gathers again where it lands on a ledge.
const SPEED = 50
const PULL = 60
const FALL_WIDE = 100
const speedAt = (d: number) => sqrt(SPEED * SPEED + 2 * PULL * max(d, 0))
/** Seconds since the lava that is `d` below the last ledge left it. */
const fellFor = (d: number) => (speedAt(d) - SPEED) / PULL
/** How far this height is below the last ledge, seconds since the lava there left the lip, 0, 1 or 2: which drop it is, and how far it is above the next ledge. */
const drop = (y: number, across: number) => {
  const top = lipHigh()
  const one = ledge(0, across)
  const two = ledge(1, across)
  if (y > one) {
    return vec4(top - y, fellFor(top - y), 0, y - one)
  }
  if (y > two) {
    return vec4(one - y, fellFor(top - one) + 0.25 + fellFor(one - y), 1, y - two)
  }
  return vec4(two - y, fellFor(top - one) + fellFor(one - two) + 0.5 + fellFor(two - y), 2, 99)
}
/** The left and the right edge of the lava at this height, from its middle: each ledge lets it spread on one side. */
const edges = (y: number) => {
  const spreads = (i: number, across: number) => smoothstep(7, -26, y - ledge(i, across))
  const last = square(clamp((ledge(1, 0) - y) / max(ledge(1, 0) - LANDS.y, 1), 0, 1.2))
  return vec2(-22 - 22 * spreads(0, -26) - 18 * spreads(1, -40) - 14 * last, 25 + 14 * spreads(0, 28) + 19 * spreads(1, 38) + 14 * last)
}

/** Rock i in its way: how far right of its middle, how high up, and its size. */
const snag = (i: number) => {
  const x = [3, -4, -31, 38, -46, 10][i]!
  const y = [0.33, 0.655, 0.48, 0.85, 0.79, 0.88][i]!
  const r = [6, 7.5, 3.5, 5, 5.5, 3.5][i]!
  return vec3(x, mix(lipHigh(), LANDS.y, y), r)
}
// Rock stands in its way, and so does the pointer: the lava parts there and closes again farther down. x: how bare the
// rock is, y: how far aside what flows there was pushed, in units. It is carried down as fast as the lava falls.
const split: Buffer = buffer({ size: [72, 200], float: 16 }, p => {
  const now = tick()
  const y = mix(LANDS.y - 40, lipHigh() + 20, p.uv.y)
  const x = (p.uv.x - 0.5) * 2 * FALL_WIDE
  const fell = drop(y, x)
  const came = vec2(p.uv + vec2(0, (speedAt(fell.x) * now) / (lipHigh() + 60 - LANDS.y)))
  const was = split.sample(came)
  let bare = was.x * exp(-now * 1.25)
  let aside = was.y * exp(-now * 0.9)
  const rough = grain.sample(vec2(x / 190, y / 190), 0)
  const press2 = (ox: number, oy: number, r: number, much: number) => {
    // Rock is broken, so no such gap is round.
    const to = vec2(x - ox + (rough.x - 0.5) * 14, (y - oy + (rough.y - 0.5) * 16) * 0.7)
    const near = smoothstep(1.35, 0.75, length(to) / r) * much
    bare = max(bare, near)
    const push = r * 0.75 * exp(-max(length(to) - r, 0) / r) * smoothstep(-2.5, 2.5, to.x) * 2 - r * 0.75 * exp(-max(length(to) - r, 0) / r)
    aside = mix(aside, push, smoothstep(2.4, 1, length(to) / r) * much)
  }
  for (let i = 0; i < 6; i++) {
    const me = snag(i)
    press2(me.x, me.y, me.z * (0.9 + 0.1 * sin(time * 0.6 + i * 2)), 1)
  }
  for (const q of pointers) {
    if (real(q.at, q.was) && q.gone <= 0) {
      const at = inPlace(q.at)
      const pressed = q.down * smoothstep(0.5, 0.1, q.age)
      press2(fallAt(at.y) - at.x, at.y, 11 + 22 * pressed, max(1 - q.down, pressed) * (1 - exp(-now * 16)))
    }
  }
  if (first) {
    // It is parted already when it is first seen.
    bare = 0
    aside = 0
    for (let i = 0; i < 6; i++) {
      const me = snag(i)
      const off = x - me.x + (rough.x - 0.5) * 14
      const since = max(fell.y - drop(me.y, x).y, 0)
      const isBelow = step(y, me.y + me.z)
      bare = max(bare, smoothstep(1.35, 0.75, abs(off) / me.z) * exp(-1.25 * since) * isBelow)
      aside += sign(off) * me.z * 0.75 * exp(-max(abs(off) - me.z, 0) / me.z) * exp(-0.9 * since) * isBelow
    }
  }
  return kept(vec4(clamp(bare, 0, 1), clamp(aside, -30, 30), 0, 1))
})

const fall = shapes(
  { count: 6, instances: 3, cover: 0.175 },
  (vertex, instance) => {
    // Three pieces, as wide as they need to be.
    const c = quad(vertex, vec2(0), vec2(1))
    const one = mix(lipHigh(), LANDS.y, 0.25)
    const two = mix(lipHigh(), LANDS.y, 0.58)
    const top = [lipHigh() + 20, one, two][instance]!
    const low = [one, two, LANDS.y - 40][instance]!
    const half = [mix(42, 34, c.y), mix(66, 56, c.y), mix(FALL_WIDE, 80, c.y)][instance]!
    const y = mix(low, top, c.y)
    return { at: (inWindow(fallAt(y) - (c.x * 2 - 1) * half, y) / size) * 2 - 1 }
  },
  s => {
    const here = shown()
    const q = inPlace(s.point)
    const mist = air.sample(s.uv)
    const rush = surge()
    const middle2 = fallAt(q.y)
    const across = middle2 - q.x
    // No ledge is even.
    const chips = grain.sample(vec2(across / 150, 0.31), 0)
    const fell = drop(q.y + 17 * (chips.y - 0.5) + 14 * (chips.x - 0.5), across)
    // What passes here now left the lip at `left`. All that follows is painted on the lava itself.
    const left = time - fell.y
    const parted = split.sample(vec2(across / (2 * FALL_WIDE) + 0.5, (q.y - LANDS.y + 40) / (lipHigh() + 60 - LANDS.y)))
    const wander = sin(left * 0.31) + 0.6 * sin(left * 0.73 + 1)
    const rims = edges(q.y)
    const wide = (rims.y - rims.x) * 0.5 * (1 + 0.22 * rush)
    const x = across - (rims.x + rims.y) * 0.5 - parted.y + wander * (0.6 + 1.4 * fell.z)
    const t = clamp(fell.x / 220, 0, 1)
    // Long strings, the finer ones within them, and what is torn across.
    const strings = grain.sample(vec2((x / wide) * 0.13 + 0.2 + 0.31 * fell.z, left * 0.034), 0)
    const threads = grain.sample(vec2(x * 0.0125 + 0.4, left * 0.066 + 0.3), 0)
    const tear = grain.sample(vec2(x * 0.0095 + 0.1, left * 0.21), 0)
    // How thick it is: solid in the middle, frayed into strings at its sides, more so the farther it fell.
    const middle = 1 - (x * x) / (wide * wide)
    const frays = (0.55 + 0.8 * t + 0.35 * fell.z) * (strings.y - 0.5) + (0.3 + 0.55 * t) * (threads.y - 0.5) + 0.5 * (tear.x - 0.5) * smoothstep(0.7, 0, middle)
    let thick = middle + frays - 2.1 * parted.x
    // It rolls over the lip.
    thick = min(thick, (lipHigh() - q.y + 11 - 0.011 * across * across + (tear.y - 0.5) * 7) * 0.09)
    const body = clamp(thick, 0, 1)
    // It piles up on a ledge and tears open there: hottest just as it goes over.
    const piles = max(exp(-square(fell.x / 13)) * step(0.5, fell.z), exp(-square(fell.w / 13)))
    // Dark skin rides on it in long pieces, whole at the top, torn farther down.
    const old = strings.x * 0.9 + (threads.x - 0.5) * 0.7 + (tear.y - 0.5) * 0.45 - 0.16 * clamp(middle, 0, 1)
    const skin = smoothstep(0.35 + 0.03 * fell.z, 0.5 + 0.04 * fell.z, old) * smoothstep(0, 50, fell.x + 20 * step(fell.z, 0.5)) * (1 - 0.7 * piles)
    let warmth = 0.37 + 0.25 * body + 0.8 * (threads.y - 0.5) + 0.5 * (strings.y - 0.5) + 0.07 * rush
    warmth += (0.16 * strings.y + 0.02) * piles + 0.05 * smoothstep(60, 0, fell.x)
    warmth = mix(warmth, 0.2 + 0.34 * tear.x + 0.08 * body, skin * (0.9 - 0.12 * fell.z))
    // It cools at its edges first.
    warmth *= 0.6 + 0.4 * smoothstep(0, 0.45, thick)
    // It lands in a pool that boils: lumps swell up there and sink again.
    const up = q.y - LANDS.y + 12 * (1 - square(across / 110))
    const boil = grain.sample(vec2(across / 280 + 0.1, time * 0.05), 0)
    const lump = grain.sample(vec2(across / 190 + 0.4 * boil.x, q.y / 100 + time * 0.13), 0)
    const pool = smoothstep(4, -4, up - (2 + 34 * max(boil.y - 0.32, 0)) * exp(-square(across / 52))) * smoothstep(82, 48, abs(across) + 26 * (lump.x - 0.5)) * smoothstep(-30, -8, up + 16 * (lump.x - 0.5))
    const there = smoothstep(0, 0.13, thick) * smoothstep(-5, 5, up)
    // Where the lava parts, wet rock shows, dark against it.
    const nose = 0.4 * smoothstep(0.3, 0.8, parted.x) * (1 - there) * smoothstep(-5, 5, up)
    let color = vec3(hot(warmth) * there + vec3(0.03, 0.0026, 0.0014) * nose)
    let solid = there + nose
    color = vec3(mix(color, hot(0.42 + 0.5 * lump.y * (0.6 + 0.8 * boil.x) + 0.08 * rush), pool))
    solid = mix(solid, 1, pool)
    // Spray and glowing smoke swell up around it, hide its foot and drift off.
    const cloud = grain.sample(vec2(across / 430 + 0.12 * mist.z, q.y / 340 - time * 0.075), 0)
    const billow = smoothstep(0.22, 0.72, cloud.x * 0.75 + mist.z * 0.25)
    const side = smoothstep(98, 40, abs(across) + 20 * (cloud.x - 0.5)) * smoothstep(-26, -2, up)
    const spray = clamp((0.35 + 0.95 * billow) * exp(-max(up - 6, 0) / 40) * (1 + 0.3 * rush), 0, 0.93) * side
    color = vec3(mix(color, hot(0.44 + 0.13 * billow + 0.12 * exp(-max(up, 0) / 22)), spray))
    solid = mix(solid, 1, spray * 0.9)
    // Higher up a thin breath of it hangs before the strings.
    const breath2 = 0.45 * billow * side * exp(-max(up, 0) / 150)
    color = vec3(mix(color, HAZE * 0.75, breath2))
    solid = mix(solid, 1, breath2 * 0.7)
    return vec4(vec3(sqrt(calm(vec3(color / max(solid, 0.01)), mist.w)) * solid * here), solid * here)
  },
)

// ── The dragon ──────────────────────────────────────────────────────────────
/** It breathes: its head rises and sinks a little. */
const headAt = () => vec2(eyeAt() + vec2(0.5, 1.5) * (breath() - 0.5) * 2 * scale() * shown())
const warmOn = (uv: vec2) => heat.sample(uv).x
/**
 * The light on it, where it faces along `n` and takes in `tone`: the fall stands far off to the right and a little
 * behind it, so it draws a bright rim along all that turns that way. The lake shines up from below, softly.
 */
const onBeast = (n: vec3, tone: number, at: vec2, uv: vec2) => {
  // The farther from the lake's glow, the more of it is lost in the dark.
  const reach = 0.3 + 0.7 * smoothstep(-150, 110, at.x + 0.3 * at.y)
  const key = clamp(dot(n, vec3(0.88, 0.4, -0.2)) * 1.25 - 0.05, 0, 1)
  const under = clamp(dot(n, vec3(0.42, -0.72, 0.55)) * 1.2 - 0.2, 0, 1)
  const fires = glow.sample(uv)
  const from = vec2(fires.yz / (length(vec2(fires.yz)) + 0.02))
  const fire2 = fires.x * clamp(dot(vec2(n.xy), from) * 0.85 + 0.3, 0, 1)
  // Scales are smooth as horn: each catches a glint.
  const gloss = pow(clamp(dot(n, vec3(0.68, 0.26, 0.685)), 0, 1), 22)
  return tone * ((key * key * 1.5 * (1 + 0.35 * surge()) + under * under * 0.42 + gloss * 0.42) * reach + fire2 * 1.7 + warmOn(uv) * 0.12)
}

const dragon = shapes(
  { count: 6, cover: 0.096 },
  vertex => {
    const k = scale() * GROWN
    const low = vec2(eyeAt() + PIECE.xy * k)
    const at = quad(vertex, low, vec2(low + PIECE.zw * k))
    return { at: (at / size) * 2 - 1, a: vec4((at - low) / (PIECE.zw * k), 0, 0) }
  },
  s => {
    const here = shown()
    const eye = mind.at(vec2(2, 0))
    const mood = mind.at(vec2(3, 0))
    const at = vec2(PIECE.xy + s.a.xy * PIECE.zw)
    // Its foreleg lies still. Its back swells the most.
    const lifts = smoothstep(-92, -66, at.y) * (1 + 0.9 * smoothstep(20, 130, at.y - 0.4 * at.x))
    const clay = beast.sample(vec2(s.a.xy - ((headAt() - eyeAt()) / (scale() * GROWN * PIECE.zw)) * lifts))
    const face = vec3(clay.xyz * 2 - 1)
    const n = vec3(face.xy, sqrt(max(1 - dot(face.xy, face.xy), 0.04)))
    const tone = abs(face.z)
    const isBack = smoothstep(0.02, -0.02, face.z)
    const mist = air.sample(s.uv)
    let color = vec3(lit(onBeast(n, tone, at, s.uv) * mix(1, 0.7, isBack) * here) + vec3(0.011, 0.0017, 0.0018) * tone)
    // Haze lies before its back.
    color = vec3(mix(color, HAZE * (0.1 + 0.16 * mist.x), 0.3 * isBack * here))
    // Fire sleeps in it: it shows between the scales of its throat, more with every breath, and rises before it snorts.
    const throat = smoothstep(26, -50, at.x + 0.4 * at.y) * smoothstep(26, -24, at.y) * smoothstep(-92, -74, at.y)
    const rises2 = smoothstep(0.7, 0, abs(mood.y - 0.25) * 1.2) * smoothstep(-150, 130, at.x)
    const burns2 = (0.34 + 0.2 * breath() + 0.1 * mood.z) * throat + 0.4 * rises2 * smoothstep(40, -30, at.y) * smoothstep(-92, -74, at.y)
    color = vec3(color + hot(burns2 * 1.25 * smoothstep(0.036, 0.004, tone)) * here * step(0.01, burns2) * (1 - isBack))
    // Its open eye lights the pit it lies in.
    const pit = vec2(at / vec2(30, 21))
    color = vec3(color + lit(tone * 0.5 * eye.z * exp(-dot(pit, pit))) * here)
    // A pillar stands before it.
    const seen = clay.w * smoothstep(0.012, 0.03, rock.sample(s.uv).w)
    return vec4(vec3(sqrt(calm(color, mist.w)) * seen), seen)
  },
)

const EYE_WIDE = 23
const lid = shapes(
  { count: 6, cover: 0.004 },
  vertex => {
    const k = scale() * GROWN
    const half = vec2(27, 19)
    const c = quad(vertex, vec2(-half), half)
    return { at: ((headAt() + c * k) / size) * 2 - 1, a: vec4(c, 0, 0) }
  },
  s => {
    const here = shown()
    const mind2 = mind.at(vec2(2, 0))
    const open = mind2.z
    // A little askew: the outer corner sits higher.
    const x = s.a.x - 1
    const y = s.a.y - 0.13 * x + 1
    const side = clamp(1 - (x * x) / (EYE_WIDE * EYE_WIDE), 0, 1)
    const round = sqrt(side)
    const top = mix(-4.6, 11.4 - 0.07 * x, open) * mix(side, round, 0.55)
    const low = mix(-4.8, -7.6, open) * side
    const bead = grain.sample(vec2(s.a.xy / 38 + 0.2))
    const ball = vec3(x / 25, y / 20, 0)
    const n = vec3(normalize(vec3(ball.xy, sqrt(max(1 - dot(ball, ball), 0.05)))))

    // The lids: old, wrinkled skin over the ball, thick at the rim.
    const rim = y > (top + low) * 0.5 ? y - top : low - y
    const fold = sin(rim * 1.15 + bead.x * 9) * smoothstep(0, 3, rim) * smoothstep(13, 4, rim)
    const m = vec3(normalize(vec3(n + vec3((bead.x - 0.5) * 1.3, fold * 0.13 + (bead.y - 0.5) * 2.3 - 0.7 * smoothstep(2.4, 0, rim) * (y > low + 1 ? 1 : -1), 0))))
    const tone = (0.06 + 0.72 * bead.y) * (0.4 + 0.6 * smoothstep(0, 1.6, rim)) * (1 - 0.6 * smoothstep(5, 13, y))
    let color = vec3(lit((onBeast(m, tone, vec2(s.a.xy), s.uv) + 0.16 * open * smoothstep(5, 0, rim) * tone) * here) + vec3(0.011, 0.0017, 0.0018) * tone)
    // Asleep, a thin line of its fire shows under the lid, and grows with every breath.
    const slim = (y - low - 0.2) / (0.55 + 0.3 * breath())
    const line = exp(-slim * slim) * smoothstep(1, 0.72, abs(x + 1) / EYE_WIDE) * (1 - smoothstep(0.03, 0.2, open))
    color = vec3(color + (hot(0.5 + 0.2 * breath()) * line + lit(0.09 * tone * (0.6 + 0.6 * breath()) * exp(-abs(y - low) / 3) * smoothstep(1.1, 0.4, abs(x) / EYE_WIDE)) * (1 - open)) * here)

    // The eye itself: an iris like molten glass, sunk behind a clear wet ball.
    const inside = min(top - y, y - low)
    const seen = smoothstep(-0.5, 0.6, inside)
    const gaze = vec2(mind2.xy * vec2(8.5, 5))
    const to = vec2(x - gaze.x - ball.x * 2, y - gaze.y - 1.2 - ball.y * 2)
    const r = length(to)
    const turn = atan(to.y, to.x)
    const fibres = grain.sample(vec2(turn * 0.3183, r * 0.012 + 0.4)).z * 0.6 + grain.sample(vec2(turn * 0.9549 + 0.1, r * 0.03)).y * 0.5
    const wide = mix(3.6, 1.5, smoothstep(0.1, 0.8, mind.at(vec2(3, 0)).z)) + 0.25 * sin(time * 1.7)
    const slit = smoothstep(-0.5, 0.7, wide * (1 - (to.y * to.y) / 95) - abs(to.x))
    // It gathers light on the side away from the fall, as glass does.
    const gathers = clamp(0.5 - (0.62 * to.x - 0.5 * to.y) / 13, 0, 1)
    const glows = 0.4 + 0.34 * smoothstep(11.5, 3, r) + 0.42 * (fibres - 0.5) + 0.26 * gathers * gathers - 0.3 * smoothstep(9, 11.8, r)
    let iris = vec3(hot(min(glows * (0.9 + 0.12 * breath()), 0.88)))
    iris = vec3(mix(iris, vec3(0.03, 0.002, 0.001), smoothstep(10.8, 12.4, r)))
    iris = vec3(iris * (1 - 0.96 * slit))
    iris = vec3(iris * (0.28 + 0.72 * smoothstep(0.3, 5.5, top - y)) * (0.5 + 0.5 * smoothstep(0, 2, y - low)))
    // The fall mirrors in it as a bright streak, the lake as a band below.
    const streak = vec2((x - 6.5 + 0.1 * y) / 1.5, (y - 2.6) / 4.2)
    const band = (y + 4.6 + 0.018 * x * x) / 1.1
    iris = vec3(iris + vec3(0.95, 0.42, 0.2) * exp(-dot(streak, streak) * dot(streak, streak)) + vec3(0.32, 0.03, 0.008) * exp(-band * band) * smoothstep(17, 8, abs(x - 2)))
    iris = vec3(iris + vec3(0.5, 0.09, 0.025) * exp(-((y - low - 0.7) * (y - low - 0.7)) / 0.5) * smoothstep(20, 6, abs(x - 5)))
    color = vec3(mix(color, iris * here + vec3(0.002, 0.0003, 0.0003), seen * smoothstep(0.02, 0.12, open)))
    const there = smoothstep(1, 0.68, length(vec2(x / 25.5, (y - 1) / 16.5)))
    return vec4(vec3(sqrt(calm(color, air.sample(s.uv).w)) * there), there)
  },
)

// ── Sparks ──────────────────────────────────────────────────────────────────
// All that is small, glows and flies: embers that ride on the hot air, a burst for each press (the last three show),
// the dragon's snort, heavy drops where something breaks the skin of the lake, drops at the foot of the fall, and
// the stone that the mountain shakes loose. Two texels each: where it is and how fast it goes; then how old it is
// (below 0: it waits), how old it gets, how hot and how big it is.
const EMBERS = 46
const BURST = 14
const SNORT = EMBERS + 3 * BURST
const DROPS = SNORT + BURST
const FOOT = DROPS + HITS * 5
const STONE = FOOT + 12
const bits: Buffer = buffer({ size: [145, 2], float: 32, filter: 'nearest' }, p => {
  const i = floor(p.cell.x)
  const now = tick()
  const k = scale()
  const place = bits.at(vec2(i, 0))
  const own = bits.at(vec2(i, 1))
  let at = vec2(place.xy)
  let v = vec2(place.zw)
  let age = own.x + now
  let life = own.y
  let warm = own.z
  let big = own.w
  const r1 = hash(i * 1.31 + time * 7.7)
  const r2 = hash(i * 2.17 + time * 3.3)
  const r3 = hash(i * 3.71 + time * 5.9)
  const rush = surge()
  const foot = vec2(inWindow(LANDS.x + (r1 - 0.5) * 96, LANDS.y - 6))
  if (i < EMBERS) {
    // They go where the air goes, and a little their own way.
    const blows = flowAt(vec2(at / size))
    const own2 = grain.sample(vec2(at / 340 + vec2(i * 0.137, time * 0.045)), 0)
    const goes = vec2(blows.xy + vec2((own2.x - 0.5) * 170, 58 + (own2.y - 0.5) * 120) * k)
    v = vec2(mix(v, goes, 1 - exp(-now * (age < 0.7 ? 1.1 : 2.4))))
    if (age > life) {
      const lit2 = mind.at(vec2(16 + floor(r3 * 7.99), 0))
      const isFoot = r2 < 0.3 + 0.6 * rush
      at = isFoot ? foot : vec2(lit2.xy + vec2((r1 - 0.5) * 1.6 * lit2.z, (10 + 50 * r2) * k))
      v = vec2((isFoot ? vec2((r3 - 0.5) * (150 + 260 * rush), 90 + 150 * r3 + (240 + 220 * r3) * rush) : vec2((r3 - 0.5) * 60, 120 + 60 * r1)) * k)
      age = -r1 * (2.6 - 2.3 * rush)
      life = 1.5 + 3.4 * r3 * r3
      warm = 0.72 + 0.24 * r2
      big = 0.85 + 1.15 * r1 * r1
    }
  } else if (i < SNORT) {
    // A press throws a handful of them.
    v = vec2(v * exp(-now * 1.5) - vec2(0, 330 * k * now))
    let many = 0
    for (const q of pointers) {
      many += q.down > 0.5 && q.age <= 0 && real(q.at, q.at) ? 1 : 0
    }
    let nth = mind.at(vec2(0, 0)).w + 12 - many
    for (const q of pointers) {
      if (q.down > 0.5 && q.age <= 0 && real(q.at, q.at)) {
        if (abs(mod(nth, 3) - floor((i - EMBERS + 0.5) / BURST)) < 0.5) {
          const way = r1 * 2 * PI
          at = vec2(q.at + vec2(cos(way), sin(way)) * 5 * k)
          v = vec2(vec2(cos(way), sin(way) + 0.45) * (70 + 380 * r2 * r2) * k * mix(1, 0.6, q.over))
          age = 0
          life = 0.55 + 1.15 * r3
          warm = 0.95
          big = (0.9 + 1.3 * r3) * mix(1, 0.75, q.over) * (1 - 0.35 * isPoked(q.at))
        }
        nth += 1
      }
    }
  } else if (i < DROPS) {
    // The dragon snorts: they leave its nostril one after the other, and the last ones only smoulder.
    v = vec2(v * exp(-now * 1.7) - vec2(0, 150 * k * now))
    if (mind.at(vec2(3, 0)).y <= 0) {
      age = -0.04 - 0.36 * r1
      life = 0.7 + 1.2 * r3
      warm = 0.96 - 0.16 * r1
      big = 1.1 + 1.4 * r2
    }
    if (age <= now) {
      const way = -0.3 + 0.75 * (hash(i * 5.3) - 0.5)
      at = noseAt()
      v = vec2(vec2(cos(way), sin(way)) * (210 + 330 * hash(i * 9.1)) * k)
    }
  } else if (i < FOOT) {
    // What falls into the lake throws up a crown of heavy drops, which fall back into it.
    v = vec2(v - vec2(0, 460 * k * now))
    const hit = mind.at(vec2(4 + floor((i - DROPS + 0.5) / 5), 0))
    if (hit.z <= 0 && hit.w > 0.2) {
      const far = max(hit.y / DEEP, 1)
      at = vec2(inWindow(620 - hit.x / far, VANISH - VANISH / far))
      const throws = (0.55 + 0.45 / far) * (0.6 + 0.4 * hit.w)
      v = vec2(vec2((mod(i - DROPS, 5) - 2) * 42 + 36 * (r1 - 0.5), 190 + 190 * r2) * k * throws)
      age = 0
      life = (2 * v.y) / (460 * k)
      warm = 0.8 + 0.14 * r3
      big = (1.7 + 1.5 * r1) * throws
    }
  } else if (i < STONE) {
    v = vec2(v - vec2(0, 300 * k * now))
    if (age > life) {
      at = foot
      v = vec2(vec2((r1 - 0.5) * 130, (70 + 150 * r2 * r2) * (1 + 0.8 * rush)) * k)
      age = -(0.1 + 1.5 * r3) * (1 - 0.7 * rush)
      life = (2 * v.y) / (300 * k) + 0.1
      warm = 0.74 + 0.16 * r2
      big = 1.1 + 1.5 * r3
    }
  } else {
    const stone = mind.at(vec2(10, 0))
    at = vec2(stone.xy)
    v = vec2(0, stone.z)
    age = stone.w > 0.5 ? 0.5 : 2
    life = 1
    warm = 0
    big = 8
  }
  // What waits stays where it is.
  at = vec2(at + v * now * step(0, age))
  if (first) {
    return p.cell.y < 1 ? vec4(0) : vec4(-(0.3 + 5 * hash(i * 1.7)) * step(i, EMBERS - 0.5), 0, 0, 0)
  }
  return p.cell.y < 1 ? kept(vec4(at, clamp(v, -1500, 1500))) : kept(vec4(min(age, 99), life, warm, big))
})

/** Every minute or so some bats cross the cavern, past the fall. How long bat i has been on its way, in seconds. */
const BATS = 6
const flown = (i: number) => mod(time + 33, 68) - i * 0.42 - 0.7 * hash(i * 3.3 + 1)

const sparks = shapes(
  { count: 6, instances: 145 + BATS, cover: 0.05 },
  (vertex, instance) => {
    if (instance > 144.5) {
      const i = instance - 145
      const own2 = hash(i * 5.1 + 2)
      const since = flown(i)
      const t = since / 10.5
      const size2 = (13 + 8 * own2) * scale()
      const mid = vec2(size.x + 50 - (size.x - 200) * t, size.y * (0.56 + 0.1 * t) + (46 * sin(since * 0.9 + i * 1.9) + 17 * sin(since * 2.3 + i) + 70 * (own2 - 0.5)) * scale())
      const wing = quad(vertex, vec2(-1), vec2(1))
      const bank = 0.45 * sin(since * 0.9 + i * 1.9 + 1)
      const turned = vec2(wing.x * cos(bank) - wing.y * sin(bank), wing.x * sin(bank) + wing.y * cos(bank))
      // They beat their wings, then glide for a moment.
      const beat = sin(since * (18 + 4 * own2) + i * 2) * smoothstep(-0.5, 0.2, sin(since * 1.3 + i * 2.6)) + 0.16
      return { at: ((mid + turned * size2) / size) * 2 - 1, a: vec4(wing, beat, shown()), b: vec4(2, 0, 0, 0), hide: t <= 0 || t >= 1 }
    }
    const place = bits.at(vec2(instance, 0))
    const own = bits.at(vec2(instance, 1))
    const k = scale()
    const isStone = instance > STONE - 0.5
    const speed = length(place.zw)
    const way = speed > 1 && !isStone ? vec2(place.zw / speed) : vec2(0, 1)
    const c = quad(vertex, vec2(-1), vec2(1))
    // The faster, the longer: that is how a picture of it would look.
    const half = vec2((isStone ? vec2(own.w * 1.3, own.w) : vec2(own.w * 2 + min(speed * 0.017, 15), own.w * 2)) * k)
    const at = vec2(place.xy + way * c.x * half.x + vec2(-way.y, way.x) * c.y * half.y)
    const t = own.x / max(own.y, 0.01)
    const calms = 1 - 0.6 * air.sample(vec2(place.xy / size), 0).w
    return { at: (at / size) * 2 - 1, a: vec4(c, own.z * (1 - 0.42 * t), smoothstep(1, 0.6, t) * smoothstep(0, 0.06, own.x) * calms * shown()), b: vec4(isStone ? 1 : 0, 0, 0, 0), hide: own.x <= 0 || own.x >= own.y }
  },
  s => {
    const c = s.a.xy
    if (s.b.x > 1.5) {
      // Two wings with a ragged hem, and a small body between them.
      const x = abs(c.x)
      const top = s.a.z * 0.62 * x * (1.5 - 0.6 * x) + 0.1 * smoothstep(0, 0.3, x) - 0.24 * smoothstep(0.72, 1, x)
      const hem = 0.1 + 0.42 * (1 - x) * (0.55 + 0.45 * abs(cos(x * 8)))
      const wing = smoothstep(0.05, -0.05, c.y - top) * smoothstep(-0.05, 0.05, c.y - top + hem) * smoothstep(1, 0.94, x)
      const body = smoothstep(1.15, 0.85, length(vec2(c.x / 0.12, (c.y + 0.03) / 0.3)))
      const there = 0.94 * max(wing, body) * s.a.w
      return vec4(sqrt(vec3(0.005, 0.0008, 0.0008)) * there, there)
    }
    if (s.b.x > 0.5) {
      // Dark, with a glow along the side that is turned to the lava.
      const edge = dot(c, c) + 0.3 * sin(c.x * 4 + 1) * c.y + 0.16 * sin(c.y * 7)
      const there = smoothstep(0.86, 0.74, edge) * shown()
      const rim = smoothstep(0.1, 0.9, c.y * 0.3 - c.x * 0.2 + 0.7 * edge)
      return vec4(sqrt(vec3(0.004, 0.0008, 0.0008) + vec3(0.4, 0.03, 0.006) * rim) * there, there)
    }
    const heart = exp(-dot(c, c) * 7)
    const halo = 0.25 * square(max(1 - dot(c, c), 0))
    const much = (heart + halo) * s.a.w
    return vec4(vec3(sqrt(hot(s.a.z)) * much), much * 0.3)
  },
)


export default shader({ fps: 30, passes: [grain, rock, folds, crust, mould, beast, mind, air, heat, wind, press, fire, glow, blaze, melt, split, bits, back, lake, fall, dragon, lid, flames, sparks] })
