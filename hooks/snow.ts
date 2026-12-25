// A snowy night through a cold window: moonlit clouds, snow at every depth, and frost that has
// grown in from the corners of the glass. The pointer stirs the snow and melts the frost.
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
  scene,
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

const { awake, rises } = values({ awake: [0, 1], rises: [0, 1] })
/** How much there is besides the plain night, 0 to 1. */
const shown = () => {
  // The app lets a value run out as exp(-t / 0.3), so this is t.
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 1.6, time), rises)
}

/** The frost takes longer to come than the rest. */
const grown = () => {
  const since = -0.3 * log(max(awake, 0.001))
  return smoothstep(0.5, 0, since) * mix(1, smoothstep(0, 2.6, time), rises)
}

// A pointer can turn up at no real place, and one bad number would stay in a buffer for good.
const FAR_OFF = 100000
const sound = (a: number, or: number) => (abs(a) < FAR_OFF ? a : or)
const kept = (v: vec4) => vec4(sound(v.x, 0), sound(v.y, 0), sound(v.z, 0), sound(v.w, 0))
/** Whether a pointer is somewhere real. */
const real = (at: vec2, was: vec2) => abs(at.x) < FAR_OFF && abs(at.y) < FAR_OFF && abs(was.x) < FAR_OFF && abs(was.y) < FAR_OFF
/** Seconds since the last frame: never backwards, never a leap. */
const tick = () => (dt > 0 ? min(dt, 0.05) : 0)
const hash = (n: number) => fract(sin(n * 12.9898 + 4.137) * 43758.5453)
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
/** Quiet a color where `behind` is 1 (behind words), bright parts most, so the words stay easy to read. */
const calm = (color: vec3, behind: number, how: number) => {
  const bright = dot(color, vec3(0.2126, 0.7152, 0.0722))
  return vec3(color / (1 + how * bright * behind))
}

// ── The night outside ───────────────────────────────────────────────────────
/** Cloud, as noise that repeats. */
const cloud = buffer({ size: [512, 512], once: true, wrap: 'repeat' }, p => {
  let sum = 0
  let part = 0.5
  let wide = 4
  for (let o = 0; o < 7; o++) {
    sum += part * noise(p.uv.x * wide, p.uv.y * wide + o * 3, wide)
    part *= 0.54
    wide *= 2
  }
  return vec4(sum, 0, 0, 1)
})

/** Where the moon stands behind the clouds, in points. */
const moonAt = () => vec2(size.x - 170 * scale(), size.y - 120 * scale())
/** How much cloud there is over a place, about 0 to 1. Overhead it is near, and toward the foot of
 *  the window it runs off into the distance. */
const thick = (at: vec2, close: number) => {
  const k = scale()
  const up = max(at.y / (945 * k), 0) * 0.9 + 0.24
  const far = 1 / up
  const wind = time * 0.0024
  const spot = vec2(((at.x - size.x * 0.5) / (945 * k)) * far, far)
  const wide = cloud.sample(vec2(spot.x * 0.17 + wind + 0.2, spot.y * 0.2 + 0.31)).x - 0.5
  const puffs = cloud.sample(vec2(spot.x * 0.5 + wind * 2 + wide * 0.5, spot.y * 0.62 + wide * 0.7)).x - 0.5
  let sum = wide * 1.15 + puffs * 0.62
  if (close > 0.5) {
    sum += (cloud.sample(vec2(spot.x * 1.7 + wind * 4 + puffs * 0.4, spot.y * 2 + puffs * 0.5)).x - 0.5) * 0.2
  }
  return smoothstep(-0.1, 0.24, sum)
}
const sky = buffer({ scale: 0.34, float: 16 }, p => {
  const k = scale()
  const toMoon = vec2((moonAt() - p.point) / k)
  const far = length(toMoon)
  const way = vec2(toMoon / max(far, 1))
  const here = thick(p.point, 1)
  // What stands between a place and the light shades it, and thin cloud lets the light through.
  const next = thick(vec2(p.point + way * min(far * 0.6, 30) * k), 0)
  const more = thick(vec2(p.point + way * min(far * 0.8, 80) * k), 0)
  const through = exp(-(here * 1.5 + next * 1.3 + more * 1.1) * 1.05)
  const glow = 0.17 + 0.85 * exp((-far * far) / 80000) + 0.5 * exp((-far * far) / 560000)
  const up = p.uv.y
  const night = vec3(mix(vec3(0.0017, 0.0044, 0.0125), vec3(0.0032, 0.0092, 0.028), smoothstep(0, 1, up)))
  const clear = vec3(night + vec3(0.011, 0.031, 0.082) * glow)
  const body = vec3(vec3(0.0027, 0.0072, 0.0198) + vec3(0.135, 0.268, 0.54) * glow * through)
  const seen = smoothstep(-0.05, 0.4, up)
  return vec4(vec3(mix(clear, body, smoothstep(0.02, 0.4, here) * seen * shown())), here)
})

// ── The frost ───────────────────────────────────────────────────────────────
// The Svg beneath has it drawn, branch by branch. All else in that picture has a color on one line,
// from the night's to the clouds', and this is how far a color lies off it: so much of it is ice. A
// shade lies over the picture that grows with the way from the light, and is taken out here.
const drawn = (uv: vec2) => {
  const color = scene.sample(uv)
  const k = min(size.x / 480, size.y / 945)
  const far = length(vec2((vec2(1, 1) - uv) * size) / k - vec2(170, 120))
  return clamp((color.x * 2.51 - color.z * 0.882 + 0.0162) / (1 - 0.55 * min(far / 620, 1)) - 0.03, 0, 1)
}
const ice = buffer({ scale: 1, once: true, filter: 'mipmap' }, p => vec4(drawn(p.uv), 0, 0, 1))

/** From the window's top right corner to a place: to the left and down, in points of its layout. */
const fromCorner = (at: vec2) => vec2((size - at) / scale())
// What does not change about it, worked out once: how much ice is about, the thin film between the
// needles and along the frame, how late each place freezes over, and the edges that face the moon.
const LATEST = 1.8
const rime = buffer({ scale: 1, once: true }, p => {
  const q = fromCorner(p.point)
  const d = ice.sample(p.uv, 0).x
  const near = ice.sample(p.uv, 2.6).x
  const wide = ice.sample(p.uv, 5.2).x
  const facing = ice.sample(vec2(p.uv + vec2(1.1, 0.8) / size), 0).x
  const rough = cloud.sample(vec2(q / 340)).x - 0.5
  const fine = noise(q.x / 1.6, q.y / 1.6, 401) * 0.6 + noise(q.x / 3.7 + 9, q.y / 3.7, 211) * 0.4
  // Along the frame and in its corner the glass is frozen over, with a ragged edge.
  const frame = exp((-min(q.x, q.y) * (1 - rough * 1.6)) / 34) * smoothstep(760, 120, max(q.x, q.y)) + 0.9 * exp((-length(q) * (1 - rough)) / 120)
  const film = smoothstep(0.06, 0.62, wide * 1.5 + frame * 0.8 + rough * 0.5 * smoothstep(0, 0.1, wide)) * (0.4 + 0.85 * fine)
  const late = length(q) / 760 + rough * 0.7 - near * 0.18
  return vec4(near, clamp(film, 0, 1), clamp(late / LATEST, 0, 1), clamp((d - facing) * 1.4, 0, 1))
})

// How warm the glass is: the pointer warms it like a hand, and it cools down by itself.
const warm: Buffer = buffer({ size: [180, 112], float: 16 }, p => {
  const now = tick()
  let heat = warm.sample(p.uv).x
  const step4 = vec2(1 / warm.size)
  const around = (warm.sample(vec2(p.uv + vec2(step4.x, 0))).x + warm.sample(vec2(p.uv - vec2(step4.x, 0))).x + warm.sample(vec2(p.uv + vec2(0, step4.y))).x + warm.sample(vec2(p.uv - vec2(0, step4.y))).x) / 4
  heat = mix(heat, around, 0.06)
  heat = max(heat - now * 0.075, 0)
  const at = vec2(p.uv * size)
  for (const q of pointers) {
    if (!real(q.at, q.was)) {
      continue
    }
    const path = vec2((q.at - q.was) * step(0.0001, q.age))
    const along = clamp(dot(at - q.was, path) / max(dot(path, path), 0.01), 0, 1)
    const away = vec2(at - (q.was + path * along))
    heat += exp(-dot(away, away) / 2600) * now * mix(2.6, 0.7, q.over) * (1 + 2 * q.down)
  }
  return first ? vec4(0) : kept(vec4(clamp(heat, 0, 1.3), 0, 0, 1))
})

// ── What is behind the glass, and the frost on it ───────────────────────────
const back = picture(p => {
  const behind = words(p.point, 70)
  const d = drawn(p.uv)
  // As above: ice about, film, when it froze over, and how far it faces the moon.
  const kind = rime.sample(p.uv)
  // It has grown from the corner on, thick parts first, and melts the other way round.
  const late = kind.z * LATEST
  const thaw = warm.sample(p.uv).x - 0.5 * kind.x - 0.34 * d - 0.3 * (kind.y - 0.4)
  const here = smoothstep(late, late + 0.16, grown() * 1.25) * smoothstep(0.24, 0.08, thaw)
  const toMoon = vec2((moonAt() - p.point) / scale())
  const far = dot(toMoon, toMoon)
  const glow = 0.2 + 0.9 * exp(-far / 60000) + 0.5 * exp(-far / 330000)
  // The sky is bright near the moon: over a wide seam, so that no edge shows where the words begin.
  let color = calm(vec3(sky.sample(p.uv).rgb), words(p.point, 190), 11)
  color = vec3(mix(color, calm(vec3(vec3(0.07, 0.122, 0.22) * glow), behind, 20), min(kind.y * 0.62 + kind.x * 0.34, 0.86) * here))
  color = vec3(color + calm(vec3(vec3(0.29, 0.42, 0.65) * glow * (d * d * 0.7 + kind.w * 0.36 + d * 0.12) * here), behind, 26))
  const noisy = (fract(sin(dot(p.pixel, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 160
  return vec4(vec3(sqrt(color) + noisy), 1)
})

// ── The snow ────────────────────────────────────────────────────────────────
const FALLING = 250
const GROUPS = 3
const EACH = 16
const COUNT = FALLING + GROUPS * EACH
const LIFE = 2.6

/** How flake i is made. The list runs from far (small, slow) to near; the last are powder. */
const flake = (i: number) => {
  const loose = step(FALLING - 0.5, i)
  const depth = mix(i / FALLING, 0.2 + 0.4 * hash(i + 0.7), loose)
  // The nearest few are out of focus: big, soft and faint.
  const close = smoothstep(0.945, 1, depth)
  const wide = 1.1 + 3.4 * depth * depth + 9 * close
  return {
    loose,
    depth,
    close,
    wide,
    fall: 13 + 38 * depth + 34 * close + 9 * hash(i + 11.3),
    sway: 5 + 13 * hash(i + 23.9),
    rate: 0.5 + 0.9 * hash(i + 31.1),
    phase: hash(i + 47.7) * 2 * PI,
  }
}

// Two texels a flake: (x, y, vx, vy) in points, then (timer, rest, 0, 0). The last column counts presses.
const state: Buffer = buffer({ size: [COUNT + 1, 2], float: 32, filter: 'nearest' }, p => {
  const i = p.cell.x
  const now = tick()
  const book = state.at(vec2(COUNT, 0))
  if (i > COUNT - 0.5) {
    let presses = book.x
    for (const q of pointers) {
      if (q.down > 0.5 && q.age <= 0) {
        presses = mod(presses + 1, GROUPS)
      }
    }
    return first ? vec4(0) : kept(vec4(presses, 0, 0, 0))
  }
  const me = flake(i)
  const motion = state.at(vec2(i, 0))
  const more = state.at(vec2(i, 1))
  let pos = vec2(motion.xy)
  let vel = vec2(motion.zw)
  let timer = more.x
  let rest = more.y
  if (first) {
    pos = vec2(vec2(hash(i + 3.1), hash(i + 5.7)) * (size + 80) - 40)
  }
  const wind = -(9 + 8 * sin(time * 0.13) + 5 * sin(time * 0.37 + 1.3)) * (0.4 + 1.2 * me.depth)
  const beat = time * me.rate + me.phase
  const air = vec2(wind + me.sway * cos(beat) + 0.4 * me.sway * cos(beat * 2.7 + 1), -me.fall * (0.86 + 0.2 * sin(beat * 1.3)))
  vel = vec2(mix(vel, air, 1 - exp(-now * 1.5)))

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
    const push = exp((-gap * gap) / 14000) * smoothstep(30, 260, pace) * (1 - exp(-now * 9))
    const drag = vec2((path / max(far, 0.01)) * pace * 0.34 + (away / max(gap, 1)) * pace * 0.2)
    vel = vec2(mix(vel, drag, push))
    if (q.down > 0.5 && q.age <= 0) {
      const out = vec2(pos - q.at)
      const reach = max(length(out), 1)
      vel = vec2(vel + (out / reach) * mix(330, 140, q.over) * exp((-reach * reach) / 36000))
      const slot = i - FALLING
      const group = floor(slot / EACH)
      const n = slot - group * EACH
      if (slot > -0.5 && abs(group - book.x) < 0.5 && n < mix(EACH, 3.5, q.over)) {
        const aim = ((n + 1.5 * hash(i + time)) / EACH) * 2 * PI
        const dir = vec2(cos(aim), sin(aim))
        pos = vec2(q.at + dir * (3 + 12 * hash(i + time * 0.9)))
        vel = vec2(dir * (40 + 230 * hash(i + time * 1.7)) + vec2(0, 20 + 70 * hash(i + time * 1.3)))
        timer = LIFE
      }
    }
  }

  const before = pos.y
  const box = prompt()
  const floorY = box.w * size.y + 0.5
  const over = pos.x > box.x * size.x + 14 && pos.x < box.z * size.x - 14
  if (me.loose > 0.5) {
    timer = max(timer - now, 0)
    pos = vec2(pos + vel * now)
  } else if (timer > 0) {
    // Lying on the prompt box until it has melted or the wind takes it.
    timer -= now
    rest = mix(rest, 1, 1 - exp(-now * 6))
    pos = vec2(pos.x, mix(pos.y, floorY, 1 - exp(-now * 14)))
    if (!over || length(vel) > 100) {
      timer = -1
    }
    if (timer > -0.5 && timer <= 0) {
      pos = vec2(size.x * hash(i + time * 0.7), size.y + 20)
      timer = 0
      rest = 0
    }
  } else {
    pos = vec2(pos + vel * now)
    rest = mix(rest, 0, 1 - exp(-now * 5))
    if (timer > -0.5 && over && before > floorY && pos.y <= floorY && me.close < 0.01 && me.depth > 0.4) {
      pos = vec2(pos.x, floorY)
      timer = 4 + 5 * hash(i + time)
    }
    if (pos.y < -30) {
      pos = vec2(size.x * (hash(i + time * 0.7) * 1.15 - 0.02), size.y + 12 + 30 * hash(i + time))
      vel = air
      timer = 0
    }
    if (pos.x < -40) {
      pos = vec2(size.x + 36, pos.y)
    }
    if (pos.x > size.x + 40) {
      pos = vec2(-36, pos.y)
    }
  }
  return kept(p.cell.y < 0.5 ? vec4(pos, clamp(vel, -1500, 1500)) : vec4(timer, rest, 0, 0))
})

/** How much light falls on snow at a place. */
const moonlit = (at: vec2) => {
  const toMoon = vec2((moonAt() - at) / scale())
  const far = dot(toMoon, toMoon)
  return 0.3 + 0.75 * exp(-far / 90000) + 0.4 * exp(-far / 700000)
}

// So far off that each is a dot: they only fall.
const FAR = 600
const dust = shapes(
  { count: 1, instances: FAR, cover: 0.02, draw: 'points' },
  (vertex, i) => {
    const deep = hash(i + 0.3)
    const k = scale()
    const span = vec2(size + 40)
    const pace = 9 + 15 * deep
    const at = vec2(
      mod(hash(i + 3.9) * span.x - time * pace * 0.35 + 7 * sin(time * (0.3 + 0.5 * hash(i + 6.1)) + i), span.x) - 20,
      mod(hash(i + 8.3) * span.y - time * pace, span.y) - 20,
    )
    const wide = (0.75 + 0.95 * deep) * k
    const hushed = words(at, 40)
    return { at: (at / size) * 2 - 1, size: clamp((wide * 2.6) / px, 1, 12), a: vec4(shown() * (0.3 + 0.5 * deep) * moonlit(at) * mix(1, 0.4, hushed), 0, 0, 0) }
  },
  s => {
    const r = length(s.coord * 2 - 1)
    const cover = smoothstep(1, 0.1, r) * s.a.x * (1 - 0.8 * rime.sample(s.uv).x * grown())
    return vec4(vec3(vec3(0.72, 0.83, 1) * cover), cover)
  },
)

const snow = shapes(
  { count: 4, instances: COUNT, cover: 0.1, draw: 'strip' },
  (vertex, i) => {
    const me = flake(i)
    const motion = state.at(vec2(i, 0))
    const more = state.at(vec2(i, 1))
    const room = clamp((size.x * size.y) / 1300000, 0.4, 1)
    const spare = me.loose < 0.5 && fract(i * 0.618) > room
    // One that lies on the box melts away before it goes.
    const fade = me.loose > 0.5 ? smoothstep(0, 1.4, more.x) * smoothstep(LIFE, LIFE - 0.1, more.x) : mix(1, smoothstep(0, 1.6, more.x), step(0.001, more.x))
    const wide = me.wide * scale() * 1.5
    const corner = vec2(mod(vertex, 2) * 2 - 1, floor(vertex / 2) * 2 - 1)
    const turn = me.phase + time * (hash(i + 2.2) - 0.5) * 1.6 * (1 - more.y)
    const c = cos(turn)
    const s = sin(turn)
    // Near ones leave a little of their way in the picture.
    const run = vec2(motion.zw * 0.006 * (1 - more.y))
    const spot = vec2(corner.x * c - corner.y * s, corner.x * s + corner.y * c)
    const at = vec2(motion.xy + vec2(0, more.y * me.wide * 0.4) + spot * wide + run * dot(spot, run) / max(length(run), 0.2))
    const hushed = words(motion.xy, 50)
    const light = moonlit(motion.xy) * mix(1, 0.36, hushed) * mix(0.95 + 0.6 * me.depth, 0.55, me.close)
    const seen = shown() * fade * min(light, 0.86)
    return { at: (at / size) * 2 - 1, a: vec4(corner, seen, me.close), b: vec4(hash(i + 1.7), hash(i + 4.4), me.depth, 0), hide: spare || seen < 0.004 }
  },
  s => {
    const at = vec2(s.a.xy)
    const r = length(at)
    // A flake is a loose clump: its edge is ragged, and it is thicker here and there.
    const ragged = cloud.sample(vec2(at * 0.11 + s.b.xy * 7.3)).x - 0.52
    const inner = cloud.sample(vec2(at * 0.3 + s.b.yx * 5.1)).x
    const clump = smoothstep(0.86, 0.12, r + ragged * 1.9) * (0.7 + 0.9 * (inner - 0.35))
    const soft = exp(-r * r * 3.4) * smoothstep(1, 0.8, r)
    const cover = clamp(mix(clump, soft, s.a.w), 0, 1) * s.a.z * (1 - 0.82 * rime.sample(s.uv).x * grown())
    return vec4(vec3(vec3(0.76, 0.86, 1) * cover), cover)
  },
)

export default shader({ fps: 30, passes: [cloud, ice, rime, warm, state, sky, back, dust, snow] })
