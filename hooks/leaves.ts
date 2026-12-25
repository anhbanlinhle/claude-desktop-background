// A maple at the edge of a misty wood, late in autumn, and the leaves it lets go. Every leaf is
// a curled sheet in a shade of its own, somewhere from deep red to orange. It is lit by one soft
// light in front, the last of the sun behind it, and the lantern your pointer carries.
import {
  PI,
  abs,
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
// all but the plain wood melts away first: a still wood doesn't look stuck.
const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the plain wood, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3), so this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

// ── The branch ──────────────────────────────────────────────────────────────
const LEAVES = 132
/** The first ones are out of focus, behind the rest. */
const FAR = 50
const LIMBS = 8
// A leaf in two packed ints: x + 64 (10 bits), y (10), length (6), limb (5) of the spot it grows
// from; then the way it points (9), its tilt (6), its lean to a side (6), its light (4), how
// blurred it is (3) and how far along its limb it grows (3).
const LEAF = table([
  [34667877, 151151398],
  [39074914, 211996505],
  [34663742, 217472215],
  [35999970, 246259011],
  [34825510, 215882434],
  [36951213, 118104308],
  [30881862, 216523100],
  [39901675, 216155454],
  [30561589, 218279657],
  [29400447, 150150905],
  [38952226, 149665543],
  [34028640, 215624504],
  [36978873, 178592013],
  [40174821, 148325680],
  [41054404, 151903567],
  [37955636, 118846812],
  [33975430, 146527050],
  [36914401, 181594819],
  [42076406, 215427325],
  [39190639, 219214648],
  [38942126, 248978710],
  [26407032, 250313559],
  [27773032, 184137047],
  [33626624, 147149518],
  [30588080, 149320507],
  [42431597, 180820834],
  [41277521, 250398430],
  [37839039, 248560890],
  [30751829, 146039049],
  [34703413, 118549318],
  [34092087, 147349238],
  [33903756, 220003539],
  [27553858, 112796372],
  [36789386, 185028805],
  [33038372, 215617870],
  [29424851, 252814126],
  [30602284, 214738202],
  [31591849, 250328835],
  [36990016, 119065335],
  [30514246, 151737586],
  [38093956, 216573709],
  [31903891, 145970410],
  [33989814, 219753812],
  [26359060, 181563623],
  [41077858, 119182137],
  [40076549, 179691807],
  [30616879, 145397457],
  [26264922, 213295890],
  [34686060, 149459705],
  [36945025, 181328650],
  [173457514, 1642721002],
  [364017103, 1641485040],
  [431012145, 1400487437],
  [95649948, 1134259500],
  [163820628, 558357218],
  [230883582, 1100042455],
  [302157162, 1396250396],
  [97819797, 1367228709],
  [166079582, 1635917027],
  [507951291, 1672751861],
  [360847802, 1134219974],
  [175467610, 1372963123],
  [295891319, 1666142446],
  [358774223, 1631679796],
  [504775861, 1364272338],
  [95649948, 1104457447],
  [235135246, 1642436395],
  [103028887, 1372307697],
  [30493001, 1129976476],
  [425786613, 829172902],
  [106099861, 827995945],
  [507888802, 827385052],
  [235077886, 1101501724],
  [32597481, 1940288676],
  [108340380, 1634409763],
  [35730836, 1397452551],
  [234057997, 1363456806],
  [26306839, 1103392947],
  [302157162, 1365417162],
  [237151476, 865914609],
  [424718673, 1636553995],
  [32585068, 1367478470],
  [432060721, 1401169642],
  [31541694, 1639562418],
  [425786613, 834520820],
  [433118490, 1129231048],
  [30493118, 1638556929],
  [31536492, 1369690865],
  [425778458, 1103765220],
  [300085623, 1669590314],
  [162884698, 1367643875],
  [427866468, 1905203889],
  [499579064, 1904432396],
  [364028370, 1909061917],
  [429963620, 1904677109],
  [358785490, 1908800730],
  [504821944, 1904457518],
  [35743209, 1942925578],
  [169225310, 1670571309],
  [103112864, 1907540235],
  [170332272, 1906424544],
  [500581557, 1367913261],
  [173478000, 1907218211],
  [101980311, 1364928304],
  [365042106, 1101712137],
  [497403042, 826732315],
  [230955276, 1911035664],
  [174526576, 1911865087],
  [171160660, 563122979],
  [173457514, 1673347874],
  [100856981, 833221342],
  [299049336, 1905989861],
  [232957172, 834168119],
  [34697720, 1907777718],
  [239300877, 1369042644],
  [30493001, 1097691894],
  [229906700, 1908501809],
  [432060772, 1908090580],
  [102064288, 1907247329],
  [98868373, 1363678937],
  [25260536, 1905812697],
  [298000760, 1910190859],
  [234101004, 1910287600],
  [31549719, 1129067251],
  [296952184, 1911503144],
  [97869984, 1905731370],
  [504821944, 1904678130],
  [32600568, 1910120187],
  [30487956, 1370055875],
  [360882642, 1906568448],
  [506902715, 1634441007],
  [236183822, 1676987627],
], 'int')
// five points a limb
const BEND = table([
  [-30, 128],
  [78, 96],
  [196, 92],
  [324, 76],
  [440, 92],
  [52, 102],
  [74, 158],
  [92, 222],
  [84, 286],
  [96, 344],
  [-20, 172],
  [14, 222],
  [30, 292],
  [26, 372],
  [48, 452],
  [150, 94],
  [172, 136],
  [184, 180],
  [206, 222],
  [204, 262],
  [246, 87],
  [270, 116],
  [282, 146],
  [306, 172],
  [312, 200],
  [336, 77],
  [362, 106],
  [372, 128],
  [394, 146],
  [402, 168],
  [120, 93],
  [158, 68],
  [204, 60],
  [250, 44],
  [292, 46],
  [28, 292],
  [62, 330],
  [100, 372],
  [122, 414],
  [120, 446],
])
// half-width at each end, the limb it grows from (-1: none) and how far along that
const GIRTH = table([
  [8.5, 1.1, -1, 0],
  [3.2, 0.8, 0, 0.22],
  [4, 0.9, -1, 0],
  [2.5, 0.7, 0, 0.41],
  [1.9, 0.6, 0, 0.61],
  [1.5, 0.6, 0, 0.78],
  [2.2, 0.7, 0, 0.33],
  [1.9, 0.6, 2, 0.5],
])

// ── The leaves in the air ───────────────────────────────────────────────────
// FALLING ones are always there. LOOSE ones wait unseen, in GROUPS of EACH, and a
// press shakes one group free.
const FALLING = 48
const GROUPS = 4
const EACH = 6
const COUNT = 72
const LIFE = 4.8

const KEY = vec3(-0.3, 0.62, 0.725)
const SUN = vec3(0.5, 0.5, -0.707)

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

// How the falling leaf i is built. The list runs from far (small, slow) to near.
const fallen = (i: number) => {
  const loose = step(FALLING - 0.5, i)
  const depth = mix(i / FALLING, 0.5 + 0.35 * hash(i + 0.7), loose)
  const long = mix(11, 42, depth * depth)
  return {
    loose,
    depth,
    long,
    fall: 17 + long * 0.85 + 9 * hash(i + 11.3),
    sway: 20 + 30 * hash(i + 23.9),
    rate: 0.5 + 0.6 * hash(i + 31.1),
    phase: hash(i + 47.7) * 2 * PI,
  }
}

// Two texels a leaf: (x, y, vx, vy) in points, then (turn, spin, timer, rest).
// The last column is the lantern: the pointer's eased place and glow, and how
// many presses there have been.
const state: Buffer = buffer({ size: [73, 2], float: 32, filter: 'nearest' }, p => {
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

  const me = fallen(i)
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

  // A slow breeze to the left, and each leaf's own sway: it slips sideways, and
  // hangs for a moment at the end of each swing.
  const breeze = -(8 + 6 * sin(time * 0.11) + 4 * sin(time * 0.37 + 1.3)) * me.long * 0.055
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
  // A leaf lies with its middle a little above the edge, so that it seems to rest on it.
  const floorY = box.w * size.y + 1 + me.long * 0.26 * scale()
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
    if (pos.y < -50) {
      // Back again: from the branch, or from trees out of sight above.
      const from = LEAF.at(FAR + floor(hash(i + time * 0.7) * (LEAVES - FAR)))
      const bough = fromCorner(signed(from[0] & 1023) - 64, signed((from[0] >> 10) & 1023))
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

// How far the end of each limb has swung from its place: a spring the breeze and the pointer push.
const swing: Buffer = buffer({ size: [LIMBS, 1], float: 32, filter: 'nearest' }, p => {
  const c = p.cell.x
  const now = tick()
  const last = swing.at(p.cell)
  const hang = BEND.at(c * 5 + 4)
  const slack = 0.4 + hang.y / 520
  let pos = vec2(last.xy)
  let vel = vec2(last.zw)
  let push = vec2(34 * sin(time * 0.62 + c * 0.7) + 30 * sin(time * 0.27 + 1.1), 16 * sin(time * 0.81 + c * 1.3))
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
  return first ? vec4(0) : kept(vec4(clamp(pos, -26, 26), clamp(vel, -160, 160)))
})

// The wood behind it all, drawn once and far out of focus: mist with the last sun in it, a few
// trunks that fade into it with distance, and the glow of leaves that catch the light.
const dusk = buffer({ once: true, scale: 0.25, float: 16 }, p => {
  const k = scale()
  const from = vec2((size.x - p.point.x) / k, (size.y - p.point.y) / k)
  const sun = vec2((from.x - 230) / 600, (from.y - 190) / 370)
  const glow = exp(-dot(sun, sun))
  const drifts = 0.55 + 0.6 * noise(from.x / 340 + 3, from.y / 130) + 0.3 * noise(from.x / 130, from.y / 90 + 9)
  // The mist lies low, and hides the feet of the trees.
  const low = smoothstep(420, 980, from.y + 120 * noise(from.x / 210 + 5, 2.5))
  const mist = vec3(mix(vec3(0.0052, 0.0035, 0.0029), vec3(0.0098, 0.0057, 0.0036), p.uv.y) + (vec3(0.05, 0.0172, 0.0036) * glow + vec3(0.04, 0.0142, 0.0022) * exp(-3.2 * dot(sun, sun))) * drifts)
  let color = mist
  for (let i = 0; i < 13; i++) {
    // From far, thin and pale to near, broad and dark.
    const near = i / 12
    const own = hash(i * 3.17 + 1.3)
    const lean = (hash(i * 5.1 + 9.7) - 0.5) * 0.16
    const middle = -60 + 1980 * fract(i * 0.618 + 0.11) + 70 * (own - 0.5) + (from.y - 480) * lean + 26 * (noise(from.y / 240 + i * 7, 3.5) - 0.5)
    const wide = mix(6, 34, near * near) * (0.75 + 0.5 * own) * (1 + 0.0004 * from.y)
    const soft = 12 + 10 * near
    const gap = from.x - middle
    let there = smoothstep(wide + soft, wide - soft, abs(gap)) * min(1, (2 * wide) / soft)
    // One bare limb each, reaching up and out.
    const reach = gap * (own < 0.5 ? 1 : -1)
    const fork = from.y - (120 + 300 * hash(i + 7.9)) + reach * (0.7 + 0.5 * own) + reach * reach * 0.0012
    there = max(there, 0.6 * smoothstep(wide * 0.3 + soft, 0, abs(fork)) * step(0, reach) * smoothstep(260, 60, reach) * min(1, wide / soft))
    color = vec3(mix(color, vec3(mist * mix(0.72, 0.3, near)), there * mix(0.45, 0.8, near) * (1 - 0.75 * low)))
  }
  for (let i = 0; i < 34; i++) {
    // Out of focus, a leaf with the sun in it is a soft disk of light. They hang in clouds.
    const cloud = floor(i / 5)
    const heart = vec2(-20 + 560 * hash(cloud + 0.31), 40 + 420 * hash(cloud + 2.7) * hash(cloud + 6.1))
    const spot = vec2(heart + (vec2(hash(i + 1.9), hash(i + 3.3)) - 0.5) * vec2(230, 150))
    const wide = 10 + 26 * hash(i + 4.4)
    const gap = length(from - spot) / wide
    const tint = vec3(mix(vec3(0.026, 0.0042, 0.0014), vec3(0.032, 0.0116, 0.002), hash(i + 9.9)))
    color = vec3(color + tint * (0.2 + 0.6 * hash(i + 7.7)) * smoothstep(1.35, 0.55, gap))
  }
  return vec4(color, 1)
})

// The tree is painted here first, so that it can melt into the wood as one: were each part to
// fade by itself, you would see the limbs through the leaves.
const tree = buffer({})

const back = picture(p => {
  const lantern = state.at(vec2(COUNT, 0))
  const gap = vec2(p.point - lantern.xy)
  const here = shown()
  const near = exp(-dot(gap, gap) / 30000) * lantern.z * here
  const color = vec3(dusk.sample(p.uv).rgb + vec3(0.0062, 0.0034, 0.0014) * near)
  // A little grain, so the dark has no bands.
  const grain = (fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160
  const over = tree.at(p.cell)
  return vec4(vec3((sqrt(color) + grain) * (1 - over.a * here) + over.rgb * here), 1)
})

// ── What a leaf is ──────────────────────────────────────────────────────────
const cross = (a: vec3, b: vec3) => vec3(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)
/** v turned by the quaternion q. */
const turned = (q: vec4, v: vec3) => vec3(v + 2 * cross(vec3(q.xyz), vec3(cross(vec3(q.xyz), v) + q.w * v)))
/** The turn b, then the turn a. */
const after = (a: vec4, b: vec4) => vec4(vec3(a.w * b.xyz + b.w * a.xyz + cross(vec3(a.xyz), vec3(b.xyz))), a.w * b.w - dot(a.xyz, b.xyz))
const aboutX = (a: number) => vec4(sin(a / 2), 0, 0, cos(a / 2))
const aboutY = (a: number) => vec4(0, sin(a / 2), 0, cos(a / 2))
const aboutZ = (a: number) => vec4(0, 0, sin(a / 2), cos(a / 2))

/** How far the sheet bends out of flat at (u, v): its lobes droop, and it waves. */
const lift = (u: number, v: number, curl: number, seed: number) => -curl * (u * u + v * v * 0.8) + 0.055 * sin(u * 4.4 + seed * 31) * sin(v * 3.6 + seed * 17)

// The lobes of one half, from the tip to the foot: which way each points (sine, cosine), how
// long it is and how wide.
const LOBE = [
  [0, 1, 1, 0.172],
  [0.643, 0.766, 0.93, 0.162],
  [0.982, 0.19, 0.74, 0.134],
  [0.848, -0.53, 0.43, 0.094],
]

/**
 * The leaf at (u, v), measured from where its stalk joins it, the middle lobe being 1 long:
 * x is below 0 inside, y is how near a vein is, and zw tilts its normal.
 */
const blade = (u0: number, v0: number, seed: number) => {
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

/** The shade of a leaf, 0 to 1: every one draws its own, from deep red to orange. */
const shade = (hue: number) => {
  const red = vec3(mix(vec3(0.3, 0.012, 0.016), vec3(0.58, 0.036, 0.014), smoothstep(0, 0.36, hue)))
  const flame = vec3(mix(red, vec3(0.75, 0.125, 0.012), smoothstep(0.3, 0.66, hue)))
  return vec3(mix(flame, vec3(0.86, 0.27, 0.022), smoothstep(0.62, 1, hue)))
}

/** The color of the sheet at (u, v): redder to its edges, paler at its ribs, and a little worn. */
const pigment = (u: number, v: number, edge: number, vein: number, hue: number, seed: number) => {
  const mottle = noise(u * 5 + seed * 60, v * 5 + 7)
  const spots = noise(u * 19 + seed * 90, v * 19 + 3)
  const rim = smoothstep(-0.075, 0, edge)
  const own = clamp(hue + 0.24 * (mottle - 0.5) - 0.2 * rim + 0.1 * (0.5 - length(vec2(u, v))), 0, 1)
  let color = vec3(shade(own) * (0.72 + 0.5 * mottle))
  color = vec3(mix(color, vec3(0.085, 0.026, 0.012), 0.6 * smoothstep(0.78, 0.9, spots) + 0.35 * rim * mottle))
  return vec3(mix(color, vec3(color * 1.25 + vec3(0.1, 0.04, 0.006) * (0.4 + hue)), vein * 0.7))
}

/** Light on a thin sheet whose normal n faces you. */
const lit = (n: vec3, at: vec2, thin: number) => {
  const lantern = state.at(vec2(COUNT, 0))
  const toward = vec3(lantern.xy - at, 74)
  const reach = dot(toward, toward)
  const near = lantern.z * exp(-reach / 34000) * clamp(dot(n, vec3(toward / sqrt(reach))) * 0.8 + 0.2, 0, 1)
  const front = clamp(dot(n, KEY) * 0.78 + 0.22, 0, 1)
  const through = clamp(0.12 - dot(n, SUN) * 0.88, 0, 1)
  const edge = 1 - clamp(n.z, 0, 1)
  return vec3(
    vec3(0.7, 0.57, 0.44) * front * front +
      vec3(0.62, 0.37, 0.17) * through * thin +
      vec3(0.078, 0.058, 0.046) * (0.75 + 0.25 * n.y) +
      vec3(0.1, 0.08, 0.066) * edge * edge * edge +
      vec3(0.46, 0.33, 0.2) * near,
  )
}

/**
 * One leaf, painted. `hold` is the turn it is in, `soft` how blurred it is, `light` how much
 * reaches it, and `keep` how bright it may stay behind words, where `behind` is 1.
 */
const paintLeaf = (u: number, v: number, hold: vec3, seed: number, soft: number, light: number, behind: number, keep: number, at: vec2) => {
  const q = vec4(hold, sqrt(max(1 - dot(hold, hold), 0)))
  const own = blade(u, v, seed)
  const curl = 0.1 + 0.26 * fract(seed * 17.3)
  const w = 3.6 * v + seed * 17
  const k = 4.4 * u + seed * 31
  const rise = vec2(-2 * curl * u + 0.242 * cos(k) * sin(w), -1.6 * curl * v + 0.198 * sin(k) * cos(w))
  const n = turned(q, vec3(normalize(vec3(own.zw - rise, 1))))
  // From behind you see its paler, duller underside.
  const way = n.z < 0 ? -1 : 1
  const seen = vec3(normalize(vec3(n.xy * way, max(n.z * way, 0.06))))
  const blur = max(fwidth(own.x) * 0.75, soft)
  const cover = smoothstep(blur, -blur, own.x)
  const hue = hash(seed * 91.7 + 2.2)
  const sheet = pigment(u, v, own.x, own.y * (1 - min(soft * 6, 1)), hue, seed)
  const under = vec3(mix(sheet, vec3(dot(sheet, vec3(0.4, 0.5, 0.1)) * vec3(1.5, 0.62, 0.3)), 0.3))
  const color = vec3((way < 0 ? under : sheet) * lit(seen, at, 1) * light)
  // A waxy leaf catches a little of the light in front as a sheen.
  const half = vec3(normalize(vec3(KEY + vec3(0, 0, 1))))
  const gloss = max(dot(seen, half), 0)
  const shine = vec3(vec3(0.034, 0.025, 0.016) * gloss * gloss * gloss * gloss * gloss * gloss * gloss * gloss * light * (way < 0 ? 0.2 : 1))
  return vec4(vec3(sqrt(calm(vec3(color + shine), behind, keep)) * cover), cover)
}

// A leaf is a sheet of a few pieces each way, two triangles each, that just holds its outline: 3
// in the air and on the branch, and 2 where it is out of focus. The app
// adds up the area of every triangle a group draws, each with a rim of a pixel and a half, and
// draws none of the group in a frame where that passes its `cover`: measure that again after a
// change to the mesh.
const corner = (n: number, room: number, many: number) => {
  const piece = floor(n / 6)
  const c = n - piece * 6
  const right = c === 1 || c === 2 || c === 4 ? 1 : 0
  const up = c === 2 || c === 4 || c === 5 ? 1 : 0
  const x = (mod(piece, many) + right) / many
  const y = (floor(piece / many) + up) / many
  return vec2(mix(-0.86 - room, 0.86 + room, x), mix(-0.36 - room, 1.07 + room, y))
}

// ── Drawing the branch ──────────────────────────────────────────────────────
const RAD = PI / 180

/** How far limb l has swung, a part t of the way along it: with the limb it grows from, and by itself. */
const sway = (l: number, t: number) => {
  const from = GIRTH.at(l)
  const base = from.z < 0 ? vec2(0) : vec2(swing.at(vec2(from.z, 0)).xy * from.w * from.w)
  return vec2(base + swing.at(vec2(l, 0)).xy * t * t)
}

/** Leaf f, unpacked, and where it is now: its knot on the limb, and where its stalk meets it. */
const hung = (f: number) => {
  const row = LEAF.at(f)
  const long = signed((row[0] >> 20) & 63)
  const limb = signed((row[0] >> 26) & 31)
  const drift = sway(limb, signed((row[1] >> 28) & 7) / 7)
  const gust = swing.at(vec2(limb, 0)).z / 160
  const flutter = 0.07 * sin(time * (1.1 + 0.5 * hash(f)) + f * 2.1) + 0.05 * sin(time * 2.7 + f) * sin(time * 0.31 + f * 0.2)
  const angle = signed(row[1] & 511) * RAD + flutter * 0.6 + gust * 0.35
  const tilt = signed((row[1] >> 9) & 63) * RAD
  const knot = vec2(fromCorner(signed(row[0] & 1023) - 64, signed((row[0] >> 10) & 1023)) + drift * scale())
  const stalk = long * (0.34 + 0.22 * hash(f + 3.3)) * mix(1, 0.8, tilt)
  return {
    long,
    knot,
    foot: vec2(knot + vec2(cos(angle), sin(angle)) * stalk * scale()),
    // Seen from in front, a leaf tips away from you or to you, and leans to a side.
    hold: after(aboutZ(angle - PI / 2), after(aboutY((signed((row[1] >> 15) & 63) / 0.7 - 45) * RAD + flutter * 1.6), aboutX((hash(f + 8.8) < 0.5 ? -tilt : tilt) + flutter + gust * 0.4))),
    light: signed((row[1] >> 21) & 15) / 15,
    blur: signed((row[1] >> 25) & 7) * 0.035,
  }
}

const leafOnBranch = (n: number, i: number, many: number) => {
  const f = floor(i / 2)
  const isShadow = i - f * 2 < 0.5
  const me = hung(f)
  const seed = hash(f * 3.7 + 1.9)
  // First comes the soft shadow each leaf throws on what is behind it.
  const square = vec2(n === 1 || n === 2 || n === 4 ? 1 : -1, n === 2 || n === 4 || n === 5 ? 1 : -1)
  const middle = vec2(me.foot + turned(me.hold, vec3(0, 0.36, 0)).xy * me.long * scale())
  const spot = corner(n, me.blur + (1.5 * px) / me.long, many)
  const at = turned(me.hold, vec3(spot, lift(spot.x, spot.y, 0.1 + 0.26 * fract(seed * 17.3), seed)))
  const point = isShadow ? vec2(middle + (square * 0.72 * me.long + vec2(2, -5)) * scale()) : vec2(me.foot + at.xy * me.long * scale())
  const q = vec4(me.hold * (me.hold.w < 0 ? -1 : 1))
  return {
    at: (point / size) * 2 - 1,
    a: isShadow ? vec4(square, 0, 0) : vec4(spot, q.xy),
    b: vec4(q.z, isShadow ? -1 : floor(seed * 999) + 0.005 + 0.99 * words(point), me.blur, me.light),
    // The shadow is one square. Out of focus, it is too faint to see.
    hide: isShadow && (n > 5.5 || me.blur > 0.06),
  }
}

const paintOnBranch = (a: vec4, b: vec4, at: vec2) => {
  if (b.y < 0) {
    const dark = clamp(exp(-dot(a.xy, a.xy) * 2.6) * 1.4 - 0.12, 0, 1) * 0.34
    return vec4(vec3(vec3(0.05, 0.03, 0.024) * dark), dark)
  }
  return paintLeaf(a.x, a.y, vec3(a.zw, b.x), (floor(b.y) + 0.5) / 999, b.z, b.w * 0.95, (fract(b.y) - 0.005) / 0.99, 0.4, at)
}

const haze = shapes({ count: 24, instances: FAR * 2, cover: 0.45, into: tree, clear: true }, (vertex, i) => leafOnBranch(vertex, i, 2), s => paintOnBranch(s.a, s.b, s.point))
const foliage = shapes({ count: 54, instances: (LEAVES - FAR) * 2, cover: 0.95, into: tree }, (vertex, i) => leafOnBranch(vertex, i + FAR * 2, 3), s => paintOnBranch(s.a, s.b, s.point))

// The limbs: each a smooth line through five points, round and rough.
const wood = shapes(
  { count: 66, instances: LIMBS, cover: 0.075, draw: 'strip', into: tree },
  (vertex, n) => {
    const i = LIMBS - 1 - n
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
    const thick = mix(girth.x, girth.y, sqrt(t / 4)) * (0.88 + 0.3 * noise(t * 7 + i * 13, 2.5) * noise(t * 2.3 + i * 5, 7.5) + 0.12 * noise(t * 19, i))
    const kink = (noise(t * 2.6 + i * 9.7, 4.5) - 0.5) * 3 * t * (4 - t) * 0.25
    const side = mod(vertex, 2) * 2 - 1
    const at = vec2(fromCorner(spot.x, spot.y) + (sway(i, t / 4) + normal * (kink + side * (thick + 0.7))) * scale())
    return { at: (at / size) * 2 - 1, a: vec4(side * (1 + 0.7 / thick), t * mix(118, 88, min(i, 1)), thick, i), b: vec4(normal, words(at), 0) }
  },
  s => {
    const x = s.a.x
    const cover = smoothstep(1 + 0.5 / s.a.z, 1 - 0.5 / s.a.z, abs(x))
    const round = sqrt(max(1 - x * x, 0.02))
    // Gray bark with fissures that run along it, and lichen on the old wood.
    const along = s.a.y + s.a.w * 131
    const turn = x * (1 + 0.45 * x * x) * s.a.z
    const fissure = noise(turn * 1.3 + 40, along * 0.12) * 0.6 + noise(turn * 2.8 + 9, along * 0.36) * 0.4
    const lichen = smoothstep(0.62, 0.8, noise(turn * 0.35 + 3, along * 0.09)) * smoothstep(1.4, 3, s.a.z)
    const n = vec3(normalize(vec3(s.b.xy * (x + (fissure - 0.5) * 0.9) + vec2(0, (fissure - 0.5) * 0.35), round)))
    const bark = vec3(mix(vec3(mix(vec3(0.16, 0.062, 0.04), vec3(0.135, 0.108, 0.09), smoothstep(0.9, 2.6, s.a.z))), vec3(0.24, 0.23, 0.17), lichen * 0.6) * (0.35 + 1.1 * fissure))
    const color = calm(vec3(bark * lit(n, s.point, 0)), s.b.z, 0.5)
    return vec4(vec3(sqrt(color) * cover), cover)
  },
)

// Stalks: each leaf hangs from its knot by a thin red one.
const stalk = shapes(
  { count: 10, instances: LEAVES - FAR, cover: 0.06, draw: 'strip', into: tree },
  (vertex, i) => {
    const me = hung(i + FAR)
    const t = floor(vertex / 2) / 4
    const bend = vec2(mix(me.knot, me.foot, 0.5) + vec2(0, 0.14 * length(me.foot - me.knot)))
    const spot = vec2(mix(vec2(mix(me.knot, bend, t)), vec2(mix(bend, me.foot, t)), t))
    const way = vec2(mix(bend - me.knot, me.foot - bend, t))
    const normal = vec2(vec2(-way.y, way.x) / max(length(way), 0.01))
    const thick = (0.62 + 0.4 * (2 * t - 1) * (2 * t - 1)) * scale()
    const side = mod(vertex, 2) * 2 - 1
    return { at: ((spot + normal * side * (thick + 0.6)) / size) * 2 - 1, a: vec4(side * (thick + 0.6), thick, t, me.light), b: vec4(normal, words(spot), 0) }
  },
  s => {
    const x = s.a.x / s.a.y
    const cover = smoothstep(s.a.y + 0.45, s.a.y - 0.35, abs(s.a.x))
    const n = vec3(normalize(vec3(s.b.xy * clamp(x, -1, 1), 0.7)))
    const color = calm(vec3(vec3(mix(vec3(0.3, 0.1, 0.05), vec3(0.5, 0.07, 0.04), s.a.z)) * lit(n, s.point, 0.4) * s.a.w), s.b.z, 0.42)
    return vec4(vec3(sqrt(color) * cover), cover)
  },
)

// ── Drawing the leaves in the air ───────────────────────────────────────────
const drift = shapes(
  { count: 54, instances: COUNT, cover: 0.45 },
  (vertex, i) => {
    const me = fallen(i)
    const motion = state.at(vec2(i, 0))
    const pose = state.at(vec2(i, 1))
    // Fewer leaves in a small window.
    const room = clamp((size.x * size.y) / 1300000, 0.4, 1)
    const spare = me.loose < 0.5 && fract(i * 0.618) > room
    const seen = shown() * (me.loose > 0.5 ? smoothstep(0, 1.2, pose.z) * smoothstep(LIFE, LIFE - 0.12, pose.z) : 1)
    const seed = hash(i * 5.3 + 0.7)

    // It rocks as it glides and now and then rolls right over. It lies down when it lands.
    const beat = time * me.rate + me.phase
    const over = pose.x * 0.55 + 0.75 * sin(beat) + 0.35 * sin(beat * 0.43 + i)
    const flying = after(aboutZ(pose.x), after(aboutY(over), aboutX(-0.5 + 0.55 * cos(beat * 0.8 + i * 1.7))))
    const lying = after(aboutX(-1.12), aboutZ(pose.x))
    const near = vec4(lying * (dot(lying, flying) < 0 ? -1 : 1))
    const hold = vec4(normalize(mix(flying, near, pose.w)))

    const spot = corner(vertex, 0.05 * (1 - me.depth) + (1.5 * px) / me.long, 3)
    const curl = 0.1 + 0.26 * fract(seed * 17.3)
    const at = turned(hold, vec3(spot.x, spot.y - 0.36, lift(spot.x, spot.y, curl, seed) + 0.1 * curl))
    const point = vec2(motion.xy + at.xy * me.long * scale())
    const q = vec4(hold * (hold.w < 0 ? -1 : 1))
    return {
      at: (point / size) * 2 - 1,
      a: vec4(spot, q.xy),
      b: vec4(q.z, floor(seed * 999) + 0.005 + 0.99 * words(point), me.depth, seen),
      hide: spare || seen < 0.01,
    }
  },
  s => {
    // Its stalk trails behind it, thin and a little bent.
    const x = s.a.x - 0.12 * s.a.y * s.a.y
    const fine = max(fwidth(x), 0.004)
    const stem = smoothstep(0.013 + fine, 0.013 - fine * 0.4, abs(x)) * step(s.a.y, 0) * step(-0.34, s.a.y)
    const behind = (fract(s.b.y) - 0.005) / 0.99
    const sheet = paintLeaf(s.a.x, s.a.y, vec3(s.a.zw, s.b.x), (floor(s.b.y) + 0.5) / 999, 0.045 * (1 - s.b.z), 0.42 + 0.55 * s.b.z, behind, 0.5, s.point)
    const red = calm(vec3(0.16, 0.03, 0.016), behind, 0.5)
    return vec4((sheet + vec4(vec3(sqrt(red) * stem), stem) * (1 - sheet.a)) * s.b.w)
  },
)

export default shader({ fps: 30, passes: [state, swing, dusk, tree, haze, wood, stalk, foliage, back, drift] })
