// A cherry bough at night and the petals it lets go. Every petal is a curved sheet,
// lit by one soft light in front, the moon behind it, and the lantern your pointer carries.
import {
  PI,
  abs,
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
  px,
  shader,
  shapes,
  signed,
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

// ── The tree ────────────────────────────────────────────────────────────────
const FAR = 39
const FLOWERS = 124
const HEARTS = 61
const BALLS = 18
const LIMBS = 5
// A flower in two packed ints: x + 64 (10 bits), y (10), radius (6), cluster (5); then
// the way it leans (9), how far (7), how open (5), its light (5), how blurred (3).
const FLOWER = table([
  [17990996, 419202378],
  [16946560, 421296354],
  [17961320, 425283155],
  [17997157, 427444505],
  [19026293, 429529752],
  [86253841, 488280852],
  [86212909, 490502808],
  [87271676, 492400996],
  [85196068, 494888179],
  [85161242, 496577654],
  [86233358, 499065645],
  [153261212, 488410458],
  [149076179, 489127641],
  [155326640, 492396104],
  [154325171, 494886170],
  [155341003, 496776844],
  [153248944, 499068761],
  [221467741, 488541847],
  [223579174, 490373983],
  [221505622, 492465908],
  [221461571, 494747741],
  [222544948, 496519987],
  [224630863, 498998488],
  [287669417, 488341533],
  [283520201, 488997629],
  [289761488, 492463239],
  [290840747, 496591686],
  [288741589, 499073735],
  [287676607, 500835904],
  [357075010, 486379308],
  [356000881, 490371245],
  [350746686, 491677714],
  [357075034, 494561022],
  [358085726, 496909950],
  [356009035, 499069259],
  [422000833, 486438041],
  [422014103, 488467457],
  [420977852, 492592348],
  [422005931, 494606920],
  [484507118, 92041795],
  [483492345, 96038137],
  [486625778, 98331919],
  [484515322, 104409750],
  [555829682, 29131968],
  [549569949, 31500057],
  [555816342, 33320499],
  [555842976, 39341828],
  [556873125, 43918510],
  [624056625, 31034902],
  [625138000, 35488503],
  [618807632, 38101614],
  [617819446, 37989172],
  [617813331, 39954670],
  [623030582, 43864891],
  [627220821, 45762784],
  [623013186, 50007100],
  [692122917, 31031889],
  [692163865, 35489077],
  [684851487, 37857573],
  [685852990, 38628529],
  [691088663, 43931661],
  [692160811, 48122623],
  [692138283, 52042366],
  [755184843, 32280895],
  [761472250, 37515985],
  [761444564, 43606561],
  [754172133, 42182400],
  [761483489, 47802125],
  [762502384, 52247189],
  [760415448, 56302426],
  [832848089, 35490356],
  [829749495, 39681283],
  [823408892, 42294917],
  [822426878, 44345588],
  [822434010, 46573870],
  [831823060, 47865177],
  [830779651, 51992792],
  [832853222, 56245810],
  [829733100, 60633892],
  [895587543, 33196737],
  [896614565, 37646369],
  [894561470, 41711880],
  [894519499, 43802260],
  [892480702, 45839623],
  [894535844, 47924579],
  [896642249, 52315857],
  [895575224, 56298611],
  [964864112, 33134325],
  [957464679, 34437737],
  [965901384, 39745847],
  [960691290, 41447710],
  [964844670, 41705165],
  [962718800, 46092339],
  [962759771, 47926037],
  [962726000, 52112032],
  [964833367, 54404101],
  [1025773699, 36344115],
  [1033082035, 39549612],
  [1034125437, 43935780],
  [1024751746, 46639925],
  [1029997734, 47544561],
  [1031018651, 47734534],
  [1030973600, 52252794],
  [1034146949, 56509258],
  [1030999199, 60634335],
  [1103465561, 35297048],
  [1099218041, 39616662],
  [1099242560, 41843034],
  [1091957852, 42510106],
  [1102407796, 45969122],
  [1099212895, 50087504],
  [1100304463, 52383018],
  [1102382195, 56376491],
  [1103426648, 60433422],
  [1173810346, 37393602],
  [1163291759, 40535088],
  [1168591997, 45774625],
  [1161278617, 46770423],
  [1170635933, 50091668],
  [1169609832, 54288229],
  [1161283694, 52668718],
  [1170670748, 58347756],
  [1170637958, 60436552],
  [1169617022, 64628013],
], 'int')
// the flowers whose heart shows
const HEART = table([39, 40, 41, 42, 43, 45, 46, 47, 49, 53, 54, 55, 56, 57, 60, 61, 62, 64, 65, 67, 68, 69, 71, 75, 76, 77, 78, 80, 81, 82, 83, 84, 85, 86, 89, 90, 91, 92, 93, 94, 95, 97, 98, 100, 101, 102, 103, 104, 106, 107, 109, 110, 111, 112, 113, 116, 118, 119, 121, 122, 123])
// where each cluster hangs
const BALL = table([
  [300, 152],
  [214, 238],
  [122, 158],
  [4, 230],
  [130, 368],
  [20, 524],
  [110, 476],
  [436, 74],
  [352, 82],
  [262, 162],
  [232, 84],
  [162, 192],
  [174, 292],
  [122, 98],
  [34, 142],
  [86, 238],
  [32, 324],
  [70, 436],
])
// five points a limb
const BEND = table([
  [-26, 120],
  [74, 86],
  [196, 90],
  [330, 70],
  [452, 68],
  [96, 86],
  [76, 160],
  [92, 232],
  [58, 334],
  [70, 432],
  [4, 108],
  [26, 174],
  [20, 238],
  [44, 286],
  [32, 324],
  [190, 90],
  [172, 142],
  [160, 192],
  [180, 240],
  [174, 292],
  [286, 77],
  [282, 104],
  [266, 124],
  [268, 144],
  [262, 162],
])
// half-width at each end, and the cluster its tip moves with
const GIRTH = table([
  [9, 1.4, 8],
  [3.3, 0.9, 17],
  [3.4, 1, 16],
  [2.7, 0.8, 12],
  [2, 0.7, 9],
])

// ── The petals in the air ───────────────────────────────────────────────────
// FALLING ones are always there. LOOSE ones wait unseen, in GROUPS of EACH, and a
// press shakes one group free.
const FALLING = 54
const GROUPS = 4
const EACH = 7
const COUNT = 82
const LIFE = 4.2

const KEY = vec3(-0.3, 0.62, 0.725)
const MOON = vec3(0.5, 0.6, -0.625)

const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
/** Smooth noise, 0 to 1. */
const noise = (x: number, y: number) => {
  const ix = floor(x)
  const iy = floor(y)
  const ux = smoothstep(0, 1, x - ix)
  const uy = smoothstep(0, 1, y - iy)
  const a = hash(ix + iy * 57.31)
  const b = hash(ix + 1 + iy * 57.31)
  const c = hash(ix + (iy + 1) * 57.31)
  const d = hash(ix + 1 + (iy + 1) * 57.31)
  return mix(mix(a, b, ux), mix(c, d, ux), uy)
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

/** A point of the layout, measured from the window's top right corner. */
const fromCorner = (x: number, y: number) => vec2(size.x - x * scale(), size.y - y * scale())

/** Flower f, unpacked. */
const flower = (f: number) => {
  const row = FLOWER.at(f)
  return {
    x: signed(row[0] & 1023) - 64,
    y: signed((row[0] >> 10) & 1023),
    radius: signed((row[0] >> 20) & 63),
    ball: signed((row[0] >> 26) & 31),
    alpha: signed(row[1] & 511),
    tau: signed((row[1] >> 9) & 127),
    open: signed((row[1] >> 16) & 31) / 31,
    light: signed((row[1] >> 21) & 31) / 31,
    blur: signed((row[1] >> 26) & 7) * 0.06,
  }
}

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
const calm = (color: vec3, behind: number, keep: number) => {
  const bright = dot(color, vec3(0.2126, 0.7152, 0.0722))
  return vec3(color * mix(1, keep / (1 + 2.5 * bright), behind))
}

// How petal i is built. The list runs from far (small, slow) to near.
const petal = (i: number) => {
  const loose = step(FALLING - 0.5, i)
  const depth = mix(i / FALLING, 0.6 + 0.3 * hash(i + 0.7), loose)
  const long = mix(9, 25, depth * depth)
  return {
    loose,
    depth,
    long,
    fall: 15 + long * 1.15 + 9 * hash(i + 11.3),
    sway: 11 + 17 * hash(i + 23.9),
    rate: 0.55 + 0.7 * hash(i + 31.1),
    phase: hash(i + 47.7) * 2 * PI,
  }
}

// Two texels a petal: (x, y, vx, vy) in points, then (turn, spin, timer, rest).
// The last column is the lantern: the pointer's eased place and glow, and how
// many presses there have been.
const state: Buffer = buffer({ size: [83, 2], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const lantern = state.at(vec2(COUNT, 0))

  if (i > COUNT - 0.5) {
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

  const me = petal(i)
  const motion = state.at(vec2(i, 0))
  const pose = state.at(vec2(i, 1))
  let pos = vec2(motion.xy)
  let vel = vec2(motion.zw)
  let turn = pose.x
  let spin = pose.y
  let timer = pose.z
  let rest = pose.w

  if (first) {
    pos = vec2(vec2(hash(i + 3.1), hash(i + 5.7)) * size)
    turn = hash(i + 8.9) * 2 * PI
  }

  // A slow breeze to the left, and each petal's own sway: it slips sideways, and
  // hangs for a moment at the end of each swing.
  const breeze = -(8 + 6 * sin(time * 0.11) + 4 * sin(time * 0.37 + 1.3)) * me.long * 0.07
  const beat = time * me.rate + me.phase
  const air = vec2(breeze + me.sway * cos(beat), -me.fall * (0.62 + 0.42 * abs(cos(beat))))
  vel = vec2(mix(vel, air, 1 - exp(-now * 1.4)))
  spin = mix(spin, 0.4 * cos(beat * 0.7), 1 - exp(-now * 1.1))

  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    // The pointer drags the air it passes through, all along its path.
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const far = length(path)
    const along = clamp(dot(pos - q.was, path) / max(far * far, 0.01), 0, 1)
    const away = vec2(pos - (q.was + path * along))
    const gap = length(away)
    const pace = min(far / max(now, 0.004), 1300)
    const push = exp((-gap * gap) / 11000) * smoothstep(30, 260, pace) * (1 - exp(-now * 9))
    const drag = vec2((path / max(far, 0.01)) * pace * 0.36 + (away / max(gap, 1)) * pace * 0.16)
    vel = vec2(mix(vel, drag, push))
    spin += push * pace * 0.006 * (hash(i + 61.3) - 0.5)

    if (q.down > 0.5 && q.age <= 0) {
      // A press is a puff of wind, softer over the app than on the open sky.
      const out = vec2(pos - q.at)
      const reach = max(length(out), 1)
      const force = mix(300, 130, q.over) * exp((-reach * reach) / 30000)
      vel = vec2(vel + (out / reach) * force)
      spin += force * 0.012 * (hash(i + 71.9) - 0.5)

      const slot = i - FALLING
      const group = floor(slot / EACH)
      const n = slot - group * EACH
      if (slot > -0.5 && abs(group - lantern.w) < 0.5 && n < mix(EACH, 2.5, q.over)) {
        const aim = ((n + 1.5 * hash(i + time)) / EACH) * 2 * PI
        const dir = vec2(cos(aim), sin(aim))
        pos = vec2(q.at + dir * (4 + 14 * hash(i + time * 0.9)))
        vel = vec2(dir * (50 + 260 * hash(i + time * 1.7)) + vec2(0, 30 + 90 * hash(i + time * 1.3)))
        spin = 5 * (hash(i + time * 2.3) - 0.5)
        timer = LIFE
      }
    }
  }

  const before = pos.y
  const box = prompt()
  const floorY = box.w * size.y + 1.5
  const left = box.x * size.x + 16
  const right = box.z * size.x - 16
  const over = pos.x > left && pos.x < right

  if (me.loose > 0.5) {
    timer = max(timer - now, 0)
    pos = vec2(pos + vel * now)
  } else if (timer > 0) {
    // Resting on the prompt box until its time is up or the wind takes it.
    timer -= now
    pos = vec2(pos.x + vel.x * now * 0.25, mix(pos.y, floorY, 1 - exp(-now * 14)))
    rest = mix(rest, 1, 1 - exp(-now * 7))
    spin = spin * exp(-now * 6)
    if (timer <= 0 || !over || length(vel) > 90) {
      timer = -1
    }
  } else {
    pos = vec2(pos + vel * now)
    rest = mix(rest, 0, 1 - exp(-now * 5))
    if (timer > -0.5 && over && before > floorY && pos.y <= floorY && mod(i, 3) < 0.5) {
      pos = vec2(pos.x, floorY)
      timer = 5 + 7 * hash(i + time)
    }
    if (pos.y < -40) {
      // Back again: from the bough, or from trees out of sight above.
      const from = BALL.at(7 + floor(hash(i + time * 0.7) * (BALLS - 7)))
      const bough = vec2(fromCorner(from.x, from.y) + vec2(hash(i + time * 3.1) - 0.5, hash(i + time * 2.7) - 0.5) * 36)
      const sky = vec2(hash(i + time) * (size.x + 80) - 40, size.y + 40 + 60 * hash(i + time * 1.9))
      pos = hash(i + time * 1.1) < 0.35 ? bough : sky
      vel = air
      timer = 0
    }
    pos = vec2(mod(pos.x + 40, size.x + 80) - 40, min(pos.y, size.y + 120))
  }

  turn += spin * now
  return kept(p.cell.y < 0.5 ? vec4(pos, vel) : vec4(turn, spin, timer, rest))
})

// How far each cluster has swung from its place: a spring the breeze and the pointer push.
const swing: Buffer = buffer({ size: [BALLS, 1], float: 32, filter: 'nearest' }, p => {
  const c = p.cell.x
  const now = tick()
  const last = swing.at(p.cell)
  const hang = BALL.at(c)
  const slack = 0.35 + hang.y / 420
  let pos = vec2(last.xy)
  let vel = vec2(last.zw)
  let push = vec2(34 * sin(time * 0.62 + c * 0.7) + 30 * sin(time * 0.27 + 1.1), 16 * sin(time * 0.81 + c * 1.3))
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const gap = vec2(fromCorner(hang.x, hang.y) + pos - q.at)
    const near = exp(-dot(gap, gap) / 7000)
    push = vec2(push + clamp(path.x / max(now, 0.004), -900, 900) * near * vec2(0.55, 0) + clamp(path.y / max(now, 0.004), -900, 900) * near * vec2(0, 0.3))
    if (q.down > 0.5 && q.age <= 0) {
      vel = vec2(vel + (gap / max(length(gap), 1)) * 30 * near)
    }
  }
  vel = vec2(vel + (push * slack - pos * 19 - vel * 2.6) * now)
  pos = vec2(pos + vel * now)
  return first ? vec4(0) : kept(vec4(clamp(pos, -26, 26), clamp(vel, -160, 160)))
})

// The dark behind it all, drawn once: sky, moonlight, and blossom too far off to see clearly.
const night = buffer({ once: true, scale: 0.25, float: 16 }, p => {
  const k = scale()
  const from = vec2((size.x - p.point.x) / k, (size.y - p.point.y) / k)
  const moon = vec2((from.x - 170) / 520, (from.y - 112) / 400)
  let color = vec3(mix(vec3(0.0058, 0.0034, 0.0052), vec3(0.0125, 0.0066, 0.0112), p.uv.y))
  color = vec3(color + vec3(0.034, 0.0135, 0.0235) * exp(-dot(moon, moon)))
  for (let i = 0; i < 16; i++) {
    const wide = 26 + 40 * hash(i + 4.4)
    const low = 44 + 420 * hash(i + 2.7) * hash(i + 6.1)
    const gap = vec2((from - vec2(-10 + (330 - 0.6 * low) * hash(i + 0.31), low)) / wide)
    color = vec3(color + vec3(0.026, 0.0092, 0.0155) * (0.3 + 0.7 * hash(i + 7.7)) * exp(-dot(gap, gap)))
  }
  return vec4(color, 1)
})

// The tree is painted here first, so that it can melt into the night as one: were each part to
// fade by itself, you would see the bough through the blossom.
const tree = buffer({})

const back = picture(p => {
  const lantern = state.at(vec2(COUNT, 0))
  const gap = vec2(p.point - lantern.xy)
  const here = shown()
  const near = exp(-dot(gap, gap) / 30000) * lantern.z * here
  const color = vec3(night.sample(p.uv).rgb + vec3(0.0052, 0.0024, 0.0036) * near)
  // A little grain, so the dark has no bands.
  const grain = (fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160
  const over = tree.at(p.cell)
  return vec4(vec3((sqrt(color) + grain) * (1 - over.a * here) + over.rgb * here), 1)
})

// ── What a petal is ─────────────────────────────────────────────────────────
/** Below 0 inside a petal: narrow at the claw, broad above, notched at the tip. */
const outline = (u: number, v: number, seed: number) => {
  const x = abs(u) * 0.84
  const y = v * (1.35 + 0.65 * v) - 1
  const lobe = vec2(vec2((x - 0.23) * 0.984 - (y - 0.02) * 0.178, (x - 0.23) * 0.178 + (y - 0.02) * 0.984) / vec2(0.61, 0.97))
  return (length(lobe) - 1) * 0.6 + v * (0.016 * sin(u * 6 + seed * 43) + 0.011 * sin(u * 15 + seed * 91))
}

/** The curved sheet at (u, v): out from the stem, up its axis, across; then its normal. */
const sheet = (u: number, v: number, foot: number, tip: number, half: number, cup: number, seed: number) => {
  const mid = foot + (tip - foot) * v * 0.5
  const end = foot + (tip - foot) * v
  const lift = cup * u * u * half + 0.022 * v * v * sin(u * 4.6 + seed * 31)
  return {
    out: v * cos(mid) - lift * sin(end),
    up: v * sin(mid) + lift * cos(end),
    side: u * half,
    nOut: -sin(end),
    nUp: cos(end),
    nSide: -2 * cup * u,
  }
}

/** The color of a petal at (u, v): pale, pinker down its veins and at its foot. */
const pigment = (u: number, v: number, seed: number, foot: number) => {
  const own = hash(seed * 7.7 + 1.3)
  const veins = 0.5 + 0.5 * cos(u * 24 + sin(v * 7 + seed * 20) * 0.7)
  const pink = foot * smoothstep(0.5, 0, v) + (0.05 + 0.11 * veins) * (1.05 - v) + 0.1 * own
  const pale = vec3(mix(vec3(0.94, 0.7, 0.785), vec3(0.95, 0.79, 0.845), own))
  return vec3(mix(pale, vec3(0.66, 0.15, 0.31), clamp(pink, 0, 1)))
}

/** Light on a thin sheet whose normal n faces you. */
const lit = (n: vec3, at: vec2, thin: number) => {
  const lantern = state.at(vec2(COUNT, 0))
  const toward = vec3(lantern.xy - at, 74)
  const reach = dot(toward, toward)
  const near = lantern.z * exp(-reach / 34000) * clamp(dot(n, vec3(toward / sqrt(reach))) * 0.8 + 0.2, 0, 1)
  const front = clamp(dot(n, KEY) * 0.78 + 0.22, 0, 1)
  const through = clamp(0.12 - dot(n, MOON) * 0.88, 0, 1)
  const edge = 1 - clamp(n.z, 0, 1)
  return vec3(
    vec3(0.67, 0.515, 0.575) * front * front +
      vec3(0.34, 0.13, 0.2) * through * thin +
      vec3(0.086, 0.043, 0.064) * (0.75 + 0.25 * n.y) +
      vec3(0.115, 0.074, 0.096) * edge * edge * edge +
      vec3(0.42, 0.29, 0.27) * near,
  )
}

// The app adds up the area of every triangle a group draws, each with a rim of a pixel and
// a half, and draws none of the group in a frame where that passes its `cover`. Small
// triangles are nearly all rim, so a petal is a few large ones that fit it closely. The
// rim counts most when the picture is coarse: even then no group uses over two thirds of
// its `cover`. Measure that again after a change to a mesh, or its flowers may vanish.

/** A strip up one half of a petal and down the other: the side vertex n is on (-1, 0, 1), and its row. */
const rung = (n: number, rows: number) => {
  const back = n - 2 * (rows + 1)
  return back < -0.5 ? vec2(mod(n, 2) - 1, floor(n / 2)) : vec2(1 - mod(back, 2), rows - floor((back + 1) / 2))
}

/** (u, v) at a row of the frame that just holds a petal whose edge is `soft` wide. */
const frame = (side: number, row: number, rows: number, soft: number) => {
  const turn = (PI * row) / rows
  const room = (1.05 + 1.4 * soft) / cos(PI / (2 * rows))
  const y = -0.9607 * room * cos(turn)
  const x = 0.23 + 0.108 * y + 0.616 * room * sin(turn)
  return vec2((side * x) / 0.84, (sqrt(max(1.8225 + 2.6 * (y + 1.02), 0)) - 1.35) / 1.3)
}

/** The waves near a petal's tip, as a tilt of its normal. */
const wavy = (n: vec3, u: number, v: number, seed: number) =>
  vec3(n + vec3(cos(seed * 44), sin(seed * 44), 0) * (0.24 * v * v * cos(u * 4.6 + seed * 31)))

/** 1 where you see the front of a sheet, -1 where you see its back. A sliver of a rough
 * piece can turn the wrong way, so a normal that clearly says otherwise is believed. */
const facingYou = (u: number, v: number, z: number) => {
  const way = dx(u) * dy(v) - dy(u) * dx(v) < 0 ? 1 : -1
  return z * way < -0.3 ? -way : way
}
/** The normal of the side you see. */
const seenFrom = (n: vec3, way: number) => vec3(normalize(vec3(n.x * way, n.y * way, max(n.z * way, 0.06))))

// ── Drawing the tree ────────────────────────────────────────────────────────
const RAD = PI / 180
/** Far petals first, so near ones lie over them. */
const ROUND = [0, 72, -72, 144, -144]
const LAP_RIGHT = [1, 1, 0, 1, 0]
const LAP_LEFT = [1, 0, 1, 0, 0]

/** Where flower f is now, in points. */
const heartOf = (f: number, x: number, y: number, drift: vec2) =>
  vec2(fromCorner(x, y) + drift * scale() + vec2(sin(time * 0.7 + f), cos(time * 0.8 + f * 1.3)) * 0.5)

const bloom = (vertex: number, i: number, rows: number, spot: vec2) => {
  const f = floor(i / 6)
  const part = i - f * 6
  const me = flower(f)
  const k = scale()
  const blur = me.blur
  const open = me.open
  const seed = hash(f * 1.7 + part * 5.3)
  const drift = swing.at(vec2(me.ball, 0))
  const nod = 0.05 * sin(time * 0.9 + f * 2.1)
  const center = heartOf(f, me.x, me.y, vec2(drift.xy))

  const fit = frame(spot.x, spot.y, rows, max(blur, (2 * px) / (me.radius * k)))
  const u = fit.x
  const v = fit.y

  const alpha = me.alpha * RAD
  // A sheet seen on its edge cannot look blurred, so far flowers are flatter and face you more.
  const near = step(blur, 0.2)
  const tau = min(me.tau * RAD, mix(0.75, 4, near)) + nod
  const ca = cos(alpha)
  const sa = sin(alpha)
  const ct = cos(tau)
  const st = sin(tau)
  const axis = vec3(st * ca, st * sa, ct)
  const down = vec3(ct * ca, ct * sa, -st)
  const across = vec3(-sa, ca, 0)

  const phi = (ROUND[clamp(part - 1, 0, 4)]! + 34 * (hash(f * 3.1) - 0.5) + (seed - 0.5) * 9) * RAD
  const e = vec3(down * cos(phi) + across * sin(phi))
  const g = vec3(across * cos(phi) - down * sin(phi))
  const long = me.radius * (0.95 + 0.1 * hash(seed * 9.1))
  const foot = (mix(86, 46, open) + (seed - 0.5) * 12) * mix(0.45, 1, near)
  const tip = (mix(94, -4, open) + (hash(seed * 3.3) - 0.5) * mix(6, 34, open)) * mix(0.45, 1, near)
  const s = sheet(u, v, foot * RAD, tip * RAD, mix(0.3, 0.44, open), mix(0.45, 0.24, open) * near, seed)
  const at = vec3(e * (s.out + 0.05) + axis * s.up + g * s.side)
  const n = vec3(e * s.nOut + axis * s.nUp + g * s.nSide)

  // Where the next petal round lies over this one, it leaves a shadow beside its edge.
  const lap = max(LAP_RIGHT[clamp(part - 1, 0, 4)]! * u, -LAP_LEFT[clamp(part - 1, 0, 4)]! * u)
  const under = 0.55 * open * smoothstep(0.05, 0.9, lap) * smoothstep(1.05, 0.35, v)

  // Part 0 is the soft shadow the flower throws on what is behind it.
  const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
  const shade = vec2(center + (corner * 1.22 * me.radius + vec2(2, -5)) * k)
  const point = part < 0.5 ? shade : vec2(center + at.xy * long * k)
  return {
    at: (point / size) * 2 - 1,
    a: part < 0.5 ? vec4(corner, 0, 0) : vec4(u, v, n.x, n.y),
    b: vec4(n.z, me.light * (1 - under), floor(blur / 0.06 + 0.5) + 0.005 + 0.99 * words(point), part < 0.5 ? -1 : seed),
    // The shadow is one square. Out of focus, it is too faint to see.
    hide: part < 0.5 && (blur > 0.2 || vertex > 3.5),
  }
}

const bloomPaint = (u: number, v: number, slant: vec3, light: number, kind: number, seed: number, at: vec2) => {
  const blur = floor(kind) * 0.06
  const behind = (fract(kind) - 0.005) / 0.99
  if (seed < 0) {
    const dark = clamp(exp(-(u * u + v * v) * 2.4) * 1.43 - 0.13, 0, 1) * 0.6 * (1 - 2.2 * blur) * light
    return vec4(vec3(vec3(0.07, 0.036, 0.056) * dark), dark)
  }
  const edge = outline(u, v, seed)
  const soft = max(fwidth(edge) * 0.8, blur)
  const cover = smoothstep(soft, -soft, edge)
  const way = facingYou(u, v, slant.z)
  const facing = seenFrom(vec3(normalize(wavy(slant, u, v, seed))), way)
  // Deep in the cup little light arrives, and the back of a petal is duller. Out of
  // focus, the pale stamens there melt into it.
  const far = min(blur * 3, 1)
  const well = mix(mix(0.24, 0.66, far), 1, smoothstep(-0.05, 0.62, v)) * (way < 0 ? 0.76 : 1)
  const color = vec3(pigment(u, v, seed, (way < 0 ? 0.25 : 0.8) * (1 - 0.55 * far)) * lit(facing, at, 1) * well * light)
  return vec4(vec3(sqrt(calm(color, behind, 0.42)) * cover), cover)
}

// Out of focus nobody sees a petal's curl, so these are flat across.
const haze = shapes({ count: 8, instances: FAR * 6, cover: 0.5, draw: 'strip', into: tree, clear: true }, (vertex, i) => bloom(vertex, i, 3, vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2))), s =>
  bloomPaint(s.a.x, s.a.y, vec3(s.a.z, s.a.w, s.b.x), s.b.y, s.b.z, s.b.w, s.point),
)

const blossom = shapes({ count: 19, instances: (FLOWERS - FAR) * 6, cover: 1.4, draw: 'strip', into: tree }, (vertex, i) => bloom(vertex, i + FAR * 6, 4, rung(vertex, 4)), s =>
  bloomPaint(s.a.x, s.a.y, vec3(s.a.z, s.a.w, s.b.x), s.b.y, s.b.z, s.b.w, s.point),
)

// The bough and its twigs: a smooth line through five points, round and rough.
const wood = shapes(
  { count: 66, instances: LIMBS, cover: 0.05, draw: 'strip', into: tree },
  (vertex, i) => {
    const t = (floor(vertex / 2) / 32) * 4
    const seg = min(floor(t), 3)
    const f = t - seg
    const p0 = BEND.at(i * 5 + max(seg - 1, 0))
    const p1 = BEND.at(i * 5 + seg)
    const p2 = BEND.at(i * 5 + seg + 1)
    const p3 = BEND.at(i * 5 + min(seg + 2, 4))
    const spot = vec2(0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f * f * f))
    const run = vec2(0.5 * (p2 - p0 + 2 * (2 * p0 - 5 * p1 + 4 * p2 - p3) * f + 3 * (3 * p1 - p0 - 3 * p2 + p3) * f * f))
    const girth = GIRTH.at(i)
    const way = vec2(vec2(-run.x, -run.y) / max(length(run), 0.01))
    const normal = vec2(-way.y, way.x)
    const thick = mix(girth.x, girth.y, sqrt(t / 4)) * (0.82 + 0.5 * noise(t * 7 + i * 13, 2.5) * noise(t * 2.3 + i * 5, 7.5) + 0.16 * noise(t * 19, i))
    const kink = (noise(t * 2.6 + i * 9.7, 4.5) - 0.5) * (3 + 6 * min(i, 1)) * t * (4 - t) * 0.25 + (noise(t * 8 + i * 3.1, 8.5) - 0.5) * 1.6
    const side = mod(vertex, 2) * 2 - 1
    const drift = swing.at(vec2(girth.z, 0))
    const at = vec2(fromCorner(spot.x, spot.y) + (drift.xy * (t / 4) * (t / 4) + normal * (kink + side * (thick + 0.7))) * scale())
    return { at: (at / size) * 2 - 1, a: vec4(side * (1 + 0.7 / thick), t * mix(118, 88, min(i, 1)), thick, i), b: vec4(normal, words(at), 0) }
  },
  s => {
    const x = s.a.x
    const cover = smoothstep(1 + 0.5 / s.a.z, 1 - 0.5 / s.a.z, abs(x))
    const round = sqrt(max(1 - x * x, 0.02))
    // Bark: fissures that run along it, and the pale scars cherry wood wears across it.
    const along = s.a.y + s.a.w * 131
    const turn = x * (1 + 0.45 * x * x) * s.a.z
    const fissure = noise(turn * 1.1 + 40, along * 0.16) * 0.6 + noise(turn * 2.6 + 9, along * 0.42) * 0.4
    const scar = smoothstep(0.66, 0.8, noise(turn * 0.28 + 3, along * 0.62)) * smoothstep(1.1, 2.4, s.a.z)
    const moss = noise(turn * 0.2, along * 0.045)
    const n = vec3(normalize(vec3(s.b.xy * (x + (fissure - 0.5) * 0.9) + vec2(0, (fissure - 0.5) * 0.35), round)))
    const bark = vec3(mix(vec3(mix(vec3(0.105, 0.066, 0.074), vec3(0.2, 0.145, 0.15), moss)), vec3(0.4, 0.3, 0.29), scar * 0.6) * (0.35 + 1.1 * fissure))
    const color = calm(vec3(bark * lit(n, s.point, 0)), s.b.z, 0.5)
    return vec4(vec3(sqrt(color) * cover), cover)
  },
)

// Stalks: each flower hangs from its cluster's knot by a thin stem that swells at the end.
const stalk = shapes(
  { count: 12, instances: FLOWERS - FAR, cover: 0.08, draw: 'strip', into: tree },
  (vertex, i) => {
    const f = i + FAR
    const me = flower(f)
    const k = scale()
    const drift = swing.at(vec2(me.ball, 0))
    const hang = BALL.at(me.ball)
    const from = vec2(fromCorner(hang.x, hang.y - 6) + drift.xy * k)
    const tau = me.tau * RAD
    const behind = vec2(vec2(cos(me.alpha * RAD), sin(me.alpha * RAD)) * sin(tau) * me.radius * mix(-0.17, 0.1, me.open) * k)
    const to = vec2(heartOf(f, me.x, me.y, vec2(drift.xy)) - behind)
    const bend = vec2(mix(from, to, 0.45) + vec2(0, 0.22 * length(to - from)))
    // Rows lie closer together at the end, where it swells.
    const row = floor(vertex / 2) / 5
    const t = row * (1.35 - 0.35 * row)
    const spot = vec2(mix(vec2(mix(from, bend, t)), vec2(mix(bend, to, t)), t))
    const way = vec2(mix(bend - from, to - bend, t))
    const normal = vec2(vec2(-way.y, way.x) / max(length(way), 0.01))
    const thick = (0.75 + (0.055 * me.radius + 0.45) * smoothstep(0.66, 0.9, t) * smoothstep(1.12, 0.94, t)) * k
    const side = mod(vertex, 2) * 2 - 1
    return { at: ((spot + normal * side * (thick + 0.6)) / size) * 2 - 1, a: vec4(side * (thick + 0.6), thick, t, me.light), b: vec4(normal, words(spot), 0) }
  },
  s => {
    const x = s.a.x / s.a.y
    const cover = smoothstep(s.a.y + 0.45, s.a.y - 0.35, abs(s.a.x))
    const n = vec3(normalize(vec3(s.b.xy * clamp(x, -1, 1), 0.7)))
    const stem = vec3(mix(vec3(0.34, 0.31, 0.16), vec3(0.47, 0.15, 0.18), smoothstep(0.35, 0.8, s.a.z)))
    const color = calm(vec3(stem * lit(n, s.point, 0.4) * s.a.w), s.b.z, 0.42)
    return vec4(vec3(sqrt(color) * cover), cover)
  },
)

// Stamens: a fan of fine threads, each with a grain of pollen at its end.
const THREADS = 17
const stamen = shapes(
  { count: 4, instances: HEARTS * THREADS, cover: 0.25, draw: 'strip', into: tree },
  (vertex, i) => {
    const h = floor(i / THREADS)
    const n = i - h * THREADS
    const f = HEART.at(h)
    const me = flower(f)
    const k = scale()
    const center = heartOf(f, me.x, me.y, vec2(swing.at(vec2(me.ball, 0)).xy))
    const alpha = me.alpha * RAD
    const tau = me.tau * RAD + 0.05 * sin(time * 0.9 + f * 2.1)
    const axis = vec3(sin(tau) * cos(alpha), sin(tau) * sin(alpha), cos(tau))
    const down = vec3(cos(tau) * cos(alpha), cos(tau) * sin(alpha), -sin(tau))
    const across = vec3(-sin(alpha), cos(alpha), 0)
    const phi = n * 2.39996 + f
    const wide = (0.24 + 0.76 * sqrt((n + 0.5) / THREADS)) * 0.92
    const t = floor(vertex / 2)
    const reach = me.radius * (0.4 + 0.16 * hash(i * 1.3)) * t
    const lean = wide * (0.72 + 0.28 * t)
    const way = vec3((down * cos(phi) + across * sin(phi)) * sin(lean) + axis * cos(lean))
    const tipward = vec2(way.xy)
    const normal = vec2(vec2(-tipward.y, tipward.x) / max(length(tipward), 0.05))
    const side = mod(vertex, 2) * 2 - 1
    const half = 1.5 * k
    const at = vec2(center + (way.xy * reach + axis.xy * me.radius * 0.05) * k + normal * side * half + (tipward / max(length(tipward), 0.05)) * step(0.9, t) * half)
    return { at: (at / size) * 2 - 1, a: vec4(side * half, reach * k * max(length(tipward), 0.05) + step(0.9, t) * half, me.radius * (0.4 + 0.16 * hash(i * 1.3)) * k * max(length(tipward), 0.05), hash(i * 2.9)), b: vec4(me.light, t, words(center), 0) }
  },
  s => {
    const grain = length(vec2(s.a.x, s.a.y - s.a.z))
    const dot2 = smoothstep(1.35, 0.75, grain)
    const thread = smoothstep(0.62, 0.2, abs(s.a.x)) * step(s.a.y, s.a.z) * 0.8
    const cover = max(dot2, thread)
    const silk = vec3(mix(vec3(0.42, 0.1, 0.2), vec3(0.95, 0.72, 0.78), sqrt(s.b.y)))
    const pollen = vec3(vec3(1, 0.6, 0.25) * (0.62 + 0.38 * s.a.w))
    const color = calm(vec3(mix(silk, pollen, dot2) * 0.58 * s.b.x), s.b.z, 0.42)
    return vec4(vec3(sqrt(color) * cover), cover)
  },
)

// ── Drawing the petals in the air ───────────────────────────────────────────
const drift = shapes(
  { count: 19, instances: COUNT, cover: 0.12, draw: 'strip' },
  (vertex, i) => {
    const me = petal(i)
    const motion = state.at(vec2(i, 0))
    const pose = state.at(vec2(i, 1))
    // Fewer petals in a small window.
    const room = clamp((size.x * size.y) / 1300000, 0.4, 1)
    const spare = me.loose < 0.5 && fract(i * 0.618) > room
    const seen = shown() * (me.loose > 0.5 ? smoothstep(0, 1.2, pose.z) * smoothstep(LIFE, LIFE - 0.12, pose.z) : 1)

    const blur = 0.07 * (1 - me.depth)
    const spot = rung(vertex, 4)
    const fit = frame(spot.x, spot.y, 4, max(blur, (2 * px) / (me.long * scale())))
    const u = fit.x
    const v = fit.y

    // Tumbling: it rolls over as it swings, and lies down when it lands.
    const roll = time * me.rate * 0.9 + me.phase * 3 + pose.x * 0.6 + 0.9 * sin(time * me.rate + me.phase)
    const alpha = pose.x
    const face = vec3(sin(roll) * cos(alpha), sin(roll) * sin(alpha), cos(roll))
    const axis = vec3(normalize(mix(face, vec3(0.12 * sin(me.phase), 0.86, 0.5), pose.w)))
    const start = vec3(cos(alpha + 1.3), sin(alpha + 1.3) * (1 - 0.8 * pose.w), 0.25)
    const e = vec3(normalize(start - axis * dot(start, axis)))
    const g = vec3(axis.y * e.z - axis.z * e.y, axis.z * e.x - axis.x * e.z, axis.x * e.y - axis.y * e.x)

    const seed = hash(i * 3.7 + 0.9)
    const foot = 0.42 + 0.2 * seed
    const tip = -0.2 - 0.26 * hash(i + 5.1)
    const s = sheet(u, v, foot, tip, 0.43, 0.2, seed)
    const hub = sheet(0, 0.5, foot, tip, 0.43, 0.2, seed)
    const at = vec3(e * (s.out - hub.out) + axis * (s.up - hub.up) + g * s.side)
    const n = vec3(e * s.nOut + axis * s.nUp + g * s.nSide)
    const point = vec2(motion.xy + at.xy * me.long * scale())
    return {
      at: (point / size) * 2 - 1,
      a: vec4(u, v, n.x, n.y),
      b: vec4(n.z, seen, words(point), seed + floor(me.depth * 8)),
      hide: spare || seen < 0.01,
    }
  },
  s => {
    const seed = fract(s.b.w)
    const depth = floor(s.b.w) / 8
    const edge = outline(s.a.x, s.a.y, seed)
    const soft = max(fwidth(edge) * 0.8, 0.07 * (1 - depth))
    const n = vec3(normalize(wavy(vec3(s.a.z, s.a.w, s.b.x), s.a.x, s.a.y, seed)))
    const way = facingYou(s.a.x, s.a.y, s.b.x)
    const cover = smoothstep(soft, -soft, edge) * s.b.y * smoothstep(0.03, 0.3, abs(n.z))
    const color = vec3(pigment(s.a.x, s.a.y, seed, 0.5) * lit(seenFrom(n, way), s.point, 1) * (0.45 + 0.5 * depth) * (way < 0 ? 0.8 : 1))
    return vec4(vec3(sqrt(calm(color, s.b.z, 0.62)) * cover), cover)
  },
)

export default shader({ fps: 30, passes: [state, swing, night, tree, haze, wood, stalk, blossom, stamen, back, drift] })
