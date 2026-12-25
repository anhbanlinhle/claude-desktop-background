// A flooded vault under an old reactor. A rusty pipe in the corner leaks sludge that glows: it
// stretches, lets go, lights the wall on its way down and falls into black water, which mirrors it
// all. Someone painted the wall with paint that glows in the dark, and your pointer charges it.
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
import type { Buffer } from 'claude-code/shader'

// `awake` drops to 0 when another theme is picked. `rises` is 1 in a scene that takes over from
// another one. The app holds the old scene still for a good second while it loads the new one, so
// all but the bare vault melts away first: a still wall doesn't look stuck.
const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the bare vault, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3), so this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
/** Smooth noise, 0 to 1, that repeats after `wide`. */
const noise = (x: number, y: number, wide: number) => {
  const ix = mod(floor(x), wide)
  const iy = mod(floor(y), wide)
  const ux = smoothstep(0, 1, fract(x))
  const uy = smoothstep(0, 1, fract(y))
  const jx = mod(ix + 1, wide)
  const jy = mod(iy + 1, wide)
  const a = hash(ix + iy * 57.31)
  const b = hash(jx + iy * 57.31)
  const c = hash(ix + jy * 57.31)
  const d = hash(jx + jy * 57.31)
  return mix(mix(a, b, ux), mix(c, d, ux), uy)
}
const scale = () => clamp(size.y / 945, 0.78, 1.25)
/** A place in points, measured in the scene's own units from the window's top right corner: both below 0. */
const local = (at: vec2) => vec2((at - size) / scale())
/** And back. */
const world = (q: vec2) => vec2(size + q * scale())
/** How high the water stands, in points: where it meets the wall. */
const foot = () => clamp(size.y * 0.155, 64, 240)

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

/** 1 where the app has words: its title bar, the column over the prompt box, and a side panel on either side. */
const words = (at: vec2) => {
  const x = at.x
  const bar = smoothstep(size.y - 62, size.y - 38, at.y)
  const box = prompt()
  const left = box.x * size.x
  const right = box.z * size.x
  const column = smoothstep(left - 60, left + 8, x) * smoothstep(right + 66, right - 8, x)
  // A panel on one side pushes the prompt box to the other: twice as far off center is its width.
  const lean = left + right - size.x
  const panel = lean > 0 ? smoothstep(lean + 60, lean - 4, x) * step(80, lean) : smoothstep(size.x + lean - 60, size.x + lean + 4, x) * step(80, -lean)
  return max(bar, max(column, panel) * step(0.01, box.z))
}

/** Quiet a color where `behind` is 1 (behind words), bright parts most, so the words stay easy to read. */
const calm = (color: vec3, behind: number, keep: number, hard: number) => {
  const bright = dot(color, vec3(0.2126, 0.7152, 0.0722))
  return vec3(color * mix(1, keep / (1 + hard * bright), behind))
}

// ── The vault, drawn once ───────────────────────────────────────────────────
// Four kinds of grain that repeat: broad clouds, fine ones, how far the nearest of many dots of
// all sizes is, and plain noise.
const grain = buffer({ size: [512, 512], once: true, wrap: 'repeat', float: 16 }, p => {
  let broad = 0
  let fine = 0
  let part = 0.5
  let wide = 4
  for (let o = 0; o < 6; o++) {
    broad += part * noise(p.uv.x * wide, p.uv.y * wide + o * 3, wide)
    fine += part * noise(p.uv.x * wide * 5, p.uv.y * wide * 5 + o * 5 + 1, wide * 5)
    part *= 0.5
    wide *= 2
  }
  const at = vec2(p.uv * 24)
  let near = 1
  for (let j = -1; j < 2; j++) {
    for (let i = -1; i < 2; i++) {
      const cell = vec2(floor(at) + vec2(i, j))
      const own = mod(cell.x, 24) + mod(cell.y, 24) * 57.31
      const big = hash(own + 4.3)
      near = min(near, length(vec2(cell + vec2(hash(own + 0.7), hash(own + 9.1)) - at)) / (0.12 + 0.88 * big * big * big))
    }
  }
  return vec4(broad, fine, near, hash(p.cell.x + p.cell.y * 57.31))
})

/** How far the wall stands out at q, how pale it is there, and how much paint is left on it. `up` is the way to the line the paint ends at. */
const relief = (q: vec2, up: number) => {
  const broad = grain.sample(vec2(q / 1130)).x - 0.5
  const mid = grain.sample(vec2(q / 420 + 0.37)).y - 0.5
  const tiny = grain.sample(vec2(q / 118 + 0.61))
  const patch = grain.sample(vec2(q / 760 + vec2(0.13, 0.71)))
  // Cast in panels, with a seam between them and a hole near each corner where they were bolted.
  const col = mod(q.x + 96, 392)
  const row = mod(q.y + 236, 318)
  const seam = min(min(col, 392 - col), min(row, 318 - row)) + mid * 2.4
  const groove = smoothstep(2.7, 0.8, seam)
  const bolt = length(vec2(min(abs(col - 66), abs(col - 326)), min(abs(row - 62), abs(row - 256))))
  const hole = smoothstep(8.6, 6.4, bolt)
  // Air that was trapped in the concrete left pits.
  const pit = smoothstep(0.3, 0.16, tiny.z) * smoothstep(0.4, 0.56, patch.y)
  const thin = abs(grain.sample(vec2(q / 690 + vec2(patch.y, mid) * 0.09 + 0.83)).x - 0.5)
  const crack = smoothstep(0.0062, 0.0012, thin) * smoothstep(0.49, 0.57, patch.x)
  // Old paint up to a line, coming off in flakes, most of it near the line and near the water.
  const worn = 0.5 + 0.16 * smoothstep(-46, 0, up) + 0.1 * smoothstep(0.42, 0.62, patch.x)
  const flake = grain.sample(vec2(q / 260 + 0.19)).y * 0.66 + tiny.y * 0.34
  const paint = smoothstep(worn + 0.012, worn - 0.012, flake) * smoothstep(1.2, -1.2, up + mid * 3)
  const high = 9 * broad + 3.3 * mid + 1.3 * (tiny.y - 0.5) - 1.5 * pit - 2.8 * groove - 5.5 * hole - 1.7 * crack + 1.15 * paint
  // Water has run down it for years: streaks, darkest under the holes and the seams.
  const streak = grain.sample(vec2(q.x / 94, q.y / 1900 + 0.4)).y
  const run = smoothstep(0.5, 0.72, streak) * smoothstep(0.4, 0.62, grain.sample(vec2(q / 980 + 0.52)).x)
  const under = smoothstep(7, 1, abs(min(abs(col - 66), abs(col - 326))) + 2 * mid) * smoothstep(0, 6, min(mod(62 - row, 318), mod(256 - row, 318))) * smoothstep(120, 10, min(mod(62 - row, 318), mod(256 - row, 318)))
  let pale = 0.46 + 0.34 * broad + 0.3 * mid + 0.16 * (tiny.y - 0.5)
  pale = mix(pale, 0.3 + 0.2 * mid + 0.1 * (tiny.y - 0.5), paint)
  pale *= (1 - 0.42 * run) * (1 - 0.4 * under) * (1 - 0.5 * pit) * (1 - 0.72 * groove) * (1 - 0.86 * hole) * (1 - 0.7 * crack)
  return vec3(high, pale, paint)
}

/** Below 0 inside a sign for radiation, 1 being how far its blades reach: three blades around a dot. */
const trefoil = (q: vec2) => {
  const far = length(q)
  // One blade points down, as on a real sign.
  const turn = atan(q.x, -q.y)
  const third = (2 * PI) / 3
  const off = abs(mod(turn + third / 2, third) - third / 2) - PI / 6
  const blade = max(off * far * 0.98, max(far - 1, 0.3 - far))
  return min(far - 0.2, blade)
}

/** How far q is from the line from a to b. */
const stroke = (q: vec2, a: vec2, b: vec2) => {
  const way = vec2(b - a)
  return length(vec2(q - a - way * clamp(dot(q - a, way) / dot(way, way), 0, 1)))
}

// The wall: how pale it is, which way each spot of it faces, and how much paint that glows it holds.
const wall = buffer({ once: true, scale: 1 }, p => {
  const q = local(p.point)
  const line = foot() + 0.42 * (size.y - foot())
  const up = (p.point.y - line) / scale()
  const here = relief(q, up)
  const right = relief(vec2(q + vec2(1.1, 0)), up)
  const above = relief(vec2(q + vec2(0, 1.1)), up + 1.1)
  const n = vec3(normalize(vec3(here.x - right.x, here.x - above.x, 1.5)))
  // Wet and dark where the water has risen and sunk again.
  const tide = (p.point.y - foot()) / scale()
  const damp = smoothstep(34, 6, tide + 26 * (grain.sample(vec2(q.x / 330, 0.3)).x - 0.5) + 14 * (grain.sample(vec2(q.x / 61, 0.7)).y - 0.5))
  // Under the dirt, a great sign for radiation, laid on with a brush, and dust that glows too.
  const tall = size.y - foot()
  const middle = vec2(size.x * 0.5, foot() + tall * 0.5)
  const rough = grain.sample(vec2(q / 210 + 0.47)).y
  const ring = tall * 0.35
  const spot = vec2((p.point - middle) / ring)
  const edge = trefoil(spot) * ring + (rough - 0.5) * 26
  const outer = abs(length(spot) - 1.24) * ring - 9 + (rough - 0.5) * 22
  const brushed = smoothstep(2.4, -2.4, min(edge, outer)) * (0.4 + 0.6 * smoothstep(0.3, 0.56, rough)) * mix(1, 0.62, smoothstep(0.52, 0.6, grain.sample(vec2(q.x / 400, q.y / 74)).y))
  const dust = smoothstep(0.16, 0.05, grain.sample(vec2(q / 300 + 0.29)).z) * smoothstep(0.42, 0.62, grain.sample(vec2(q / 870 + 0.11)).x)
  // Someone counted the days down here, with a finger dipped in that paint.
  let days = 99
  if (abs(q.x + 108) < 90 && abs(q.y + 470) < 40) {
    for (let g = 0; g < 3; g++) {
      for (let j = 0; j < 5; j++) {
        const own = g * 5 + j
        const at = vec2(-176 + 48 * g + 8.6 * j, -484 - 3 * g)
        if (own < 13.5) {
          days = min(days, j > 3.5 ? stroke(q, vec2(at + vec2(-39 + 3 * hash(own), 5)), vec2(at + vec2(-3, 25 + 4 * hash(own + 5)))) : stroke(q, vec2(at + vec2(3 * hash(own), 4 * hash(own + 2))), vec2(at + vec2(3 * hash(own + 7) + 1, 28 + 5 * hash(own + 3)))))
        }
      }
    }
  }
  const counted = smoothstep(2.3, 0.9, days + (rough - 0.5) * 5) * (0.55 + 0.45 * smoothstep(0.34, 0.6, rough))
  return vec4(here.y * (1 - 0.5 * damp), n.x * 0.5 + 0.5, n.y * 0.5 + 0.5, clamp(max(max(brushed * (1 - 0.7 * damp), counted), dust * 0.85), 0, 1))
})

// ── The pipes, drawn once ───────────────────────────────────────────────────
// They fill a piece of the corner this large, in units.
const PIECE = vec2(320, 400)
const ELBOW = vec2(-150, -168)
const TURN = 64
const PIPE = 34
/** The big pipe at q: how far out of its middle line (outward of its bend), how far along it, and which way is outward. */
const spine = (q: vec2) => {
  const d = vec2(q - ELBOW)
  const far = max(length(d), 0.001)
  if (d.x > 0) {
    return vec4(d.y - TURN, d.x, 0, 1)
  }
  if (d.y < 0) {
    return vec4(-d.x - TURN, -(PI / 2) * TURN + d.y, -1, 0)
  }
  return vec4(far - TURN, -atan(-d.x, d.y) * TURN, d.x / far, d.y / far)
}
/** 1 between a and b, with soft ends. */
const between = (x: number, a: number, b: number, soft: number) => smoothstep(a - soft, a + soft, x) * smoothstep(b + soft, b - soft, x)
/** Below 0 inside a box around 0. */
const slab = (x: number, y: number, w: number, h: number) => length(vec2(max(abs(x) - w, 0), max(abs(y) - h, 0))) + min(max(abs(x) - w, abs(y) - h), 0)

/** The mouth of the big pipe, seen from a little below. */
const MOUTH = vec2(-214, -207.5)
const MOUTH_WIDE = vec2(46, 7.5)
/** The dial: where it is, and how wide. */
const DIAL = vec2(-27, -238)
const DIAL_WIDE = 25

/**
 * The metal at q: (x, y) its slope to the sides, z how far outside of it you are (below 0 inside),
 * w which part it is: 0 the big pipe, 1 a flange or a nut, 2 the thin pipe, 3 the dial, 4 the mouth.
 */
const metal = (q: vec2) => {
  let out = 999
  let slope = vec2(0)
  let part = 0
  // The thin pipe behind, straight down and away to the right.
  const low = vec2(q - vec2(4, -338))
  const thin = low.y > 0 ? vec3(q.x + 24, 1, 0) : vec3(-(length(low) - 28), vec2(low / max(length(low), 0.001)) * vec2(-1, -1))
  const joint = between(q.y, -196, -178, 0.7) + between(q.y, -312, -296, 0.7) + between(q.y, -24, -8, 0.7)
  const slim = 7.5 + 3.6 * min(joint, 1)
  const thinOut = abs(thin.x) - slim
  if (thinOut < out) {
    out = thinOut
    slope = vec2(thin.yz * clamp(thin.x / slim, -1, 1))
    part = 2
  }
  // The big one, with two flanges, and beads where it was welded.
  const s = spine(q)
  const seam = between(s.y, 85, 99, 0.6)
  const gasket = between(s.y, 91, 93, 0.5)
  const lip = between(s.y, -140, -127, 0.6)
  const bead = exp(-(s.y * s.y) / 5) + exp(-((s.y + 100.5) * (s.y + 100.5)) / 5)
  const girth = PIPE + 13 * seam - 6 * gasket + 12 * lip + 1.7 * bead
  const open = -140 - s.y
  const bigOut = max(abs(s.x) - girth, open)
  if (bigOut < min(out, 0.6)) {
    out = bigOut
    const along = vec2(s.w, -s.z)
    // The rims of the flanges catch the light on both of their edges.
    const rim = 0.55 * (between(s.y, 97.6, 99.6, 0.5) - between(s.y, 84.4, 86.4, 0.5) + between(s.y, 91.8, 93.2, 0.4) - between(s.y, 90.8, 92.2, 0.4) + between(s.y, -128.6, -126.6, 0.5) - between(s.y, -140.4, -138.4, 0.5)) + 0.5 * bead * sign(s.y > -50 ? s.y : s.y + 100.5) * min(abs(s.y > -50 ? s.y : s.y + 100.5), 1)
    slope = vec2(s.zw * clamp(s.x / girth, -1, 1) + along * rim)
    part = seam + lip > 0.5 ? 1 : 0
  } else {
    out = min(out, bigOut)
  }
  // Nuts on both sides of the flange, all the way round.
  for (let i = 0; i < 4; i++) {
    const round = (i - 1.5) * 0.72
    const across = 42 * sin(round)
    const nut = min(slab(s.y - 80.6, s.x - across, 3.6, 4.6 * cos(round)), slab(s.y - 103.4, s.x - across, 3.6, 4.6 * cos(round))) - 0.8
    if (nut < 0.4 && s.y > 0) {
      out = min(out, nut)
      slope = vec2(s.zw * clamp((s.x - across) / 9 + sin(round) * 0.7, -1, 1) + vec2(s.w, -s.z) * clamp((s.y > 92 ? s.y - 103.4 : s.y - 80.6) / 7, -1, 1))
      part = 1
    }
  }
  // Its mouth, seen a little from below: the ring of the flange around a dark hole.
  const mouth = vec2((q - MOUTH) / MOUTH_WIDE)
  const wide = length(mouth)
  if (wide < 1) {
    out = min(out, (wide - 1) * 7)
    slope = vec2(0, -0.94)
    part = wide < 0.75 ? 4 : 1
  }
  // The dial in front of the thin pipe.
  const face = vec2(q - DIAL)
  const faceOut = length(face) - DIAL_WIDE
  if (faceOut < 0.6) {
    out = min(out, faceOut)
    const ring = between(length(face), DIAL_WIDE - 4.6, DIAL_WIDE + 0.6, 0.5)
    slope = vec2((face / max(length(face), 0.01)) * ((length(face) - (DIAL_WIDE - 2.2)) / 2.6) * ring)
    part = 3
  }
  return vec4(slope, out, part)
}

/** What you see of the dial at `face`, in units from its middle: how light its paint is, and how much of it glows. */
const dial = (face: vec2) => {
  const far = length(face)
  const turn = atan(face.x, face.y)
  const reach = smoothstep(2.18, 2.12, abs(turn))
  const step10 = 0.436
  const off = abs(mod(turn + step10 / 2, step10) - step10 / 2) * far
  const small = step10 / 5
  const offSmall = abs(mod(turn + small / 2, small) - small / 2) * far
  const long = smoothstep(0.95, 0.4, off) * between(far, 13.6, 18.6, 0.4)
  const short = smoothstep(0.6, 0.2, offSmall) * between(far, 16.4, 18.6, 0.4) * 0.6
  const red = smoothstep(1.3, 1.36, turn) * between(far, 11, 12.6, 0.4)
  const mark = smoothstep(0.35, -0.35, trefoil(vec2((face - vec2(0, -11.6)) / 4.4)) * 4.4)
  return vec3(max(long, short) * reach, red * reach, mark)
}

const at2 = (uv: vec2) => vec2((uv - 1) * PIECE)
// Its color, and how far outside of it you are.
const paint = buffer({ size: [640, 800], once: true }, p => {
  const q = at2(p.uv)
  const m = metal(q)
  const s = spine(q)
  const round = m.w < 1.5 ? vec2(s.y / 150, atan(s.x, sqrt(max(47 * 47 - s.x * s.x, 1))) * 0.24) : vec2(q / 150)
  const broad = grain.sample(vec2(round * 0.62 + 0.21))
  const fine = grain.sample(vec2(round * 2.3 + 0.4))
  // Gray paint over steel. Rust has eaten into it from the seams, from below, and in patches.
  const close = exp(-abs(s.y - 92) / 17) + exp(-abs(s.y + 129) / 15) + 0.6 * exp(-abs(s.y) / 7) + 0.6 * exp(-abs(s.y + 100.5) / 7)
  const eaten = broad.y * 0.62 + fine.y * 0.38 + 0.13 * min(close, 1) + (m.w === 2 ? 0.02 : 0) - 0.05 * m.y
  const rust = smoothstep(0.5, 0.56, eaten)
  const bare = smoothstep(0.485, 0.5, eaten) * (1 - rust)
  const scale3 = grain.sample(vec2(round * 5.1 + 0.77))
  const old = vec3(vec3(0.2, 0.235, 0.205) * (0.66 + 0.6 * fine.y) * (1 - 0.3 * smoothstep(0.45, 0.7, broad.x)))
  const red = vec3(mix(vec3(0.115, 0.036, 0.013), vec3(0.4, 0.155, 0.046), smoothstep(0.28, 0.72, scale3.y * 0.7 + fine.x * 0.3)))
  let color = vec3(mix(old, red, rust))
  color = vec3(mix(color, vec3(0.42, 0.41, 0.37), bare * 0.7))
  color = vec3(color * (1 - 0.6 * smoothstep(0.15, 0.05, scale3.z) * rust))
  if (m.w > 3.5) {
    color = vec3(0.012, 0.016, 0.01)
  } else if (m.w > 2.5) {
    const face = vec2(q - DIAL)
    const seen = dial(face)
    const inside = smoothstep(DIAL_WIDE - 4.4, DIAL_WIDE - 5.2, length(face))
    const brass = vec3(vec3(0.3, 0.24, 0.12) * (0.5 + 0.8 * fine.y))
    const plate = vec3(mix(vec3(0.03, 0.035, 0.03) * (0.6 + 0.8 * broad.y), vec3(0.34, 0.03, 0.02), seen.y))
    color = vec3(mix(brass, mix(plate, vec3(0.42, 0.5, 0.34), max(seen.x, seen.z * 0.55)), inside))
  }
  return vec4(sqrt(color), clamp(m.z / 60 + 0.5, 0, 1))
})
// Which way it faces, how much it shines, and what glows by itself.
const shape = buffer({ size: [640, 800], once: true }, p => {
  const q = at2(p.uv)
  const m = metal(q)
  const s = spine(q)
  const round = m.w < 1.5 ? vec2(s.y / 150, atan(s.x, sqrt(max(47 * 47 - s.x * s.x, 1))) * 0.24) : vec2(q / 150)
  const rough = vec2(grain.sample(vec2(round * 3.4 + vec2(0.006, 0) + 0.4)).y - grain.sample(vec2(round * 3.4 - vec2(0.006, 0) + 0.4)).y, grain.sample(vec2(round * 3.4 + vec2(0, 0.006) + 0.4)).y - grain.sample(vec2(round * 3.4 - vec2(0, 0.006) + 0.4)).y)
  const face = vec2(q - DIAL)
  const glass = m.w === 3 ? smoothstep(DIAL_WIDE - 4.4, DIAL_WIDE - 5.2, length(face)) : 0
  const bump = m.w === 3 ? 0 : 1.5
  const seen = dial(face)
  const glows = glass * max(seen.x, seen.z * 0.5)
  return vec4(clamp(m.xy + rough * bump, -1, 1) * 0.5 + 0.5, m.w === 3 ? 0.4 + 0.6 * glass : m.w === 1 ? 0.55 : 0.4, glows)
})

// ── What moves ──────────────────────────────────────────────────────────────
// Where sludge hangs from the pipes: x, y, how fat a drop gets, how long it stretches.
const DRIP = table([
  [-218, -219, 11, 128],
  [-243, -212, 6.4, 66],
  [-190, -213, 6, 60],
  [-229, -215, 4.6, 40],
  [-59.6, -146, 6.6, 83],
  [-54.2, -145.5, 4, 44],
  [-203, -217, 4.4, 46],
  [-24.6, -312, 4.4, 53],
])
// Seconds from one drop to the next, and how far from the wall it falls into the water.
const RIPEN = table([
  [7.4, 34],
  [9.7, 22],
  [6.1, 46],
  [5.3, 28],
  [8.6, 40],
  [6.7, 24],
  [11.9, 18],
  [10.3, 30],
])
const DRIPS = 8
// Sludge that clings to them: x, y, and how far it reaches to the sides and up and down.
const COAT = table([
  [-250, -206, 7, 5.5],
  [-242, -209, 7.5, 8],
  [-230, -211, 9, 9],
  [-217, -214, 11, 11],
  [-204, -212, 9, 9],
  [-191, -210, 7.5, 9],
  [-180, -207, 6.5, 6],
  [-57.2, -98, 3.4, 5.6],
  [-59.6, -108, 2.7, 6],
  [-56.8, -118, 3.2, 7],
  [-60, -129, 2.7, 7],
  [-58.6, -140, 4.6, 7.5],
  [-54.6, -149.5, 6.2, 4.4],
  [-27, -309, 3, 3.8],
  [-21.4, -310.5, 3.3, 3.4],
  [-24.2, -312.6, 3.9, 3.4],
])
const COATS = 16

/** Now and then the leak gets worse for some seconds, and calms down again: 0 to 1. */
const surge = () => {
  const every = 43
  const turn = floor((time + 21) / every)
  const at = time + 21 - turn * every - 6 - 18 * hash(turn + 3.7)
  return smoothstep(0, 2.6, at) * smoothstep(10.5, 5.5, at)
}

/** How far you are above the water, in points, and how far off the wall is, in units. */
const eye = () => size.y * 0.38
const OFF = 1400
/** A place on the water, seen at `at`: across and out from the wall, both 0 to 1, as `pool` has it. */
const onWater = (at: vec2) => {
  const part = eye() / (eye() + max(foot() - at.y, 0))
  const last = eye() / (eye() + foot())
  return vec2(0.5 + (at.x / size.x - 0.5) * part, (1 - part) / (1 - last))
}
const POOL = vec2(224, 64)
/** The size of all of it, in units. */
const spread = () => vec2(size.x / scale(), OFF * (1 - eye() / (eye() + foot())))

// Each press throws one group of blobs at the wall, where they stick, run down and dry up.
const GROUPS = 3
const EACH = 9
const LOOSE = 27
const DUST = 42
const COUNT = 69
const LIFE = 7

// A drum floats in the water: how wide and how long it is, half of each, in units.
const DRUM = vec2(41, 60)
/** Where it floats when nothing moves it, in points: between the prompt box and the window's edge. */
const berth = () => vec2(max(size.x - 104 * scale(), mix(prompt().z, 1, 0.52) * size.x), max(foot() - 58 * scale(), 30))

/** Where the leak is, for all that depends on how close you are to it. */
const LEAK = vec2(-214, -214)

// Two texels each. A blob: (x, y, vx, vy), then (size, seconds left, how far it has run, kind: 1 on
// the wall, 2 thrown up from the water). A mote of dust: (x, y, vx, vy). Then the pointer's eased
// place, its glow and how many presses there have been, with the needle of the dial and how fast it
// turns, and the same of the sign. The last column is the drum: how far it has drifted and how fast,
// how high it rides and how fast that changes, then how far it leans and turns, and how fast.
const bits: Buffer = buffer({ size: [71, 2], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const k = scale()
  const lantern = bits.at(vec2(COUNT, 0))

  if (i > COUNT + 0.5) {
    const rides = bits.at(vec2(COUNT + 1, 0))
    const leans = bits.at(vec2(COUNT + 1, 1))
    const at = vec2(berth() + vec2(rides.x * k, 0))
    // The water under it lifts it, and tips it where one side stands higher.
    const under = onWater(at)
    const side = DRUM.x / spread().x
    const west = pool.sample(vec2(under - vec2(side, 0))).x
    const east = pool.sample(vec2(under + vec2(side, 0))).x
    const lift = (west + east) * 0.9 + 1.5 * sin(time * 0.83) + 0.9 * sin(time * 1.37 + 2)
    let drift = rides.y + ((west - east) * 13 - rides.x * 0.9 - rides.y * 0.9) * now
    let heave = rides.w + ((lift - rides.z) * 22 - rides.w * 2.4) * now
    let tips = leans.y + ((west - east) * 0.3 + 0.03 * sin(time * 0.61) + 0.016 * sin(time * 1.13 + 1) - leans.x * 5.5 - leans.y * 1.1) * now
    let spins = leans.w * exp(-now * 0.55) + (drift * 0.0016 - leans.z * 0.04) * now
    for (const q of pointers) {
      if (!real(q.at, q.was)) {
        continue
      }
      // Your pointer nudges it, and a press gives it a good push.
      const gap = vec2((q.at - at) / k)
      const close = exp(-(gap.x * gap.x) / 3200 - (gap.y * gap.y) / 5200)
      const path = vec2((q.at - q.was) * step(0.0001, q.age))
      const pace = clamp(path.x / max(now, 0.004), -900, 900) * close
      drift += pace * 0.11 * now
      tips += pace * 0.0052 * now
      spins += pace * 0.004 * now
      if (q.down > 0.5 && q.age <= 0) {
        const way = gap.x < 0 ? 1 : -1
        drift += way * 30 * close
        tips += way * 0.62 * close
        spins += way * 0.5 * close
        heave -= 46 * close
      }
    }
    if (first) {
      return vec4(0)
    }
    return p.cell.y < 0.5 ? kept(vec4(clamp(rides.x + drift * now, -70, 40), clamp(drift, -60, 60), clamp(rides.z + heave * now, -16, 16), clamp(heave, -90, 90))) : kept(vec4(clamp(leans.x + tips * now, -0.5, 0.5), clamp(tips, -2, 2), clamp(leans.z + spins * now, -2, 2), clamp(spins, -2, 2)))
  }
  if (i > COUNT - 0.5) {
    let place = vec2(lantern.xy)
    let glows = 0
    let presses = lantern.w
    let push = 0
    let knock = 0
    const hands = bits.at(vec2(COUNT, 1))
    const hung = world(vec2(-122, -200))
    for (const q of pointers) {
      if (!real(q.at, q.was)) {
        continue
      }
      if (q.gone <= 0 && q.down < 0.5) {
        glows = 1
        place = lantern.z < 0.02 ? q.at : vec2(mix(place, q.at, 1 - exp(-now * 9)))
      }
      const path = vec2((q.at - q.was) * step(0.0001, q.age))
      const gap = vec2(hung - q.at)
      push += clamp(path.x / max(now, 0.004), -900, 900) * exp(-dot(gap, gap) / 5200)
      if (q.down > 0.5 && q.age <= 0) {
        presses = mod(presses + 1, GROUPS)
        knock += 1
        push += 900 * exp(-dot(gap, gap) / 9000) * (gap.x < 0 ? -1 : 1)
      }
    }
    if (first) {
      return vec4(0)
    }
    if (p.cell.y < 0.5) {
      return kept(vec4(place, clamp(mix(lantern.z, glows, 1 - exp(-now * 3)), 0, 1), presses))
    }
    // The needle rests low, climbs as you come near the leak, and never keeps quite still.
    const away = vec2(local(place) - LEAK)
    const near = lantern.z * exp(-dot(away, away) / 90000)
    const beat = floor(time * 8)
    const jump = (hash(beat * 1.37) - 0.5) * (0.05 + 0.2 * near + 0.16 * surge())
    const aim = clamp(0.2 + 0.46 * near + 0.5 * surge() + jump, 0, 1)
    const needleGo = (hands.y + ((aim - hands.x) * 90 - hands.y * 9) * now) + knock * 1.6
    const signGo = hands.w + (push * 0.012 + 0.05 * sin(time * 0.7) + 0.03 * sin(time * 1.9) - hands.z * 11 - hands.w * 0.9) * now
    return kept(vec4(clamp(hands.x + needleGo * now, 0, 1.06), clamp(needleGo, -9, 9), clamp(hands.z + signGo * now, -0.7, 0.7), clamp(signGo, -5, 5)))
  }

  const motion = bits.at(vec2(i, 0))
  const more = bits.at(vec2(i, 1))
  let pos = vec2(motion.xy)
  let vel = vec2(motion.zw)

  if (i > LOOSE - 0.5) {
    // Dust that sinks through the air, and turns in the wake of the pointer.
    if (first) {
      pos = vec2(vec2(hash(i + 3.1), hash(i + 5.7)) * size)
    }
    const beat = time * (0.24 + 0.3 * hash(i + 31.1)) + hash(i + 47.7) * 2 * PI
    const deep = hash(i + 8.3)
    const air = vec2(9 * cos(beat) - 4, -(5 + 11 * deep) + 4 * sin(beat * 1.7))
    vel = vec2(mix(vel, air, 1 - exp(-now * 1.1)))
    for (const q of pointers) {
      if (!real(q.at, q.was)) {
        continue
      }
      const path = vec2((q.at - q.was) * step(0.0001, q.age))
      const far = length(path)
      const along = clamp(dot(pos - q.was, path) / max(far * far, 0.01), 0, 1)
      const away = vec2(pos - (q.was + path * along))
      const gap = length(away)
      const pace = min(far / max(now, 0.004), 1200)
      const push = exp((-gap * gap) / 9000) * smoothstep(30, 260, pace) * (1 - exp(-now * 9))
      vel = vec2(mix(vel, vec2((path / max(far, 0.01)) * pace * 0.3 + (away / max(gap, 1)) * pace * 0.14), push))
      if (q.down > 0.5 && q.age <= 0) {
        const out = vec2(pos - q.at)
        const reach = max(length(out), 1)
        vel = vec2(vel + (out / reach) * mix(240, 90, q.over) * exp((-reach * reach) / 26000))
      }
    }
    pos = vec2(pos + vel * now)
    if (pos.y < foot() - 30) {
      pos = vec2(hash(i + time) * size.x, size.y + 20)
      vel = air
    }
    pos = vec2(mod(pos.x + 30, size.x + 60) - 30, min(pos.y, size.y + 40))
    return first ? (p.cell.y < 0.5 ? vec4(pos, 0, 0) : vec4(0)) : kept(p.cell.y < 0.5 ? vec4(pos, vel) : vec4(0))
  }

  let fat = more.x
  let left = max(more.y - now, 0)
  let ran = more.z
  let kind = more.w
  if (left > 0) {
    if (kind > 1.5) {
      vel = vec2(vel + vec2(0, -760 * k * now))
      left = pos.y < foot() - 26 * k && vel.y < 0 ? 0 : left
    } else {
      // Thrown at the wall it stops short, then sinks: the fat ones faster, by fits and starts.
      const sinks = -(1.5 + 0.16 * fat * fat) * k * (0.35 + 1.1 * smoothstep(0.3, 0.7, noise(time * 0.8 + i * 3.7, i, 97)))
      vel = vec2(mix(vel, vec2(0, sinks), 1 - exp(-now * 9)))
      ran = min(ran + (abs(vel.x) < 6 ? max(-vel.y, 0) * now : 0), 64 * k)
      fat = max(fat - now * (0.1 + 0.012 * fat), 0.5)
      left = pos.y < foot() ? 0 : left
    }
    pos = vec2(pos + vel * now)
  }
  for (const q of pointers) {
    if (!real(q.at, q.was) || q.down < 0.5 || q.age > 0) {
      continue
    }
    const group = floor(i / EACH)
    const n = i - group * EACH
    if (abs(group - lantern.w) < 0.5) {
      // Over the app it is a small splash, so that work with the mouse doesn't paint the wall.
      const small = mix(1, 0.55, q.over)
      const wet = q.at.y < foot() - 6
      const own = hash(i + time * 1.3)
      const aim = ((n - 1 + 0.9 * hash(i + time)) / (EACH - 1)) * 2 * PI
      pos = q.at
      ran = 0
      if (wet) {
        kind = 2
        fat = 1.8 + 3.4 * own * own
        vel = vec2(vec2((hash(i + time * 0.7) - 0.5) * 300, 170 + 250 * own) * k * small)
        left = 2.4
      } else {
        kind = 1
        const heavy = n < 3.5
        fat = n < 0.5 ? 12.5 : heavy ? 6 + 4.5 * own : 1.7 + 3.4 * own * own
        vel = n < 0.5 ? vec2(0) : vec2(vec2(cos(aim * (heavy ? 2.6 : 1)), sin(aim * (heavy ? 2.6 : 1))) * (heavy ? 95 + 80 * hash(i + time * 2.1) : 240 + 480 * hash(i + time * 2.1) * (1.15 - own)) * k * small)
        left = LIFE * (0.62 + 0.5 * own) * mix(1, 0.5, q.over)
      }
      fat *= mix(1, 0.66, q.over)
      left = n > mix(EACH, 3.5, q.over) ? 0 : left
    }
  }
  if (first) {
    return vec4(0)
  }
  return kept(p.cell.y < 0.5 ? vec4(pos, vel) : vec4(fat, left, ran, kind))
})

/** Drip i as it hangs now, in units: where from, how long, how fat its end and its thread are, and how far its end has swung. */
const hang = (i: number) => {
  const from = DRIP.at(i)
  const own = ooze.at(vec2(i, 0))
  const more = ooze.at(vec2(i, 1))
  const ripe = own.x
  // It grows slowly, then ever faster until it lets go, and what is left springs back.
  const reach = 0.16 + 0.4 * smoothstep(0, 1, ripe) + 0.44 * pow(ripe, 7) + 0.8 * exp(-more.z * 8.5) * cos(more.z * 15)
  const mends = smoothstep(0, 0.7, more.z)
  return {
    from: vec2(from.xy),
    long: max(from.w * reach - own.w, 3),
    fat: from.z * mix(0.34, 0.6 + 0.4 * smoothstep(0, 0.8, ripe), mends),
    neck: from.z * mix(0.56, 0.15, smoothstep(0.42, 0.98, ripe)) * mix(0.35, 1, mends),
    bend: own.z,
  }
}

// Four texels a drip: (how ripe it is, a number of its own, its swing), (how fast that swings,
// seconds since it let go), the drop that falls from it (x, y, vx, vy), and where the last one
// landed (x, y, seconds since, kind: 1 in the water, 2 on the prompt box).
const NONE = -9000
const ooze: Buffer = buffer({ size: [8, 4], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const k = scale()
  const own = ooze.at(vec2(i, 0))
  const more = ooze.at(vec2(i, 1))
  let drop = ooze.at(vec2(i, 2))
  let hit = ooze.at(vec2(i, 3))
  const me = hang(i)
  const time0 = RIPEN.at(i)
  let ripe = own.x + (now / (time0.x * (0.75 + 0.5 * own.y))) * (1 + 1.6 * surge())
  let swing = vec2(own.zw)
  let go = vec2(more.xy)
  let since = more.z + now
  hit = vec4(hit.xy, hit.z + now, hit.w)

  const tip = world(vec2(me.from + vec2(me.bend, -me.long)))
  let aim = vec2(0)
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    // Sludge is sticky: an end near the pointer reaches for it, and snaps back when you leave.
    const way = vec2((q.at - tip) / k)
    const gap = length(way)
    if (q.gone <= 0 && q.down < 0.5) {
      aim = vec2(way * 0.62 * smoothstep(104, 24, gap) * min(1, 44 / max(gap, 1)))
    }
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    go = vec2(go + clamp(path / max(now, 0.004), -700, 700) * 0.05 * exp((-gap * gap) / 3600))
    if (q.down > 0.5 && q.age <= 0 && gap < 70) {
      ripe = 1
    }
  }
  go = vec2(go + ((aim - swing) * 74 - go * 5) * now)
  swing = vec2(clamp(swing + go * now, -46, 46))

  // The drop on its way down.
  if (drop.x > NONE + 1) {
    drop = vec4(drop.xy + drop.zw * now, drop.z * exp(-now * 0.8), max(drop.w - 700 * k * now, -780 * k))
    const box = prompt()
    const over = drop.x > box.x * size.x + 6 && drop.x < box.z * size.x - 6
    const land = over ? box.w * size.y : foot() - time0.y * k
    if (drop.y < land) {
      hit = vec4(drop.x, land, 0, over ? 2 : 1)
      drop = vec4(NONE, 0, 0, 0)
    }
  }
  if (ripe >= 1) {
    if (drop.x < NONE + 1) {
      drop = vec4(tip, go.x * 0.3 * k, -70 * k)
    }
    ripe = 0
    since = 0
  }
  if (first) {
    return p.cell.y < 0.5 ? vec4(hash(i * 3.3 + 0.4) * 0.9, hash(i + 0.9), 0, 0) : p.cell.y < 1.5 ? vec4(0, 0, 9, 0) : p.cell.y < 2.5 ? vec4(NONE, 0, 0, 0) : vec4(0, 0, 99, 0)
  }
  if (p.cell.y < 0.5) {
    return kept(vec4(ripe, ripe > 0 ? own.y : hash(own.y * 91 + i), swing))
  }
  return p.cell.y < 1.5 ? kept(vec4(go, min(since, 99), 0)) : p.cell.y < 2.5 ? kept(drop) : kept(vec4(hit.xy, min(hit.z, 99), hit.w))
})

// ── The water ───────────────────────────────────────────────────────────────
// How high it stands, how fast that changes, and how much sludge is in it.
const pool: Buffer = buffer({ size: [224, 64], float: 16, repeat: 2 }, p => {
  const now = tick() / 2
  const me = pool.at(p.cell)
  const cell = vec2(spread() / POOL)
  const left = pool.at(vec2(p.cell - vec2(1, 0)))
  const right = pool.at(vec2(p.cell + vec2(1, 0)))
  const down = pool.at(vec2(p.cell - vec2(0, 1)))
  const above = pool.at(vec2(p.cell + vec2(0, 1)))
  const bow = (left.x + right.x - 2 * me.x) / (cell.x * cell.x) + (down.x + above.x - 2 * me.x) / (cell.y * cell.y)
  let go = me.y + 5600 * bow * now
  // It drifts and curls as it thins out.
  const flow = vec2(grain.sample(vec2(p.uv * vec2(1.7, 0.5) + time * 0.006)).xy - 0.5)
  let sludge = pool.sample(vec2(p.uv + flow * vec2(0.06, 0.16) * now)).z
  sludge = (sludge + 0.03 * (left.z + right.z + down.z + above.z - 4 * me.z)) * exp(-now * 0.07)
  for (let i = 0; i < DRIPS; i++) {
    const hit = ooze.at(vec2(i, 3))
    if (hit.w === 1 && hit.z < 0.24) {
      const gap = vec2((p.uv - onWater(vec2(hit.xy))) * spread())
      const heavy = DRIP.at(i).z
      const spot = exp(-dot(gap, gap) / (26 + 13 * heavy))
      go -= spot * heavy * 62 * now * smoothstep(0.24, 0, hit.z) * shown()
      sludge += spot * heavy * 0.8 * now
    }
  }
  for (const q of pointers) {
    if (!real(q.at, q.was) || q.at.y > foot() + 4) {
      continue
    }
    const gap = vec2((p.uv - onWater(q.at)) * spread())
    const pace = min(length(vec2(q.at - q.was)) / max(tick(), 0.004), 900) * step(0.0001, q.age)
    go -= exp(-dot(gap, gap) / 150) * pace * 0.5 * now * (1 - q.down)
    if (q.down > 0.5 && q.age < 0.2) {
      go -= exp(-dot(gap, gap) / 190) * 640 * now * mix(1, 0.4, q.over)
      sludge += exp(-dot(gap, gap) / 260) * 2.6 * now * mix(1, 0.3, q.over)
    }
  }
  const rides = bits.at(vec2(COUNT + 1, 0))
  const float = vec2((p.uv - onWater(vec2(berth() + vec2(rides.x * scale(), 0)))) * spread())
  const off = length(float)
  go += exp(-((off - DRUM.x - 5) * (off - DRUM.x - 5)) / 46) * rides.w * 1.5 * now * shown()
  sludge += exp(-dot(vec2(float - vec2(-14, 26)), vec2(float - vec2(-14, 26))) / 420) * 0.17 * now * shown()
  go *= exp(-now * 1.7)
  const high = (me.x + go * now) * exp(-now * 0.5)
  return first ? vec4(0) : kept(vec4(clamp(high, -9, 9), clamp(go, -90, 90), clamp(sludge, 0, 1.4), 1))
})

// ── The light ───────────────────────────────────────────────────────────────
/** What a glowing blob of this size at `at` (both in units) throws on q: how much, from where, and the haze right around it. */
const lamp = (q: vec2, at: vec2, power: number) => {
  const way = vec2(at - q)
  const far = dot(way, way)
  const falls = 1 + far / 4300
  const much = power * (0.86 / (falls * falls) + 0.14 / (1 + far / 52000))
  return vec4(much, way * (much / sqrt(far + 900)), power * exp(-sqrt(far + 30) / 21))
}
/** How much light a blob gives off that is `fat` units wide. */
const gives = (fat: number) => 0.0052 * fat * fat

// All of it summed up, coarsely: light has no sharp edges here.
const glow = buffer({ size: [160, 90], float: 16 }, p => {
  const q = local(vec2(p.uv * size))
  const k = scale()
  const rush = 1 + 0.7 * surge() + 0.05 * sin(time * 1.7) + 0.04 * sin(time * 2.9 + 1)
  let sum = vec4(lamp(q, vec2(-216, -212), 0.62) + lamp(q, vec2(-58, -128), 0.26))
  for (let i = 0; i < DRIPS; i++) {
    const me = hang(i)
    sum = vec4(sum + lamp(q, vec2(me.from + vec2(me.bend, -me.long)), gives(me.fat)))
    // The light of a drop falls with it, and dies down where it lands.
    const drop = ooze.at(vec2(i, 2))
    const hit = ooze.at(vec2(i, 3))
    const falls = drop.x > NONE + 1
    const left = falls ? 1 : hit.w > 0.5 ? exp(-hit.z * 3.5) : 0
    if (left > 0.01) {
      sum = vec4(sum + lamp(q, local(falls ? vec2(drop.xy) : vec2(hit.xy)), gives(DRIP.at(i).z) * 1.25 * left))
    }
  }
  sum = vec4(sum * rush)
  for (let g = 0; g < GROUPS; g++) {
    const at = bits.at(vec2(g * EACH, 0))
    const me = bits.at(vec2(g * EACH, 1))
    if (me.y > 0) {
      sum = vec4(sum + lamp(q, local(vec2(at.xy)), gives(me.x + 3) * smoothstep(0, 1.6, me.y) * (1 - 0.55 * words(vec2(at.xy)))))
    }
  }
  // The drum leaks too.
  const at = local(vec2(berth() + vec2(bits.at(vec2(COUNT + 1, 0)).x * k, 0)))
  sum = vec4(sum + lamp(q, vec2(at + vec2(-20, 34)), 0.4 * rush * (1 - 0.7 * words(world(at)))))
  // The sludge in the water shines back up.
  for (let j = 0; j < 4; j++) {
    const across = 0.995 - 0.055 * j
    sum = vec4(sum + lamp(q, local(vec2(across * size.x, foot() - 8 * k)), 0.2 * min(pool.sample(vec2(0.5 + (across - 0.5) * 0.94, 0.16)).z, 1.2)))
  }
  sum = vec4(sum * shown())
  const lantern = bits.at(vec2(COUNT, 0))
  const mine = lamp(q, local(vec2(lantern.xy)), 0.1 * lantern.z * shown())
  return vec4(sum.xyz + mine.xyz, sum.w)
})

// The paint on the wall takes in light and gives it back: half of it at once, the rest for long.
// The lights went out just as you came in, so at first all of it still glows.
const charge: Buffer = buffer({ size: [288, 180], float: 16 }, p => {
  const now = tick()
  const last = charge.at(p.cell)
  let light = 0
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const at = vec2(p.uv * size)
    const along = clamp(dot(at - q.was, path) / max(dot(path, path), 0.01), 0, 1)
    const away = vec2(at - (q.was + path * along))
    const far = dot(away, away) / (scale() * scale())
    light += (exp(-far / 5200) + 0.3 * exp(-far / 26000)) * step(q.gone, 0) * (1 + 1.5 * q.down)
  }
  light += 0.5 * surge() * min(glow.sample(p.uv).x, 0.6)
  const quick = mix(last.x, 0, 1 - exp(-now * 1.1)) + light * now * 3.4 * (1 - last.x)
  const slow = mix(last.y, 0, 1 - exp(-now * 0.12)) + light * now * 0.75 * (1 - last.y)
  return first ? vec4(0.5, 1, 0, 1) : kept(vec4(clamp(quick, 0, 1), clamp(slow, 0, 1), 0, 1))
})

// ── The sludge ──────────────────────────────────────────────────────────────
// Every blob adds a soft hill to one field, and there is sludge where that is over a half. So
// blobs that come near each other flow together by themselves, and part with a thread between them.
const gel = buffer({ scale: 1, float: 16 })
const LN2 = 0.6931
const SPRAY = 5
const HILLS = COATS + 2 * DRIPS + DRIPS * SPRAY + LOOSE

/** Hill i: its foot, how wide and high (or fat, and how wide its thread), its thread's length, how it flares where it hangs, its bend, its light. */
const hill = (i: number) => {
  const k = scale()
  let at = vec2(0)
  let wide = vec2(0)
  let tail = 0
  let flare = 0
  let bend = 0
  let light = 1
  let way = vec2(0)
  if (i < COATS) {
    const me = COAT.at(i)
    at = world(vec2(me.xy))
    wide = vec2(me.zw * k * (1 + 0.05 * sin(time * 1.1 + i * 2.3) + 0.1 * surge()))
  } else if (i < COATS + DRIPS) {
    const me = hang(i - COATS)
    at = world(vec2(me.from + vec2(me.bend, -me.long)))
    wide = vec2(vec2(me.fat, me.neck) * k)
    tail = me.long * k
    // At the mouth it spreads into all that hangs there. From a thin run it just goes on.
    flare = me.fat * (me.from.x < -100 ? 0.9 : 0.3) * k
    bend = me.bend * k
  } else if (i < COATS + 2 * DRIPS) {
    const n = i - COATS - DRIPS
    const drop = ooze.at(vec2(n, 2))
    const hit = ooze.at(vec2(n, 3))
    const fat = DRIP.at(n).z * k
    if (drop.x > NONE + 1) {
      // It falls with a thread behind it that it soon takes in.
      const fast = clamp(-drop.w / (780 * k), 0, 1)
      at = vec2(drop.xy)
      wide = vec2(fat * mix(1, 0.84, fast), fat * 0.22)
      tail = fat * mix(6.5, 3.4, smoothstep(0.1, 0.6, fast))
    } else if (hit.w > 1.5 && hit.z < 4.2) {
      // On the prompt box it lies down and dries up.
      const flat = smoothstep(0, 0.22, hit.z)
      const dry = smoothstep(4.2, 2.2, hit.z)
      at = vec2(hit.x, hit.y + fat * 0.12)
      wide = vec2(fat * mix(1, 1.9, flat) * dry, fat * mix(1, 0.52, flat) * dry)
      light = 0.4 + 0.6 * dry
    }
  } else if (i < COATS + 2 * DRIPS + DRIPS * SPRAY) {
    // What a drop throws up where it lands.
    const j = i - COATS - 2 * DRIPS
    const n = floor(j / SPRAY)
    const hit = ooze.at(vec2(n, 3))
    const own = hash(j * 3.1 + floor(hit.x))
    const t = hit.z
    const up = (120 + 170 * own) * k * sqrt(DRIP.at(n).z / 9)
    const high = up * t - 380 * k * t * t
    if (hit.w > 0.5 && t < 0.9 && high > -4) {
      way = vec2((hash(j * 7.7 + floor(hit.x)) - 0.5) * 190, up / k - 760 * t)
      at = vec2(hit.x + way.x * k * t, hit.y + high)
      wide = vec2(vec2(1) * (0.9 + 1.7 * own) * k)
    }
  } else {
    const n = i - COATS - 2 * DRIPS - DRIPS * SPRAY
    const me = bits.at(vec2(n, 1))
    if (me.y > 0) {
      const dry = smoothstep(0, 1.6, me.y)
      at = vec2(bits.at(vec2(n, 0)).xy)
      tail = me.w > 1.5 ? 0 : me.z
      wide = vec2(vec2(me.x, tail > 0.5 ? me.x * 0.4 : me.x) * k * (0.3 + 0.7 * dry))
      way = tail > 0.5 ? vec2(0) : vec2(bits.at(vec2(n, 0)).zw / k)
      light = 0.35 + 0.65 * dry
    }
  }
  // What flies is drawn out along its way.
  const pace = length(way)
  const drawn = 0.9 * smoothstep(60, 620, pace)
  const turn = pace > 1 ? vec2(way / pace) : vec2(1, 0)
  return { at, wide: vec2(wide * vec2(1 + drawn, 1 - 0.4 * drawn) * sqrt(shown())), tail, flare, bend, light, turn }
}

const swell = shapes(
  { count: 6, instances: HILLS, cover: 0.12, into: gel, blend: 'add', clear: true },
  (vertex, i) => {
    const me = hill(i)
    const side = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : 0, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : 0)
    const thin = me.tail > 0.5
    const reach = 2.6
    const x = me.wide.x * reach + max(me.flare, 0)
    // A drip bends away from where it hangs, so its box holds both of its ends.
    const low = vec2(-x - max(me.bend, 0), -(thin ? me.wide.x : me.wide.y) * reach)
    const high = vec2(x + max(-me.bend, 0), thin ? max(me.tail + max(me.flare * 1.6, me.wide.x * 1.5), me.wide.x * reach) : me.wide.y * reach)
    const off = vec2(mix(low, high, side))
    const spun = vec2(off.x * me.turn.x - off.y * me.turn.y, off.x * me.turn.y + off.y * me.turn.x)
    return {
      at: ((me.at + spun) / size) * 2 - 1,
      a: vec4(off, me.wide),
      b: vec4(me.tail, me.flare, me.bend, me.light),
      hide: me.wide.x < 0.4,
    }
  },
  s => {
    const fat = s.a.z
    const up = max(s.a.y, 0)
    let round = fat
    let out = 0
    let fades = 1
    if (s.b.x > 0.5) {
      const part = clamp(up / s.b.x, 0, 1)
      // From its fat end into its thread, and wide again where it hangs. Its thread bends.
      const hangs = s.b.y > 0 ? 1 : 0
      const thread = mix(s.a.w, s.a.w * 0.25, part * (1 - hangs))
      round = mix(fat, thread, smoothstep(0, 2.5 * fat, up)) + s.b.y * exp(-max(s.b.x - up, 0) / (0.5 * s.b.y + 0.01)) * hangs
      const x = s.a.x + s.b.z * part * part * (1.5 - 0.5 * part)
      out = (x * x) / (round * round) + (s.a.y < 0 ? (s.a.y * s.a.y) / (fat * fat) : 0)
      fades = mix(smoothstep(1, 0.72, up / s.b.x), smoothstep(s.b.x + max(s.b.y * 1.6, fat * 1.5), s.b.x, up), hangs)
      // However short its thread, its end stays round.
      const head = (s.a.x * s.a.x + s.a.y * s.a.y) / (fat * fat)
      if (hangs < 0.5 && exp(-LN2 * head) > exp(-LN2 * out) * fades) {
        out = head
        round = fat
        fades = 1
      }
    } else {
      const e = vec2(s.a.xy / vec2(s.a.zw))
      out = dot(e, e)
      round = min(s.a.z, s.a.w)
    }
    const much = exp(-LN2 * out) * fades * smoothstep(7, 5.4, out)
    return vec4(much, much * round, much * s.b.w, much)
  },
)

/** How thick the sludge is, in points, where the field is this: round like a drop, flatter where much of it lies together. */
const thick = (f: vec4) => (f.x > 0.5 ? (f.y / max(f.x, 0.001)) * sqrt(max(1 + log(max(f.x, 0.001)) / LN2, 0)) : 0)

const DEEP = vec3(0.012, 0.15, 0.012)
const BODY = vec3(0.085, 0.52, 0.026)
const CORE = vec3(0.5, 0.95, 0.1)
/** The sludge over a color: \`f\` is the field there, \`high\` how thick it is, \`slope\` which way it falls off, \`at\` a place in it, and \`much\` how brightly it shows. */
const sludge = (under: vec3, f: vec4, high: number, slope: vec2, at: vec2, much: number) => {
  const cover = smoothstep(0.45, 0.55, f.x)
  const n = vec3(normalize(vec3(slope, 1)))
  // Thick and thin strands turn in it, drawn out downward, and it bends what you see of them.
  const strand = grain.sample(vec2(vec2(at.x / 96 + n.x * 0.06, at.y / 250 + n.y * 0.05 + time * 0.011)))
  const dots = grain.sample(vec2(at / 210 + n.xy * 0.03 + vec2(0, time * 0.01)))
  // It gives off light all through, so it is as bright as it is thick: clear and dark green at its
  // edges, nearly yellow at its heart.
  const deep = max(high, 0) * (0.62 + 0.85 * strand.y) * clamp(f.z / max(f.x, 0.001), 0, 1)
  const glows = 1 - exp(-deep / 6.2)
  let color = vec3(mix(vec3(mix(DEEP, BODY, smoothstep(0.02, 0.5, glows))), CORE, smoothstep(0.42, 1, glows) * smoothstep(0.1, 0.9, much)) * (0.25 + 0.95 * glows))
  // Bubbles hang in it, and light gathers in each.
  const bubble = smoothstep(0.34, 0.1, dots.z) * smoothstep(3, 8, high)
  color = vec3(color * (1 + 0.5 * bubble) * (1 - 0.16 * smoothstep(0.52, 0.4, dots.z) * smoothstep(0.3, 0.4, dots.z)))
  color = vec3(color + under * exp(-high / 2.6) * vec3(0.5, 0.95, 0.42))
  // It is wet: a small hard light from the upper left and the pale ceiling along its upper edges.
  const shine = max(dot(n, vec3(-0.3254, 0.4804, 0.8145)), 0)
  const rim = 1 - n.z
  color = vec3(color + vec3(0.7, 0.9, 0.66) * (0.8 * pow(shine, 150) + 0.05 * pow(shine, 14)) + vec3(0.1, 0.15, 0.12) * rim * rim * (0.4 + 0.6 * max(n.y, 0)))
  return vec3(mix(under, vec3(color * much), cover))
}

// ── The picture above the water ─────────────────────────────────────────────
const LIGHT = vec3(0.3, 1, 0.2)
const AIR = vec3(0.0052, 0.0088, 0.0066)
const LUME = vec3(0.16, 0.62, 0.2)

const vault = buffer({}, p => {
  const here = shown()
  const q = local(p.point)
  const spot = wall.sample(p.uv)
  const light = glow.sample(p.uv)
  const lean = vec2(spot.yz * 2 - 1)
  const n = vec3(lean, sqrt(max(1 - dot(lean, lean), 0.05)))
  const from = vec3(normalize(vec3(light.yz / max(light.x, 0.0004), 0.36)))
  // The bare vault keeps a trace of light from the corner, whatever else there is.
  const off = length(vec2(q - LEAK))
  const plain = 0.03 * exp(-off / 300) + 0.007 * exp(-off / 900)
  // The pipes stand off the wall and throw their shadows away from the light, wherever it is just now.
  const piece = vec2(q / PIECE + 1)
  const close = paint.sample(vec2(piece + (from.xy * 13) / PIECE)).w
  const wide = paint.sample(vec2(piece + (from.xy * 31) / PIECE)).w
  const shade = mix(1, 0.24 + 0.76 * smoothstep(0.42, 0.62, close) * smoothstep(0.3, 0.78, wide), here * step(-PIECE.y - 30, q.y) * step(-PIECE.x - 30, q.x))
  let color = vec3(LIGHT * spot.x * (plain + light.x * shade * max(dot(n, from), 0) * 1.5) + AIR * spot.x * (1 + 0.5 * n.y))
  // Damp concrete shines a little where it faces the light.
  color = vec3(color + LIGHT * 0.05 * light.x * shade * pow(max(dot(n, vec3(normalize(vec3(from + vec3(0, 0, 1))))), 0), 26))
  const kept2 = charge.sample(p.uv)
  color = vec3(color + LUME * spot.w * (0.0045 + 0.32 * kept2.x + 0.2 * kept2.y) * here)

  if (piece.x > 0 && piece.y > 0) {
    const m = paint.sample(piece)
    const s = shape.sample(piece)
    const cover = smoothstep(0.7, -0.7, (m.w - 0.5) * 60 * scale()) * here
    const face = vec2(s.xy * 2 - 1)
    const facing = vec3(face, sqrt(max(1 - dot(face, face), 0.02)))
    const lit = max(dot(facing, vec3(normalize(vec3(light.yz / max(light.x, 0.0004), 0.2)))), 0)
    const base = vec3(m.rgb * m.rgb)
    const gleam = pow(max(dot(facing, vec3(normalize(vec3(from + vec3(0, 0, 1))))), 0), 34) * s.z
    // Little light comes from above: just enough to tell the pipe from the wall.
    const rim = max(dot(facing, vec3(-0.45, 0.86, 0.24)), 0)
    const steel = vec3(base * (LIGHT * light.x * (lit * 1.9 + 0.1) + vec3(0.024, 0.032, 0.03) * (0.35 + rim * rim * 1.9)) + LIGHT * gleam * light.x * 0.32 + vec3(0.42, 0.95, 0.34) * s.w * 0.34)
    color = vec3(mix(color, steel, cover))
  }

  // What comes out of the mouth of the pipe comes from behind its near edge.
  const lip = (q.x - MOUTH.x) / MOUTH_WIDE.x
  const inside = abs(lip) < 1.25 ? smoothstep(0.7, -0.7, q.y - MOUTH.y - MOUTH_WIDE.y * sqrt(max(1 - lip * lip, 0))) : 1
  const f = vec4(gel.sample(p.uv) * (q.y > MOUTH.y - 1 && q.y < MOUTH.y + 40 ? inside : 1))
  const quiet = mix(1, 0.42, words(p.point))
  if (f.x > 0.4) {
    const one = vec2(1 / size)
    const right = thick(gel.sample(vec2(p.uv + vec2(one.x, 0))))
    const left = thick(gel.sample(vec2(p.uv - vec2(one.x, 0))))
    const top = thick(gel.sample(vec2(p.uv + vec2(0, one.y))))
    const low = thick(gel.sample(vec2(p.uv - vec2(0, one.y))))
    color = sludge(color, f, thick(f), vec2(vec2(left - right, low - top) / 2), q, quiet)
  }
  // Damp air glows around it.
  color = vec3(color + LIGHT * (0.11 * light.w + 0.014 * light.x) * quiet)
  return vec4(sqrt(color), 1)
})

// The sign that hangs from the pipe by a wire, and swings.
const HOOK = vec2(-122, -137)
const triangle = (x: number, y: number, r: number) => {
  let a = abs(x) - r
  let b = y + r / 1.7320508
  if (a + 1.7320508 * b > 0) {
    const c = (a - 1.7320508 * b) / 2
    b = (-1.7320508 * a - b) / 2
    a = c
  }
  a -= clamp(a, -2 * r, 0)
  return -length(vec2(a, b)) * (b < 0 ? -1 : 1)
}
const plate = shapes(
  { count: 6, instances: 1, cover: 0.03, into: vault },
  vertex => {
    const side = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : 0, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : 0)
    const q = vec2(mix(vec2(-62, -118), vec2(76, 8), side))
    const turn = bits.at(vec2(COUNT, 1)).z
    const at = world(vec2(HOOK + vec2(q.x * cos(turn) - q.y * sin(turn), q.x * sin(turn) + q.y * cos(turn))))
    return { at: (at / size) * 2 - 1, a: vec4(q, turn, shown()), b: vec4(at, 0, 0), hide: shown() < 0.01 }
  },
  s => {
    const q = vec2(s.a.xy)
    const edge = triangle(q.x, q.y + 66, 38) - 5
    const fine = grain.sample(vec2(q / 120 + 0.31))
    const broad = grain.sample(vec2(q / 260 + 0.12))
    const mark = trefoil(vec2((q - vec2(0, -66)) / 16.5)) * 16.5
    const line = abs(edge + 6.4) - 1.7
    const black = smoothstep(0.7, -0.7, min(mark, line) + (fine.y - 0.5) * 2.2)
    // The enamel has chipped off at its rim and its hole, and rust runs down from there.
    const hole = length(vec2(q - vec2(0, -26)))
    const worn = fine.y * 0.6 + broad.y * 0.4 + 0.17 * smoothstep(-7, 0, edge) + 0.2 * smoothstep(13, 3, hole) + 0.1 * smoothstep(-84, -96, q.y)
    const rust = smoothstep(0.6, 0.64, worn)
    const streak = smoothstep(0.55, 0.75, grain.sample(vec2(q.x / 60, q.y / 700)).y) * 0.45
    const enamel = vec3(mix(vec3(0.62, 0.41, 0.022), vec3(0.016, 0.015, 0.012), black) * (0.8 + 0.4 * broad.y) * (1 - streak))
    const base = vec3(mix(enamel, vec3(mix(vec3(0.1, 0.034, 0.013), vec3(0.32, 0.12, 0.036), fine.y)), rust))
    const light = glow.sample(s.uv)
    const bump = vec2(vec2(grain.sample(vec2(q / 120 + vec2(0.317, 0.31))).y - fine.y, grain.sample(vec2(q / 120 + vec2(0.31, 0.317))).y - fine.y) * 2.2)
    const bevel = smoothstep(-2.2, 0, edge)
    const n = vec3(normalize(vec3(bump + vec2(q.x / 60, (q.y + 66) / 60) * bevel, 1)))
    const from = vec3(normalize(vec3(light.yz / max(light.x, 0.0004), 0.62)))
    const gleam = pow(max(dot(n, vec3(normalize(vec3(from + vec3(0, 0, 1))))), 0), 40)
    const lit = vec3(base * (vec3(0.5, 1, 0.3) * light.x * max(dot(n, from), 0) * 2.3 + vec3(0.02, 0.024, 0.02) * (1 + 0.7 * n.y)) + LIGHT * gleam * light.x * 0.1)
    const cover = smoothstep(0.6, -0.6, edge) * smoothstep(2, 3, hole)
    const wire = smoothstep(1.1, 0.4, abs(abs(q.x) - 2.6 * smoothstep(-26, 0, q.y) * (1 - 0.3 * smoothstep(-6, 0, q.y)))) * step(-26, q.y) * step(q.y, 3)
    const steel = vec3(LIGHT * light.x * 0.22 + 0.01)
    // Its shadow on the wall behind it, away from the leak.
    const dark = 0.6 * smoothstep(9, -12, triangle(q.x - 14, q.y + 60, 38) - 5)
    const top = max(cover, wire)
    const color = vec3(mix(steel, lit, cover))
    return vec4(vec4(vec3(sqrt(color) * top), top + (1 - top) * dark) * s.a.w)
  },
)

// The needle of the dial.
const needle = shapes(
  { count: 6, instances: 1, cover: 0.004, into: vault },
  vertex => {
    const side = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : -1, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : 0)
    const turn = mix(-2.1, 2.1, bits.at(vec2(COUNT, 1)).x)
    const q = vec2(side.x * 3.4, mix(-7, 17.5, side.y))
    const at = world(vec2(DIAL + vec2(q.x * cos(turn) + q.y * sin(turn), q.y * cos(turn) - q.x * sin(turn))))
    return { at: (at / size) * 2 - 1, a: vec4(q, 0, shown()), hide: shown() < 0.01 }
  },
  s => {
    const wide = mix(1.5, 0.35, smoothstep(-6, 17, s.a.y))
    const body = smoothstep(wide + 0.45, wide - 0.35, abs(s.a.x)) * step(s.a.y, 17)
    const hub = smoothstep(3.1, 2.3, length(vec2(s.a.xy)))
    const cover = max(body, hub) * s.a.w
    const color = vec3(mix(vec3(0.34, 0.8, 0.26), vec3(0.05, 0.06, 0.045), hub))
    return vec4(vec3(sqrt(color) * cover), cover)
  },
)

// ── The whole picture ───────────────────────────────────────────────────────
/** Which way the water leans at \`at\` (as onWater has it): long low waves that cross in patches, and all that has touched it. */
const leaning = (at: vec2) => {
  const step1 = vec2(1 / POOL)
  const cell = vec2(spread() / POOL)
  const lie = vec2((pool.sample(vec2(at + vec2(step1.x, 0))).x - pool.sample(vec2(at - vec2(step1.x, 0))).x) / cell.x, (pool.sample(vec2(at + vec2(0, step1.y))).x - pool.sample(vec2(at - vec2(0, step1.y))).x) / cell.y)
  const plane = vec2(at * spread())
  const drift = grain.sample(vec2(plane / vec2(1300, 900) + vec2(time * 0.0035, 0)))
  const calmer = 0.3 + 1.25 * smoothstep(0.36, 0.64, drift.x)
  const late = drift.x * 9
  const a = cos(plane.x * 0.019 + plane.y * 0.047 + time * 0.8 + late) * 0.013
  const b = cos(plane.x * -0.031 + plane.y * 0.082 + time * 1.05 + late) * 0.013
  const c = cos(plane.x * 0.052 + plane.y * 0.131 - time * 1.35 + late) * 0.011
  const d = cos(plane.x * -0.079 + plane.y * 0.193 + time * 1.7 - late) * 0.009
  return vec2(lie * 0.5 + vec2(0.37 * a - 0.35 * b + 0.37 * c - 0.38 * d, a + b + c + d) * calmer)
}

const back = picture(p => {
  const here = shown()
  const k = scale()
  const below = foot() - p.point.y
  const above = vec3(vault.at(p.cell).rgb)
  let color = vec3(above * above)
  const slow = vec2(p.point / k)
  const light = glow.sample(p.uv)
  if (below > 0) {
    const at = onWater(p.point)
    const tilt = vec2(leaning(at) * here)
    // A wave that leans toward you moves what it mirrors up or down, much more than to a side.
    const away = at.y * spread().y * k
    const seen = vec2(p.point.x + tilt.x * away * 2.2, foot() + max(below + tilt.y * away * 5.5, 0) + 1)
    const blur = 1 + below * 0.075
    const a = vault.sample(vec2(seen / size)).rgb
    const b = vault.sample(vec2((seen + vec2(0, blur)) / size)).rgb
    const c = vault.sample(vec2((seen - vec2(0, min(blur, seen.y - foot()))) / size)).rgb
    const mirror = vec3((a * a + b * b + c * c) / 3)
    // Seen from close by, water mirrors less and lets you look in. So does a wave that faces you.
    const glances = mix(0.8, 0.42, smoothstep(0, foot(), below)) * clamp(1 - tilt.y * 5, 0.5, 1.4)
    const mass = pool.sample(at).z
    const plane = vec2(at * spread())
    const wisp = 0.45 + 1.1 * grain.sample(vec2(plane / vec2(260, 150) + tilt * 0.3 + vec2(time * 0.005, -time * 0.008))).y
    const glows = 1 - exp(-mass * wisp * 1.7)
    color = vec3(mirror * glances * vec3(0.82, 1, 0.86) + vec3(0.0014, 0.0034, 0.0027) + (vec3(mix(DEEP, BODY, smoothstep(0.05, 0.9, glows))) * glows * 0.62 + CORE * pow(glows, 4) * 0.2) * here * (1 + 0.5 * surge()))
    // Where it meets the wall it climbs a little and catches the light.
    color = vec3(color + LIGHT * light.x * 0.22 * exp((-below * below) / (2.2 * k)) * here)
  }
  // Mist hangs over it, and shows where the light is.
  const banks = grain.sample(vec2(slow / vec2(760, 300) + vec2(time * 0.0052, 0))).x * 0.6 + grain.sample(vec2(slow / vec2(420, 190) + vec2(-time * 0.0074, time * 0.002))).x * 0.4
  const lies = exp(-abs(below + 26 * k) / (74 * k))
  color = vec3(color + LIGHT * vec3(0.8, 1, 1.1) * smoothstep(0.34, 0.74, banks) * (0.075 * light.x + 0.0036 * here) * (0.22 + lies))
  color = calm(color, words(p.point), 0.72, 5)
  const noisy = (fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 150
  return vec4(vec3(sqrt(color) + noisy), 1)
})

// ── The drum ────────────────────────────────────────────────────────────────
// We look down on it by about this much: it shows its lid, and stands in front of the wall.
const TIPPED = 0.3
/** A run of sludge down its side at \`round\`, \`wide\` across: how far you are into it, and which way it falls off. */
const drum = shapes(
  { count: 6, instances: 1, cover: 0.05 },
  vertex => {
    const side = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : 0, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : 0)
    const rides = bits.at(vec2(COUNT + 1, 0))
    const leans = bits.at(vec2(COUNT + 1, 1))
    const k = scale()
    const q = vec2(mix(vec2(-84, -88), vec2(84, 92), side))
    const middle = vec2(berth() + vec2(rides.x * k, 0))
    return { at: ((middle + q * k) / size) * 2 - 1, a: vec4(q, leans.x - 0.33, leans.z), b: vec4(rides.z + 9, 1 - 0.72 * words(middle), 0, 0), hide: shown() < 0.01 }
  },
  s => {
    const c = cos(s.a.z)
    const t = sin(s.a.z)
    const R = DRUM.x
    const L = DRUM.y
    let q = vec2(s.a.xy)
    // Where the water cuts it, seen from above: a bow around its near side.
    const front = -TIPPED * sqrt(max(R * R - q.x * q.x, 0))
    const wet = q.y < front ? 1 : 0
    const deep = front - q.y
    const water = onWater(s.point)
    if (wet > 0.5) {
      const tilt = leaning(water)
      q = vec2(q.x + tilt.x * 60, front + max(deep + tilt.y * (30 + deep * 3), 0))
    }
    const d = vec2(q - vec2(0, s.b.x))
    // Across it, along it, and toward us: its side is round, so the hoops around it are bows.
    const flat = d.x * c - d.y * t
    let near = sqrt(max(R * R - flat * flat, 0))
    const across = flat - TIPPED * near * t
    near = sqrt(max(R * R - across * across, 0))
    const along = d.x * t + d.y * c + TIPPED * near * c
    const hoops = exp(-((along - 19) * (along - 19)) / 6) + exp(-((along + 19) * (along + 19)) / 6)
    const rims = exp(-((along - L + 2) * (along - L + 2)) / 7) + exp(-((along + L - 2) * (along + L - 2)) / 7)
    const girth = R + 1.7 * min(hoops + rims, 1)
    const round = R * atan(across, max(near, 0.001)) + s.a.w * R
    const side = min(girth - abs(flat), L - along)

    // Its lid: a disc that we see from above.
    const g = vec2(d - vec2(t, c) * L)
    const lidX = g.x / c
    const lidZ = -(g.y + lidX * t) / TIPPED
    const lidR = length(vec2(lidX, lidZ))
    const onLid = wet < 0.5 ? smoothstep(R + 1.6, R + 0.2, lidR) : 0

    const light = glow.sample(s.uv)
    const from = vec3(normalize(vec3(light.yz / max(light.x, 0.0004), 0.3)))
    const fine = grain.sample(vec2(round / 118 + 0.2, along / 118 + 0.6))
    const broad = grain.sample(vec2(round / 330 + 0.71, along / 330 + 0.15))
    const dent = grain.sample(vec2((round + 5) / 330 + 0.71, along / 330 + 0.15)).x - broad.x
    // Yellow enamel with the sign on it, scratched, rusty at its hoops and rims, dirty near the water.
    const sign3 = trefoil(vec2(vec2(round - 15, along - 38.5) / 14)) * 14
    const black = smoothstep(0.6, -0.6, sign3 + (fine.y - 0.5) * 2.4)
    const worn = fine.y * 0.62 + broad.y * 0.38 + 0.1 * min(hoops, 1) + 0.16 * min(rims, 1) + 0.1 * smoothstep(16, 0, abs(q.y - front))
    const rust = smoothstep(0.55, 0.63, worn + (grain.sample(vec2(round / 47, along / 47)).y - 0.5) * 0.16)
    const streak = smoothstep(0.5, 0.72, grain.sample(vec2(round / 74, along / 900 + 0.3)).y) * 0.5
    const enamel = vec3(mix(vec3(0.56, 0.36, 0.02), vec3(0.014, 0.014, 0.011), black) * (0.75 + 0.5 * broad.y) * (1 - streak))
    const metal2 = vec3(mix(vec3(0.085, 0.03, 0.012), vec3(0.3, 0.11, 0.034), fine.y))
    let base = vec3(mix(enamel, metal2, rust))
    let n = vec3((across / R) * c, (-across / R) * t + (TIPPED * near) / R, near / R)
    const bulge = (along - 19) * exp(-((along - 19) * (along - 19)) / 6) + (along + 19) * exp(-((along + 19) * (along + 19)) / 6) + (along - L + 2) * exp(-((along - L + 2) * (along - L + 2)) / 7)
    n = vec3(n + vec3(t, c, 0) * bulge * 0.42 + vec3(1, 0.3, 0) * dent * 4 + vec3(0.6, 1, 0) * (fine.y - 0.5) * 0.35)

    // It leaks from under its lid: one long run down to the water, and a short one beside it.
    const beads = along - L + mod(time * 7, 190)
    const run = -17 + 3 * sin(along * 0.07 + 1) + 1.2 * sin(along * 0.19)
    const runWide = 3.7 + 1.5 * sin(along * 0.11 + 2) + 2.4 * exp((-beads * beads) / 26) + 4 * smoothstep(L - 16, L, along)
    const short = -4.5 + 1.2 * sin(along * 0.13)
    const drops = 36 + 6 * sin(time * 0.21)
    const shortWide = (1.9 + 1.9 * exp(-((along - drops) * (along - drops)) / 14) + 2.6 * smoothstep(L - 9, L, along)) * smoothstep(drops - 4, drops - 1, along)
    const e1 = (round - run) / runWide
    const e2 = shortWide > 0.4 ? (round - short) / shortWide : 9
    let field = exp(-LN2 * e1 * e1) + exp(-LN2 * e2 * e2)
    let fat = e1 * e1 < e2 * e2 ? runWide : shortWide
    let slope = vec2(vec2(c, -t) * (e1 * e1 < e2 * e2 ? e1 : e2) * 0.95)
    let glowNear = exp(-abs(round - run) / 10) + 0.5 * exp(-abs(round - short) / 7) * smoothstep(drops - 12, drops, along)

    if (onLid > 0) {
      // The lid: a raised rim, a pressed ring, a cap, and a pool that stands on it.
      const rim = exp(-((lidR - R + 1) * (lidR - R + 1)) / 3)
      const step2 = exp(-((lidR - R + 7) * (lidR - R + 7)) / 3)
      const cap = length(vec2(lidX - 15, lidZ + 8))
      const out = vec2(vec2(lidX, lidZ) / max(lidR, 0.01))
      const lean3 = (lidR - R + 1) * rim * 0.5 - (lidR - R + 7) * step2 * 0.4 + (cap < 9 ? smoothstep(5.5, 7, cap) * 0.5 : 0)
      const flatLid = vec3(normalize(vec3(t + out.x * lean3, c, TIPPED + out.y * lean3 + (fine.y - 0.5) * 0.2)))
      n = vec3(mix(n, flatLid, onLid))
      const old = grain.sample(vec2(lidX / 140 + 0.4, lidZ / 140 + 0.8))
      const lidRust = smoothstep(0.5, 0.58, old.y * 0.7 + old.x * 0.3 + 0.14 * rim)
      base = vec3(mix(base, vec3(mix(vec3(0.5, 0.32, 0.02) * (0.7 + 0.5 * old.x) * (1 - 0.4 * step2), metal2, lidRust)), onLid))
      const spill = length(vec2((lidX + 12) / 19, (lidZ - 20) / 22)) + (old.x - 0.5) * 0.9
      const poolField = exp(-LN2 * spill * spill * 1.1)
      field = mix(field, poolField + (lidZ > 0 ? field * smoothstep(R - 9, R, lidR) : 0), onLid)
      fat = mix(fat, 7, onLid)
      slope = vec2(slope * (1 - onLid) + vec2(out.x, -out.y * TIPPED) * onLid * smoothstep(0.75, 1.1, spill) * 0.6)
      glowNear = mix(glowNear, 1.3 * exp(-max(spill - 1, 0) * 1.8), onLid)
    }
    n = vec3(normalize(n))
    const facing = max(dot(n, from), 0)
    const gleam = pow(max(dot(n, vec3(normalize(vec3(from + vec3(0, 0, 1))))), 0), 30)
    // The glowing water lights it from below.
    const mass = pool.sample(water).z
    const up = exp(-max(q.y - front, 0) / 26)
    let color = vec3(base * (vec3(0.42, 1, 0.26) * (light.x * (facing * 1.7 + 0.1) + 0.55 * glowNear + 0.24 * mass * up * (0.6 - 0.5 * n.y)) + vec3(0.02, 0.026, 0.022) * (0.5 + 0.9 * max(n.y, 0))) + LIGHT * gleam * light.x * 0.22 * (1 - rust))
    color = vec3(color * (1 - 0.6 * smoothstep(5, 0, q.y - front) * (1 - wet)))
    const f = vec4(field, field * fat, field, field)
    color = sludge(color, f, field > 0.5 ? fat * sqrt(max(1 + log(field) / LN2, 0)) : 0, slope, vec2(round, along), 1)
    // What it mirrors fades out toward its top.
    const cover = max(smoothstep(-0.5, 0.7, side), onLid) * shown() * (wet > 0.5 ? smoothstep(L - 1, L - 24, along) : 1)
    const fades = wet > 0.5 ? 0.8 * exp(-deep / 38) : 1
    color = vec3(color * (wet > 0.5 ? vec3(0.62, 0.8, 0.66) : vec3(1)) + LIGHT * (light.x + 0.3 * mass) * 0.3 * exp(-(deep * deep) / 1.6))
    const alpha = cover * fades
    return vec4(vec3(sqrt(vec3(color * s.b.y)) * alpha), alpha)
  },
)

// Dust in the air, lit by what is near. A few motes are close to you and out of focus.
const motes = shapes(
  { count: 6, instances: DUST, cover: 0.03 },
  (vertex, i) => {
    const side = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : -1, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : -1)
    const at = vec2(bits.at(vec2(i + LOOSE, 0)).xy)
    const deep = hash(i + LOOSE + 8.3)
    const close = smoothstep(0.86, 1, deep)
    const wide = (0.9 + 1.1 * deep + 6.5 * close) * scale()
    const light = glow.sample(vec2(at / size))
    const much = (0.07 + 2.6 * light.x) * mix(1, 0.2, close) * (0.55 + 0.45 * sin(time * (0.7 + hash(i)) + i)) * shown() * (1 - 0.72 * words(at))
    return { at: ((at + side * (wide + 1)) / size) * 2 - 1, a: vec4(side * (wide + 1), wide, clamp(much, 0, 1)), b: vec4(close, 0, 0, 0), hide: at.y < foot() || much < 0.02 }
  },
  s => {
    const far = length(vec2(s.a.xy))
    const cover = mix(smoothstep(s.a.z + 0.7, s.a.z * 0.2, far), smoothstep(s.a.z + 0.6, s.a.z - 1.6, far) * (0.7 + 0.3 * smoothstep(0, s.a.z, far)), s.b.x) * s.a.w
    return vec4(vec3(vec3(0.62, 1, 0.52) * cover), cover * 0.6)
  },
)

// Rays that hit the camera leave a bright speck or a short scratch on the picture for a moment.
// The closer your pointer is to the leak, the more of them, like the clicks of a Geiger counter.
const specks = shapes(
  { count: 6, instances: 26, cover: 0.004 },
  (vertex, i) => {
    const side = vec2(vertex === 1 || vertex === 2 || vertex === 4 ? 1 : -1, vertex === 2 || vertex === 4 || vertex === 5 ? 1 : -1)
    const beat = floor(time * 13 + i * 0.37)
    const luck = hash(beat * 0.713 + i * 9.17)
    const lantern = bits.at(vec2(COUNT, 0))
    const away = vec2(local(vec2(lantern.xy)) - LEAK)
    const near = lantern.z * exp(-dot(away, away) / 70000)
    const mine = step(9.5, i)
    const chance = mix(0.03 + 0.08 * surge(), 0.24 * near, mine)
    const wide = vec2(hash(beat * 1.31 + i * 3.3), hash(beat * 0.57 + i * 5.9))
    const turn = hash(beat * 0.91 + i) * 2 * PI
    const at = mine > 0.5 ? vec2(lantern.xy + vec2(cos(turn), sin(turn)) * sqrt(wide.x) * 150 * scale()) : vec2(wide * size)
    const own = hash(beat * 2.3 + i * 1.7)
    const long = 0.55 + 4.6 * own * own * own * own * own * own
    const way = vec2(cos(turn * 2), sin(turn * 2))
    const point = vec2(at + way * side.x * (long + 0.8) + vec2(-way.y, way.x) * side.y * 1.4)
    return { at: (point / size) * 2 - 1, a: vec4(side.x * (long + 0.8), side.y * 1.4, long, (0.25 + 0.5 * own) * (1 - 0.85 * words(at))), hide: luck > chance || shown() < 0.5 }
  },
  s => {
    const cover = smoothstep(s.a.z + 0.7, s.a.z - 0.5, abs(s.a.x)) * smoothstep(1.1, 0.1, abs(s.a.y)) * s.a.w
    return vec4(vec3(vec3(0.86, 1, 0.8) * cover), cover)
  },
)

export default shader({ fps: 30, passes: [grain, wall, paint, shape, bits, ooze, pool, glow, charge, gel, swell, vault, plate, needle, back, drum, motes, specks] })
