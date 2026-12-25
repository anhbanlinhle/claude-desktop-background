// A window on a wet night. Rain sits on the glass in drops that gather, let go and run, and
// each drop shows the moonlit sky behind it upside down, the way a real one does. Now and then
// lightning comes down beside the words, or only lights the clouds from inside.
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
  length,
  log,
  max,
  min,
  mix,
  mod,
  picture,
  pointers,
  pow,
  px,
  shader,
  shapes,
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
// all but the plain night melts away first: a still sky doesn't look stuck.
const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the plain night, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3), so this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

// ── The drops ───────────────────────────────────────────────────────────────
// Where each drop sits at first: across and up, as a share of the window, and its radius.
const REST = 112
const DROP = table([
  [0.8969, 0.5695, 12.65],
  [0.0239, 0.3976, 15.1],
  [0.8006, 0.256, 11.86],
  [0.1775, 0.6687, 13.49],
  [0.9437, 0.2609, 12.59],
  [0.1729, 0.8764, 11.82],
  [0.9461, 0.8535, 10.68],
  [0.1211, 0.3018, 13.43],
  [0.3644, 0.2016, 8.48],
  [0.5259, 0.9851, 4.86],
  [0.6244, 0.7311, 4.37],
  [0.4962, 0.4224, 2.54],
  [0.262, 0.3101, 4.09],
  [0.0425, 0.0181, 4.38],
  [0.6716, 0.1508, 7.01],
  [0.332, 0.4689, 5.16],
  [0.4621, 0.6615, 10.48],
  [0.9993, 0.0062, 2.41],
  [0.0726, 0.9724, 8.14],
  [0.7004, 0.4693, 8.33],
  [0.3607, 0.9271, 8.22],
  [0.7745, 0.7084, 8.84],
  [0.1338, 0.9864, 8.85],
  [0.8206, 0.9795, 4.57],
  [0.5926, 0.5278, 5.54],
  [0.5829, 0.1022, 2.46],
  [0.0343, 0.8186, 5.2],
  [0.2875, 0.0492, 3.3],
  [0.2261, 0.174, 3.48],
  [0.2905, 0.723, 2.45],
  [0.2757, 0.8673, 3.18],
  [0.8598, 0.1603, 4.99],
  [0.0692, 0.6202, 2.48],
  [0.9488, 0.4163, 2.87],
  [0.7945, 0.0302, 2.41],
  [0.684, 0.8824, 3.13],
  [0.03, 0.2187, 2.96],
  [0.2271, 0.4155, 3.8],
  [0.4187, 0.3168, 2.5],
  [0.4365, 0.8147, 5.2],
  [0.7428, 0.2958, 2.75],
  [0.4294, 0.0296, 2.71],
  [0.8477, 0.3885, 3.88],
  [0.1718, 0.4273, 2.42],
  [0.5222, 0.3435, 2.41],
  [0.9857, 0.5938, 3.15],
  [0.6141, 0.2544, 2.4],
  [0.6614, 0.3655, 2.57],
  [0.6997, 0.7359, 2.41],
  [0.525, 0.7547, 5.08],
  [0.9123, 0.0021, 3.46],
  [0.8696, 0.746, 4.95],
  [0.229, 0.5392, 3.86],
  [0.489, 0.2143, 2.74],
  [0.8618, 0.8316, 10.33],
  [0.9324, 0.157, 3.53],
  [0.8041, 0.8834, 4.13],
  [0.3664, 0.7028, 8.76],
  [0.6472, 0.5607, 6.55],
  [0.1104, 0.1855, 2.54],
  [0.6678, 0.9743, 7.44],
  [0.5919, 0.4112, 9.95],
  [0.4179, 0.9215, 7.27],
  [0.1545, 0.1372, 2.88],
  [0.9196, 0.9754, 3.48],
  [0.9848, 0.9199, 2.97],
  [0.6131, 0.857, 2.72],
  [0.1107, 0.6539, 10.57],
  [0.5287, 0.0718, 2.41],
  [0.4761, 0.5654, 4.03],
  [0.0979, 0.462, 4.51],
  [0.0686, 0.1222, 2.81],
  [0.6454, 0.0012, 2.71],
  [0.0021, 0.5156, 8.05],
  [0.4806, 0.125, 2.4],
  [0.2546, 0.0963, 2.51],
  [0.9126, 0.6789, 2.88],
  [0.9851, 0.6504, 6.27],
  [0.9014, 0.2048, 8.1],
  [0.8755, 0.0684, 4.96],
  [0.5973, 0.0009, 5.91],
  [0.138, 0.5105, 3.43],
  [0.433, 0.1801, 4.01],
  [0.5438, 0.9509, 6.67],
  [0.7774, 0.9812, 2.95],
  [0.9816, 0.4491, 3.97],
  [0.817, 0.7249, 7.63],
  [0.161, 0.0429, 8.32],
  [0.7949, 0.4342, 3.08],
  [0.6287, 0.9526, 3.64],
  [0.3363, 0.3281, 4.69],
  [0.5358, 0.6434, 2.69],
  [0.7406, 0.182, 2.4],
  [0.132, 0.3744, 2.43],
  [0.4197, 0.5596, 4.3],
  [0.7163, 0.0908, 7.9],
  [0.5347, 0.5109, 2.52],
  [0.3705, 0.4844, 6.57],
  [0.8323, 0.5173, 10.62],
  [0.4292, 0.4968, 4.98],
  [0.7058, 0.6005, 5.79],
  [0.5733, 0.1898, 3.55],
  [0.9722, 0.7461, 2.45],
  [0.8048, 0.6539, 2.67],
  [0.186, 0.3085, 2.41],
  [0.3125, 0.5838, 9.27],
  [0.7263, 0.7896, 2.5],
  [0.8897, 0.4556, 2.83],
  [0.5644, 0.4339, 2.41],
  [0.9804, 0.0941, 3.58],
  [0.3489, 0.7917, 2.51],
  [0.2713, 0.4787, 2.4],
])
// Paths already on the glass: from where, how wide, how long.
const TRAIL = table([
  [0.8969, 0.5695, 12.65, 177],
  [0.0239, 0.3976, 15.1, 61],
  [0.1775, 0.6687, 13.49, 76],
  [0.9437, 0.2609, 12.59, 163],
  [0.1729, 0.8764, 11.82, 67],
  [0.9461, 0.8535, 10.68, 86],
  [0.1211, 0.3018, 13.43, 154],
  [0.4621, 0.6615, 10.48, 109],
  [0.7004, 0.4693, 8.33, 188],
  [0.3607, 0.9271, 8.22, 74],
  [0.8618, 0.8316, 10.33, 193],
  [0.7163, 0.0908, 7.9, 155],
  [0.3705, 0.4844, 6.57, 106],
  [0.3125, 0.5838, 9.27, 93],
])
// The moon's seas: middle and half its width and height, in radii; then its turn and how dark it is.
const SEA = table([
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
])
const SEA_TURN = table([
  [0.9232, 0.3843, 0.95],
  [0.8704, -0.4924, 1],
  [0.9613, 0.2756, 1],
  [0.9421, 0.3355, 1],
  [0.9848, -0.1736, 0.85],
  [0.9063, -0.4226, 0.85],
  [1, 0, 0.75],
  [1, 0, 0.8],
  [0.809, 0.5878, 0.95],
  [0.9304, -0.3665, 0.85],
  [1, 0, 0.8],
  [0.7071, -0.7071, 0.7],
  [0.9703, -0.2419, 0.75],
  [1, 0, 0.7],
  [1, 0, 0.65],
  [1, 0, 0.5],
  [0.9877, 0.1564, 0.6],
  [0.9925, -0.1219, 0.55],
  [1, 0, 0.9],
  [0.9945, 0.1045, 0.9],
])
// Its bright craters: middle, size and how bright.
const SPOT = table([
  [-0.144, -0.686, 0.075, 1],
  [-0.339, 0.167, 0.075, 0.75],
  [-0.61, 0.141, 0.045, 0.65],
  [-0.674, 0.402, 0.032, 0.9],
  [0.7, 0.277, 0.03, 0.7],
  [0.865, -0.155, 0.03, 0.5],
])
// LOOSE drops wait unseen, in GROUPS of EACH; a press flings one group onto the glass.
const GROUPS = 4
const EACH = 8
const COUNT = 144

const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
/** Smooth noise along a line, 0 to 1. */
const wave = (x: number) => mix(hash(floor(x)), hash(floor(x) + 1), smoothstep(0, 1, fract(x)))
/** Smooth noise that repeats every `wide` steps, 0 to 1. */
const noise = (x: number, y: number, wide: number) => {
  const ix = mod(floor(x), wide)
  const iy = mod(floor(y), wide)
  const jx = mod(ix + 1, wide)
  const jy = mod(iy + 1, wide)
  const ux = smoothstep(0, 1, fract(x))
  const uy = smoothstep(0, 1, fract(y))
  return mix(mix(hash(ix + iy * 57.31), hash(jx + iy * 57.31), ux), mix(hash(ix + jy * 57.31), hash(jx + jy * 57.31), ux), uy)
}
const scale = () => clamp(size.y / 945, 0.78, 1.25)

// Buffers remember, so a broken reading (no number at all, or one far off the window) is
// kept out of them. No comparison is true of what is not a number.
const FAR_OFF = 20000
const sound = (a: number, or: number) => (abs(a) < FAR_OFF ? a : or)
const kept = (v: vec4) => vec4(sound(v.x, 0), sound(v.y, 0), sound(v.z, 0), sound(v.w, 0))
/** Whether a pointer is somewhere real. */
const real = (at: vec2, was: vec2) => abs(at.x) < FAR_OFF && abs(at.y) < FAR_OFF && abs(was.x) < FAR_OFF && abs(was.y) < FAR_OFF
/** Seconds since the last frame: never backwards, never a leap. */
const tick = () => (dt > 0 ? min(dt, 0.05) : 0)
/** The prompt box, or nothing where the app names none that makes sense. */
const prompt = () => (composer.x > -0.1 && composer.z > composer.x && composer.z < 1.1 && composer.w > composer.y && composer.w < 1.1 ? composer : vec4(0))

/** 1 where the app has words: its title bar, the column over the prompt box, and a side panel on
 *  either side. It fades in over `wide` points. */
const words = (at: vec2, wide: number) => {
  const x = at.x
  const bar = smoothstep(size.y - 30 - wide, size.y - 30, at.y)
  const box = prompt()
  const left = box.x * size.x
  const right = box.z * size.x
  const column = smoothstep(left - wide, left + 8, x) * smoothstep(right + wide, right - 8, x)
  // A panel on one side pushes the prompt box to the other: twice as far off center is its width.
  const lean = left + right - size.x
  const panel = lean > 0 ? smoothstep(lean + wide, lean - 4, x) * step(80, lean) : smoothstep(size.x + lean - wide, size.x + lean + 4, x) * step(80, -lean)
  return max(bar, max(column, panel) * step(0.01, box.z))
}

/** Quiet a color where `behind` is 1 (behind words) by how bright it is, so the words stay easy to
 *  read and the night itself stays as it is. */
const calm = (color: vec3, behind: number) => {
  const bright = dot(color, vec3(0.2126, 0.7152, 0.0722))
  return vec3(color / (1 + 11 * bright * behind))
}

// ── What the drops do ───────────────────────────────────────────────────────
// Two texels a drop: (x, y, vx, vy) in points, then (radius, the radius it grows to, mode,
// age). Mode: 0 at rest, 1 running, below 0 the seconds until it lands again; for a loose
// drop, the seconds it has left. The last column is the pointer's eased place and glow and the
// group the next press flings, then the window's size, to keep the drops in place when it changes.
const state: Buffer = buffer({ size: [145, 2], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const lantern = state.at(vec2(COUNT, 0))

  if (i > COUNT - 0.5) {
    if (p.cell.y > 0.5) {
      return vec4(size, 0, 1)
    }
    let place = vec2(lantern.xy)
    let glow = 0
    let presses = lantern.w
    for (const q of pointers) {
      if (real(q.at, q.was) && q.gone <= 0 && q.down < 0.5) {
        glow = 1
        place = lantern.z < 0.02 ? q.at : vec2(mix(place, q.at, 1 - exp(-now * 6)))
      }
      if (q.down > 0.5 && q.age <= 0) {
        presses = mod(presses + 1, GROUPS)
      }
    }
    return first ? vec4(0) : kept(vec4(place, clamp(mix(lantern.z, glow, 1 - exp(-now * 3)), 0, 1), presses))
  }

  const motion = state.at(vec2(i, 0))
  const body = state.at(vec2(i, 1))
  const loose = i > REST - 0.5
  const before = state.at(vec2(COUNT, 1))
  let pos = before.x > 1 ? vec2(motion.xy * (size / before.xy)) : vec2(motion.xy)
  let vel = vec2(motion.zw)
  let radius = body.x
  let full = body.y
  let mode = body.z
  let age = body.w + now

  if (first) {
    const at = DROP.at(i)
    pos = vec2(at.x * size.x, at.y * size.y)
    vel = vec2(0)
    radius = loose ? 0 : at.z
    full = radius
    mode = 0
    age = 10
  }

  // What it meets: a running drop takes up the ones in its way.
  let taken = 0
  let gained = 0
  for (let m = 0; m < 4; m++) {
    for (let n = 0; n < 36; n++) {
      const j = m * 36 + n
      const other = state.at(vec2(j, 1))
      const gap = length(vec2(state.at(vec2(j, 0)).xy - motion.xy))
      if (abs(j - i) > 0.5 && other.x > 0.3 && radius > 0.3) {
        const isRunning = other.z > 0.5 && j < REST - 0.5
        if (isRunning && other.x > radius && gap < other.x + radius * 0.3) {
          taken = 1
        }
        if (mode > 0.5 && !loose && radius > other.x && gap < radius + other.x * 0.3) {
          gained += other.x * other.x * other.x
        }
      }
    }
  }

  let isLetGo = false
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const far = length(path)
    const along = clamp(dot(pos - q.was, path) / max(far * far, 0.01), 0, 1)
    const gap = length(vec2(pos - (q.was + path * along)))
    if (far > 1.2 && gap < radius + 7) {
      isLetGo = true
    }
    if (q.down > 0.5 && q.age <= 0) {
      // A press taps the glass: drops near it let go, and a few small ones splash out.
      const reach = length(vec2(pos - q.at))
      if (hash(i + time) < 1.15 * exp((-reach * reach) / mix(14000, 7000, q.over))) {
        isLetGo = true
      }
      const slot = i - REST
      const group = floor(slot / EACH)
      const n = slot - group * EACH
      if (loose && abs(group - lantern.w) < 0.5 && n < mix(EACH, 4.5, q.over)) {
        const aim = ((n + 0.9 * hash(i + time)) / EACH) * 2 * PI
        const dir = vec2(cos(aim), sin(aim))
        pos = vec2(q.at + dir * (5 + 8 * hash(i + time * 0.9)))
        vel = vec2(dir * (130 + 330 * hash(i + time * 1.7)))
        full = 1.3 + 2.1 * hash(i + time * 1.3)
        radius = full * 0.6
        mode = 3.2 + 2.6 * hash(i + time * 2.3)
        age = 0
      }
    }
  }

  if (loose) {
    // It flies a little way, sticks, and dries up.
    vel = vec2(vel * exp(-now * 11))
    pos = vec2(pos + vel * now)
    mode = max(mode - now, 0)
    radius = min(mix(radius, full, 1 - exp(-now * 18)), full * smoothstep(0, 1.6, mode))
    return kept(p.cell.y < 0.5 ? vec4(pos, vel) : vec4(radius, full, mode, age))
  }

  const own = hash(i * 1.7 + 0.3)
  if (mode < -0.001) {
    // Away. Then a new drop of rain lands somewhere else.
    mode += now
    radius = 0
    if (mode >= -0.001) {
      mode = 0
      age = 0
      pos = vec2(hash(i + time) * size.x, hash(i + time * 1.31) * size.y)
      vel = vec2(0)
      full = 2.4 + 9 * pow(hash(i + time * 1.77), 2.6)
    }
  } else if (mode < 0.5) {
    // At rest it gathers rain until it is too heavy to hold on.
    const most = max(6.6 + 4.6 * own, DROP.at(i).z + 0.4 + 2.2 * hash(i + 9.1))
    full += now * (0.03 + 0.09 * hash(i * 2.3 + 1.1)) * (1 - 0.65 * words(pos, 70))
    radius = mix(radius, full, 1 - exp(-now * 16))
    if (isLetGo && radius < 2.9) {
      mode = -(2 + 6 * hash(i + time))
    } else if (full > most || (isLetGo && radius > 0.5)) {
      mode = 1
      age = 0
    }
    if (taken > 0.5) {
      mode = -(1 + 7 * hash(i + time))
    }
  } else {
    // It runs, held up and let go again, and leaves some of itself on the glass.
    const grip = wave(time * 1.7 + i * 17.3)
    const pace = (34 + 23 * radius) * (0.12 + 1.75 * grip * grip)
    vel = vec2(mix(vel, vec2((wave(time * 1.1 + i * 7.9) - 0.5) * 0.34 * pace, -pace), 1 - exp(-now * 6)))
    pos = vec2(pos + vel * now)
    full = min(pow(full * full * full + gained * 0.8, 1 / 3), 13)
    full -= length(vel) * now * 0.0052
    radius = mix(radius, full, 1 - exp(-now * 9))
    if (full < 2.6 + 1.2 * own) {
      mode = 0
      vel = vec2(0)
    }
    if (pos.y < -40) {
      mode = -(0.4 + 5 * hash(i + time))
    }
  }
  return kept(p.cell.y < 0.5 ? vec4(pos, vel) : vec4(radius, full, mode, age))
})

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
// Three texels. The seconds until the next strike, the age of the last one, a number from 0 to 1
// that all else about it follows from, and luck: gathered from the times between frames, which are
// never quite the same, so no two nights are alike. Then where it leaves its cloud, where it comes
// down, and whether it shows itself or only lights the clouds from inside. Then the same for those
// who draw its light, with how bright it is: below 0 where there is no bolt to see.
const storm: Buffer = buffer({ size: [3, 1], float: 32, filter: 'nearest' }, p => {
  const last = storm.at(vec2(0, 0))
  const now = tick()
  const luck = fract(last.w * 7.31 + now * 971.7)
  let wait = last.x - now
  let age = last.y > 94 ? 95 : min(last.y + now, 90)
  let seed = last.z
  let place = storm.at(vec2(1, 0))
  if (first) {
    return p.cell.x < 0.5 ? vec4(3, 95, 0, 0) : vec4(0)
  }
  if (wait <= 0) {
    if (last.y > 94) {
      // Luck has gathered by now: it says when the first one comes.
      wait = 1 + 5 * luck
      age = 90
    } else {
      seed = luck
      age = 0
      // Mostly many seconds apart, now and then two close together.
      const far = hash(seed + 0.21)
      wait = hash(seed + 0.43) < 0.16 ? 1.5 + 1.5 * far : 7 + 32 * far * far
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
        const isRight = left - from < 90 || (to - right > 90 && hash(seed + 0.77) < 0.55)
        x = isRight ? mix(right, to, across) : mix(from, left, across)
      }
      const high = min(size.y * (isBolt ? 0.62 + 0.2 * hash(seed + 1.13) : 0.45 + 0.35 * hash(seed + 1.13)), 900)
      place = vec4(x, x > size.x - 290 * scale() ? min(high, size.y - 312 * scale()) : high, x + (hash(seed + 1.31) - 0.5) * 130 * scale(), isBolt ? 1 : 0)
    }
  }
  if (p.cell.x > 1.5) {
    return kept(vec4(place.xyz, place.w > 0.5 ? strokes(age, seed, 0.085) : -0.85 * strokes(age, seed, 0.15)))
  }
  return kept(p.cell.x < 0.5 ? vec4(wait, age, seed, luck) : place)
})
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
/** How far a bolt runs, from where it leaves its cloud to below the window. */
const reach = (place: vec4) => place.y + 24
/** How far aside of its straight way a bolt is, `down` of the way. */
const stray = (place: vec4, down: number, kinds: number) => jagged(down, fract(place.x * 0.0137 + place.y * 0.0071), kinds) * 0.105 * reach(place)

// ── The night outside ───────────────────────────────────────────────────────
/** Cloud, as noise that repeats. */
const cloud = buffer({ size: [256, 256], once: true, wrap: 'repeat', float: 16 }, p => {
  let sum = 0
  let fine = 0
  let part = 0.5
  let wide = 5
  for (let o = 0; o < 5; o++) {
    sum += part * noise(p.uv.x * wide, p.uv.y * wide + o * 3, wide)
    fine += part * noise(p.uv.x * wide * 3, p.uv.y * wide * 3 + o * 5 + 1, wide * 3)
    part *= 0.5
    wide *= 2
  }
  return vec4(sum, fine, 0, 1)
})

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
  for (let k = 0; k < SEA.length; k++) {
    const at = SEA.at(k)
    const how = SEA_TURN.at(k)
    const d = vec2(map - at.xy)
    const e = vec2((d.x * how.x + d.y * how.y) / at.z, (d.y * how.x - d.x * how.y) / at.w)
    // A coast as ragged as its sea is large.
    const edge = length(e) + rough * 0.35
    sea = max(sea, how.z * smoothstep(1.32, 0.58, edge))
  }
  // Highlands are pale and pitted, seas smooth and dark.
  const pits = noise(m.x * 34 + 7, m.y * 34 + 7, 151) * 0.6 + noise(m.x * 72 + 7, m.y * 72 + 7, 251) * 0.4 - 0.5
  let light = 0.8 + rough * 0.42 + pits * 0.24
  light = mix(light, 0.25 + rough * 0.18 + pits * 0.04, sea)
  for (let k = 0; k < SPOT.length; k++) {
    const at = SPOT.at(k)
    const d = vec2(m - at.xy)
    const away = length(d)
    const way = vec2(d / max(away, 0.001))
    const glow = exp((-away * away) / (at.z * at.z))
    // Its rays: thin, uneven, broken along their length. Only Tycho's reach far.
    const spread = noise(way.x * 3.4 + 30 + k * 5, way.y * 3.4 + 30, 61) * 0.6 + noise(way.x * 8.3 + 50, way.y * 8.3 + 50 + k * 3, 61) * 0.4
    const ray = smoothstep(0.52, 0.86, spread) * exp(-away / (at.z * (k < 0.5 ? 6 : 1.8))) * smoothstep(at.z * 0.4, at.z * 1.4, away) * (0.55 + 0.9 * (rough + 0.5))
    light += at.w * (0.3 * glow + 0.5 * ray)
  }
  // The sun stands to the lower left, so the far side falls into shade, softly and unevenly.
  const lit = dot(vec3(q, z), vec3(-0.4413, -0.4212, 0.7923)) + rough * 0.1 * (1 - z)
  const sun = max(lit, 0) / (max(lit, 0) + z * 0.55 + 0.06)
  light = clamp(light, 0, 1.25) * sun * 1.24
  return vec4(light, sea, smoothstep(1 + 0.0145, 1 - 0.0145, far), 1)
})

const DISC = vec3(0.72, 0.64, 0.93)
const SEAS = vec3(0.92, 0.88, 1.08)
const HALO = vec3(0.074, 0.047, 0.158)
// The most light a strike throws into the clouds: under a tenth of white, but for the spot where it
// leaves them. It should light up a dark room, not dazzle.
const STRIKE = vec3(0.094, 0.071, 0.192)
/** Where the moon hangs, in points. */
const moonAt = () => vec2(size.x - 104 * scale(), size.y - 132 * scale())
/** How much of its light the moon keeps: less when the words reach across it, so it dims as a whole. */
const hush = () => {
  const box = prompt()
  const left = moonAt().x - 172 * scale()
  return 1 - 0.58 * smoothstep(left + 10, left + 160, box.z * size.x) * step(0.01, box.z)
}
/** The moon at a place `gap` from its middle, in radii: its color, and how much of the sky it covers. */
const moonlight = (gap: vec2) => {
  const face = moon.sample(vec2(gap / FACE / 2 + 0.5))
  const inside = step(abs(gap.x), 1.05) * step(abs(gap.y), 1.05)
  return vec4(vec3(DISC * face.x * mix(vec3(1), SEAS, face.y)), face.z * inside * shown())
}

// The sky with its moon, out of focus behind the glass. Soft all over, so it is drawn small.
// Its fourth lane says how clear the sky is there: thin cloud drifts across the moon.
const sky = buffer({ scale: 0.4, float: 16 }, p => {
  const up = p.uv.y
  const gap = vec2((p.point - moonAt()) / scale())
  const far = length(gap)
  const wind = time * 0.0016
  const banks = cloud.sample(vec2(gap.x / 620 + wind * 2.1, gap.y / 240 + 0.37))
  const thick = cloud.sample(vec2(gap.x / 1500 + wind, gap.y / 620)).x * 0.62 + banks.x * 0.38
  const veil = smoothstep(0.42, 0.72, thick)
  let color = vec3(mix(vec3(mix(vec3(0.003, 0.0019, 0.0096), vec3(0.0055, 0.0035, 0.0178), smoothstep(0, 0.55, up))), vec3(0.0129, 0.0081, 0.04), smoothstep(0.42, 1, up)))
  // Thin cloud takes light near the moon and hides it where it is thick.
  const rim = max(far - 172, 0)
  // Close to its edge the glow comes and goes with the moon: without one it would show its outline.
  const glow = shown() * (0.8 * exp(-rim / 14) + 0.7 * exp(-rim / 52)) + 0.5 * exp((-rim * rim) / 90000)
  color = vec3(color * (1 + 0.35 * veil) + HALO * glow * (0.42 + 0.8 * veil))
  const strike = storm.at(vec2(2, 0))
  const power = abs(strike.w)
  if (power > 0.003) {
    // Lightning shows what a cloud is made of: it glows where it is thin and stays dark where it is
    // thick, and the light fades with the way from where it left the cloud.
    const lit = smoothstep(0.3, 0.66, banks.x * 0.45 + banks.y * 0.55) * (0.35 + 0.65 * veil)
    const away = vec2(vec2(p.point - strike.xy) * vec2(1, 1.5) / scale())
    const spread = dot(away, away)
    // Around a bolt the air glows all along its way.
    const down = clamp((strike.y - p.point.y) / reach(strike), 0, 1)
    const aside = abs(p.point.x - mix(strike.x, strike.z, down) - stray(strike, down, 2)) / scale()
    const along = step(0, strike.w) * smoothstep(-30, 40, strike.y - p.point.y) * (0.6 * exp(-aside / 16) + 0.16 * exp(-aside / 90))
    const light = (0.12 + lit) * (1.5 * exp(-spread / 26000) + 0.85 * exp(-spread / 230000)) + along
    color = vec3(color + STRIKE * (1 - exp(-light * power)) * (1 + 1.3 * exp(-spread / 5000)) * shown())
  }
  // A bank of cloud lies along the top of the window, where the title bar has its words.
  const roof = smoothstep(size.y - 138, size.y - 34, p.point.y)
  return vec4(color * (1 - 0.35 * roof), (1 - 0.74 * veil) * (1 - 0.88 * roof))
})
// The same with the moon and the bolt in it, for the drops to bend.
const outside = buffer({ scale: 0.4, float: 16 }, p => {
  const night = sky.at(p.cell)
  const face = moonlight(vec2((p.point - moonAt()) / (172 * scale())))
  // The bolt too: every drop near it shows a small streak of it.
  const strike = storm.at(vec2(2, 0))
  const aside = (p.point.x - mix(strike.x, strike.z, clamp(1 - p.point.y / max(strike.y, 1), 0, 1))) / (15 * scale())
  const streak = max(strike.w, 0) * exp(-aside * aside) * smoothstep(0, 70, strike.y - p.point.y) * shown()
  return vec4(night.rgb + face.rgb * face.a * night.a * hush() + vec3(0.5, 0.43, 0.74) * streak, 1)
})

// ── The glass ───────────────────────────────────────────────────────────────
// Fine droplets, drawn once on a tile of 512 points: which way each spot leans from its
// droplet's middle, how far inside it is, and how wet the glass must be for it to show.
const CELLS = [58, 37, 23]
const beads = buffer({ size: [1024, 1024], once: true, wrap: 'repeat' }, p => {
  let best = vec4(0.5, 0.5, 0, 1)
  for (let l = 0; l < 3; l++) {
    const cells = CELLS[l]!
    const g = vec2(p.uv * cells)
    const home = vec2(floor(g))
    for (let y = -1; y < 2; y++) {
      for (let x = -1; x < 2; x++) {
        const c = vec2(mod(home + vec2(x, y), cells))
        const key = c.x + c.y * 61.7 + l * 917.3
        const middle = vec2(home + vec2(x + 0.15 + 0.7 * hash(key), y + 0.15 + 0.7 * hash(key + 0.37)))
        const wide = 0.08 + 0.27 * pow(hash(key + 0.71), 2.2)
        const q = vec2(((g - middle) / wide) * vec2(1, 0.9))
        const deep = 1 - length(q)
        if (deep > best.z && hash(key + 1.9) < 0.8) {
          best = vec4(q * 0.5 + 0.5, deep, hash(key + 2.7) * 0.85)
        }
      }
    }
  }
  return best
})

// How wet the glass is: fine droplets settle slowly, and running water leaves a path.
const wet: Buffer = buffer({ scale: 0.5, float: 16 }, p => {
  const last = wet.sample(p.uv)
  const now = tick()
  let fine = last.x + now * 0.045
  let path = last.y * exp(-now * 0.5)
  if (first) {
    fine = 1
    path = 0
    for (let t = 0; t < TRAIL.length; t++) {
      const from = TRAIL.at(t)
      const gap = vec2(p.point - from.xy * size)
      const inside = smoothstep(from.z * 0.75, from.z * 0.35, abs(gap.x + 1.5 * sin(gap.y * 0.05 + t))) * step(0, gap.y) * smoothstep(from.w, from.w * 0.4, gap.y)
      path = max(path, 0.75 * inside)
      fine = min(fine, 1 - 0.9 * inside)
    }
  }
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    // The pointer wipes the fine droplets away as it goes.
    const way = vec2((q.at - q.was) * step(0.0001, q.age))
    const far = length(way)
    const along = clamp(dot(p.point - q.was, way) / max(far * far, 0.01), 0, 1)
    const gap = length(vec2(p.point - (q.was + way * along)))
    fine = fine * (1 - 0.8 * smoothstep(17, 6, gap) * step(0.6, far))
    if (q.down > 0.5 && q.age <= 0) {
      fine = fine * (1 - 0.9 * smoothstep(34, 16, length(vec2(p.point - q.at))))
    }
  }
  return kept(vec4(clamp(fine, 0, 1), clamp(path, 0, 1), 0, 1))
})

// Each running drop clears the fine ones from its way and leaves its path wet.
const track = shapes(
  { count: 4, instances: REST, cover: 0.08, draw: 'strip', into: wet },
  (vertex, i) => {
    const motion = state.at(vec2(i, 0))
    const body = state.at(vec2(i, 1))
    const long = length(vec2(motion.zw)) * tick()
    const wide = body.x * 0.74 + 1.6
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2))
    const at = vec2(motion.x + corner.x * wide - motion.z * tick() * corner.y, motion.y - body.x * 0.6 + corner.y * (long + body.x * 1.2))
    return { at: (at / size) * 2 - 1, a: vec4(corner.x, corner.y, wide, 0), hide: body.z < 0.5 || body.x < 0.4 }
  },
  s => {
    const inside = smoothstep(1, 0.55, abs(s.a.x))
    return vec4(0, inside, 0, inside)
  },
)

/** Rain falling far behind the glass: long, faint and out of focus. */
const falling = (at: vec2, wide: number, long: number, speed: number, seed: number) => {
  const x = (at.x + at.y * 0.06) / wide
  const column = floor(x)
  const own = hash(column * 1.31 + seed)
  const y = at.y / long + time * speed * (0.85 + 0.3 * own) + own * 19
  const pick = hash(column * 1.7 + floor(y) * 3.1 + seed)
  const across = fract(x) - 0.3 - 0.4 * hash(column + floor(y) * 5.3)
  const down = fract(y)
  return step(0.55, pick) * exp(-across * across * 42) * smoothstep(0, 0.2, down) * smoothstep(1, 0.35, down)
}

const LIT = vec3(0.45, 0.37, 0.68)
/** How wet the glass is at a place: more in some than in others, and nearly dry behind the words. */
const dampness = (at: vec2, level: vec4) => {
  const trail = smoothstep(0.06, 0.3, level.y) * smoothstep(0.95, 0.5, level.y)
  const patch = mix(0.42, 1.12, smoothstep(0.36, 0.6, cloud.sample(vec2(at / 830 + 0.13)).x))
  return max(level.x * patch, trail * 0.7) * (1 - 0.74 * words(at, 190))
}

const back = picture(p => {
  const behind = words(p.point, 70)
  const lantern = state.at(vec2(COUNT, 0))
  const night = sky.sample(p.uv)
  const face = moonlight(vec2((p.point - moonAt()) / (172 * scale())))
  const moonly = face.a * night.a
  // Behind words the moon keeps a third of its light. The night glows in front of its dark side.
  const lit = vec3(night.rgb * (1 - 0.35 * moonly) + face.rgb * moonly * mix(vec3(hush()), vec3(0.15, 0.14, 0.2), behind))
  let color = lit
  // Rain takes its light from the sky behind it.
  const here = shown()
  const rain = here * (falling(p.point, 17, 96, 8.6, 1.3) + 0.55 * falling(p.point, 9, 64, 9.8, 7.7))
  color = vec3(color + (night.rgb * 0.3 + face.rgb * moonly * 0.07 + vec3(0.0011, 0.0008, 0.0022)) * rain * (1 - 0.7 * behind))

  // A wet path bends the light a little along its edges.
  const level = wet.sample(p.uv)
  const aside = 1.3 / size.x
  const slope = wet.sample(vec2(p.uv.x + aside, p.uv.y)).y - wet.sample(vec2(p.uv.x - aside, p.uv.y)).y
  const film = level.y * (1 - 0.55 * behind) * here
  const rim = (max(-slope, 0) * 1.1 + max(slope, 0) * 0.45) * (1 - 0.55 * behind) * here
  color = vec3(color * (1 + 0.16 * film) + (lit * 0.5 + LIT * 0.016) * rim)

  // The fine droplets: each a small lens.
  const bead = beads.sample(vec2(p.point / 512))
  const lean = vec2(bead.xy * 2 - 1)
  const showing = smoothstep(bead.w, bead.w + 0.13, dampness(p.point, level))
  const inside = smoothstep(0.02, 0.3, bead.z) * showing * (1 - 0.35 * behind) * here
  const seen = vec3(outside.sample(vec2(p.uv - lean * vec2(0.12, 0.2))).rgb)
  const low = smoothstep(0.25, 0.95, dot(lean, vec2(-0.42, -0.9)))
  const drop = vec3(seen * mix(1.5, 0.5, smoothstep(-0.5, 0.8, lean.y)) + (LIT * 0.07 + lit * 0.6) * low)
  color = vec3(mix(color, drop, inside * 0.9))

  const gap = vec2(p.point - lantern.xy)
  color = vec3(color + vec3(0.0038, 0.0025, 0.0068) * exp(-dot(gap, gap) / 30000) * lantern.z * here)
  // A little grain, so the dark has no bands.
  const grain = (fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160
  return vec4(vec3(sqrt(calm(color, behind)) + grain), 1)
})

// ── The bolt ────────────────────────────────────────────────────────────────
// Drawn in pieces of eight short lines each, so that all of it is equally fine: eight pieces run
// from the cloud to the ground, two make each limb, and the rest are twigs on the limbs.
const PIECES = 28
/** A direction, turned. */
const turned = (way: vec2, by: number) => vec2(way.x * cos(by) - way.y * sin(by), way.x * sin(by) + way.y * cos(by))
/** How broad and bright a piece is: 1 for the trunk, less for its limbs and least for the twigs. */
const rank = (i: number) => (i < 7.5 ? 1 : i < 19.5 ? 0.5 : 0.3)
// Where each piece runs, with one spot more at either end to see its direction. Then how bright it
// is there, dimmed by words in front, and how wet the glass is.
const path = buffer({ size: [11, PIECES], float: 32, filter: 'nearest' }, p => {
  const place = storm.at(vec2(2, 0))
  if (place.w < 0.01) {
    return vec4(0)
  }
  const last = storm.at(vec2(0, 0))
  const age = last.y
  const seed = last.z
  const i = p.cell.y
  const spot = (p.cell.x - 1) / 8
  const long = reach(place)
  const way = vec2(place.z - place.x, -long)
  const trunk = (u: number) => vec2(place.xy + way * u + vec2(stray(place, u, 5), 0))
  const done = (at: vec2, light: number) => vec4(at, light * rank(i) * (1 - 0.84 * words(at, 70)) * shown(), dampness(at, wet.sample(vec2(at / size))))
  if (i < 7.5) {
    // It comes out of its cloud slowly.
    const t = (i + spot) / 8
    return done(trunk(t), strokes(age, seed, 0.07) * smoothstep(0, 0.16, t) * (0.75 + 0.5 * wave(t * 9 + seed * 40)))
  }
  const isTwig = i > 19.5
  const k = isTwig ? mod(i - 20, 6) : floor((i - 8) / 2)
  const own = hash(seed * 31.7 + k * 5.3)
  const side = mod(k, 2) * 2 - 1
  const from = 0.1 + 0.1 * k + 0.09 * hash(seed * 23.3 + k * 7.7)
  const dir = turned(vec2(way / long), side * (0.4 + 0.55 * own))
  const limb = long * (1 - 0.8 * from) * (0.12 + 0.34 * hash(seed * 17.9 + k * 3.1))
  const bent = (u: number) => vec2(trunk(from) + dir * u * limb + vec2(-dir.y, dir.x) * jagged(u, own, 4) * limb * 0.16)
  // The limbs light up in the first stroke only: the next ones go down the trunk alone.
  const flash = exp(-age / 0.08) * step(0.14, own)
  if (!isTwig) {
    const t = (mod(i, 2) + spot) / 2
    return done(bent(t), flash * smoothstep(1, 0.3, t))
  }
  const other = hash(seed * 41.3 + i * 2.9)
  const fork = turned(dir, (hash(i * 3.3 + seed * 9.1) < 0.7 ? -side : side) * (0.3 + 0.5 * other))
  const twig = limb * (0.2 + 0.3 * hash(seed * 13.7 + i * 4.3))
  return done(vec2(bent(0.2 + 0.5 * other) + fork * spot * twig + vec2(-fork.y, fork.x) * jagged(spot, other, 3) * twig * 0.18), flash * smoothstep(1, 0.2, spot))
})
const bolt = shapes(
  { count: 18, instances: PIECES, cover: 0.13, draw: 'strip', blend: 'add' },
  (vertex, i) => {
    const k = floor(vertex / 2)
    const at = path.at(vec2(k + 1, i))
    if (at.z < 0.002) {
      return { hide: true }
    }
    const run = vec2(path.at(vec2(k + 2, i)).xy - path.at(vec2(k, i)).xy)
    const wide = (1.8 + 3.4 * rank(i)) * scale()
    const aside = (mod(vertex, 2) * 2 - 1) * wide
    return {
      at: ((at.xy + (vec2(-run.y, run.x) / max(length(run), 0.01)) * aside) / size) * 2 - 1,
      a: vec4(aside, at.z, max((0.4 + 0.75 * rank(i)) * scale(), 0.6 * px), wide),
      b: vec4(at.w, 0, 0, 0),
    }
  },
  s => {
    const far = abs(s.a.x)
    const core = exp((-far * far) / (s.a.z * s.a.z))
    const halo = exp(-far / 2) * smoothstep(s.a.w, s.a.w * 0.4, far)
    // The fine droplets on the glass break it up.
    const bead = beads.sample(vec2(s.point / 512))
    const clear = 1 - 0.6 * smoothstep(0.02, 0.3, bead.z) * smoothstep(bead.w, bead.w + 0.13, s.b.x)
    return vec4(vec3((vec3(0.95, 0.92, 1) * core + vec3(0.3, 0.24, 0.5) * halo) * s.a.y * clear), 0)
  },
)

// ── Drawing the drops ───────────────────────────────────────────────────────
const drops = shapes(
  { count: 4, instances: COUNT, cover: 0.2, draw: 'strip' },
  (vertex, i) => {
    const motion = state.at(vec2(i, 0))
    const body = state.at(vec2(i, 1))
    const radius = body.x
    const isRunning = i < REST - 0.5 && body.z > 0.5
    const long = isRunning ? clamp(-motion.w / 240, 0, 1) : 0
    // Fewer drops in a small window.
    const room = clamp((size.x * size.y) / 1300000, 0.4, 1)
    const spare = i < REST - 0.5 && !isRunning && fract(i * 0.618) > room
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
    // Room for its shadow, and for the tail it draws out when it runs.
    const q = vec2(corner.x * 1.4, corner.y > 0 ? 1.45 + 1.2 * long : -1.55)
    const at = vec2(motion.xy + q * radius)
    return {
      at: (at / size) * 2 - 1,
      a: vec4(q, radius, long),
      b: vec4(motion.xy / size, words(vec2(motion.xy), 70), hash(i * 3.7 + 0.9)),
      hide: spare || radius < 0.4,
    }
  },
  s => {
    const radius = s.a.z
    const long = s.a.w
    const own = s.b.w
    const middle = vec2(s.b.xy)
    // Heavier below: it narrows upward, more when it runs.
    const tall = (1.06 + 0.2 * own) * (1 + 0.95 * long)
    const up = s.a.y > 0 ? s.a.y / tall : s.a.y
    const p = vec2(s.a.x / (1 - mix(0.14, 0.4, long) * smoothstep(-0.3, 1.2, up)), up)
    const turn = atan(p.y, p.x)
    const uneven = 0.3 + 0.7 * hash(own * 7.1)
    const rough = 1 + uneven * (1 - 0.6 * long) * (0.05 * cos(2 * turn + own * 20) + 0.04 * cos(3 * turn + own * 41) + 0.018 * cos(5 * turn + own * 71))
    const rho = length(p) / rough
    const cover = smoothstep(0.75 * px, -0.75 * px, (rho - 1) * radius)

    // Through the drop the scene is small and upside down.
    const lens = 0.5 + 0.8 * rho * rho
    const seen = vec3(outside.sample(vec2(middle - p * vec2(0.24, 0.4) * lens)).rgb)
    const toMoon = vec2(moonAt() - middle * size)
    const away = length(toMoon)
    const near = 0.42 + 0.58 * exp((-away * away) / 600000)
    const dir = vec2(toMoon / max(away, 1))
    let color = vec3(seen * mix(1.75, 0.62, smoothstep(-0.7, 0.75, p.y)))
    // Its upper edge turns dark, and its lower edge gathers the moonlight.
    color = vec3(color * (1 - 0.7 * smoothstep(0.7, 1, rho) * smoothstep(-0.5, 0.5, p.y)))
    const side = dot(vec2(p / max(length(p), 0.01)), vec2(-dir))
    const crescent = smoothstep(0.55, 0.86, rho) * smoothstep(1.02, 0.9, rho) * smoothstep(0.1, 0.95, side)
    color = vec3(color + LIT * crescent * 0.62 * near)
    // The moon itself, small and sharp on the side that faces it.
    const spot = vec2(p - dir * 0.52)
    color = vec3(color + vec3(0.86, 0.78, 1) * exp(-dot(spot, spot) / 0.014) * near)

    const under = vec2(s.a.x * 0.95, s.a.y + 0.2)
    const shade = 0.42 * smoothstep(1.32, 0.72, length(under)) * (1 - cover)
    const behind = s.b.z
    const show = (1 - 0.45 * behind) * shown()
    return vec4(vec3(sqrt(calm(color, behind)) * cover * show), (cover + shade) * show)
  },
)

export default shader({ fps: 30, passes: [cloud, moon, beads, storm, state, sky, outside, wet, track, back, path, bolt, drops] })
