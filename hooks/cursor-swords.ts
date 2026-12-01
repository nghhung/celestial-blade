import { abs, atan, buffer, clamp, cos, dot, dt, exp, first, floor, fract, length, max, min, mix, mod, normalize, picture, pointer, pointerCount, pointers, pow, range, shader, shapes, sin, size, smoothstep, step, table, time, values, vec2, vec3, vec4 } from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

// Drawn on the GPU over the scene (desktop only; where shaders do not play, the Svg shows as it is):
//  1. A sword that follows the pointer and turns its tip toward the way it moves. Its design is the chosen formation's
//     sword: jade (three-talents), violet (purple-thunder), fire (vermilion-lotus) or gold (ten-thousand-swords).
//  4. A long hold also casts sword shadows: translucent copies of the cursor sword thrown along its tip, a fan every 0.4 s.
//  3. Hold the button down for HOLD_LAUNCH_SECONDS and the cursor sword launches a small swarm that circles the held point,
//     lunges at it in turn, and follows the pointer while the button stays down; let go and the swarm flies home and fades.
//  2. A click (on the bare backdrop or over the chat) splits that formation's swords off the cursor sword. They fly out
//     into the formation around the click point, fly in it for a few seconds, then fade. No formation shows until a click.
// Every sword is a small quad painted in its own units (pommel at 0, tip at 160), so cost follows the swords drawn, not
// the window. The mod feeds `kind` (0 to 3) from the chosen formation. All motion is slow and continuous: no flashing.

const TWO_PI = 6.2831853
const HALF_PI = 1.5707963
const DESIGN_LENGTH = 160
const SOFT_EDGE = 1.4
const KIND_COUNT = 4

// The cursor sword.
const CURSOR_SWORD_LENGTH = 72
const FOLLOW_RATE = 8
const TURN_RATE = 9
const MOVING_SPEED_LOW = 25
const MOVING_SPEED_HIGH = 140
const TRAIL_FADE_RATE = 3.4
const TRAIL_RESOLUTION = 0.5

// The formation's life after a click, in seconds.
const NEVER = -1000
const FLIGHT_SECONDS = 1.1
const HOLD_SECONDS = 4.5
const FADE_SECONDS = 1
// Swords leave the cursor one after another, and each eases in and out of its flight, so no spot near the cursor is swept
// by many bright blades at once (that reads as flashing, and the shader system freezes the scene for it).
const LAUNCH_SPACING = 0.05
const APPEAR_SECONDS = 0.3
const TOTAL_SECONDS = FLIGHT_SECONDS + HOLD_SECONDS + FADE_SECONDS + 1.4

// How many swords each formation flies, and the most any flies. Instance 0 is the ring, then the swords, then the cursor sword.
const SWORD_COUNTS = table([3, 6, 8, 24])
const MOST_SWORDS = 24
const RING_INSTANCE = 0
const CURSOR_INSTANCE = MOST_SWORDS + 1

// The held-button swarm. The lunges are staggered and stop short of the held point, so no spot is crossed often enough to flash.
const SWARM_COUNT = 8
const SWARM_FIRST_INSTANCE = CURSOR_INSTANCE + 1
// The sword shadows a long hold casts: every SHOT_INTERVAL seconds the cursor sword throws a fan of translucent copies of
// itself along the way its tip points; each flies straight, thins out and is gone. A launch is a texel remembering where the
// sword was, which way it pointed and when, so steering the mouse turns the next volley. Spaced well apart, so no spot is crossed
// more than about twice a second.
const SHOT_LAUNCHES = 4
const SHOT_FAN = 3
const SHOT_FAN_SPREAD = 0.17
const SHOT_FIRST_INSTANCE = SWARM_FIRST_INSTANCE + SWARM_COUNT
const INSTANCE_COUNT = MOST_SWORDS + 2 + SWARM_COUNT + SHOT_LAUNCHES * SHOT_FAN
const SHOT_INTERVAL = 0.4
const SHOT_SPEED = 720
const SHOT_LIFE_SECONDS = 1.25
const SHOT_APPEAR_SECONDS = 0.08
const SHOT_SWORD_LENGTH = 62
const SHOT_OPACITY = 0.62
const HOLD_LAUNCH_SECONDS = 5
const SWARM_FLIGHT_SECONDS = 0.7
const SWARM_STAGGER = 0.07
const SWARM_FOLLOW_RATE = 4.5
const SWARM_RADIUS = 100
const SWARM_RADIUS_BREATH = 16
const SWARM_TURN_RATE = 0.8
const SWARM_LUNGE_SECONDS = 4
const SWARM_LUNGE_SHARE = 0.2
const SWARM_PLUNGE = 0.62
const SWARM_SWORD_LENGTH = 60
const SWARM_FADE_SECONDS = 0.8

// Geometry, in points and sword units.
const REACH = 205
const SWORD_BASE_LENGTH = 66
const QUAD_BACK = -100
const QUAD_FRONT = 180
const QUAD_HALF_HEIGHT = 46
const NEON_BLADE_START = 8
const NEON_BLADE_END = 160
const NEON_FADE_ACROSS_NEAR = 24
const NEON_FADE_ACROSS_FAR = 46
const NEON_FADE_TIP_NEAR = 150
const NEON_FADE_TIP_FAR = 180
const NEON_PULSE_RATE = 7
const NEON_BLOOM_FALLOFF = 0.07
const NEON_BLOOM_STRENGTH = 0.85
const NEON_RIM_FALLOFF = 0.3
const NEON_RIM_STRENGTH = 0.75
const NEON_BRIGHTEN = 1.3
const FORMATION_RESOLUTION = 1.5
const FORMATION_COVER = 0.3
const RING_OUTER = 95
const RING_DASHED = 80
const HEXAGON_APOTHEM = 52
const ELLIPSE_X = 140
const ELLIPSE_Y = 58
const ELLIPSE_TILT = -0.314
const ELLIPSE_LAP_SECONDS = 18

const input = values({ kind: [0, KIND_COUNT - 1] })

// One texel that remembers the cursor sword's place and heading: x, y in points, then the unit direction of its tip.
const follow: Buffer = buffer({ size: [1, 1], float: 32 }, p => {
  const previous = follow.at(p.cell)
  const home = vec2(mix(previous.xy, size * 0.5, first ? 1 : 0))
  const facing = vec2(mix(previous.zw, vec2(1, 0), first ? 1 : 0))
  const wanted = vec2(mix(home, pointer(0).at, pointerCount > 0 ? 1 : 0))
  const eased = vec2(mix(home, wanted, 1 - exp(-dt * FOLLOW_RATE)))
  const velocity = vec2((eased - home) / max(dt, 0.001))
  const speed = length(velocity)
  const direction = vec2(velocity / max(speed, 0.001))
  const steer = smoothstep(MOVING_SPEED_LOW, MOVING_SPEED_HIGH, speed) * (1 - exp(-dt * TURN_RATE))
  const turned = vec2(normalize(vec2(mix(facing, direction, steer) + vec2(0.0001, 0))))

  return vec4(eased.x, eased.y, turned.x, turned.y)
})

// A press, on the bare backdrop or over the chat: its place, and 1 in `z` on the frame it lands.
const pressed = (): vec4 => {
  let found = vec4(0, 0, 0, 0)

  for (const one of pointers) {
    const fresh = one.down * (one.age < 0.001 ? 1 : 0)
    const where = vec2(mix(vec2(found.x, found.y), one.at, fresh))

    found = vec4(where.x, where.y, max(found.z, fresh), 0)
  }

  return found
}

// Where the last click was, and when: x, y in points, time of the click (long ago until one happens).
const clickAt: Buffer = buffer({ size: [1, 1], float: 32 }, p => {
  const previous = clickAt.at(p.cell)
  const hit = pressed()
  const spot = vec2(mix(vec2(previous.x, previous.y), vec2(hit.x, hit.y), hit.z))
  const when = mix(first ? NEVER : previous.z, time, hit.z)

  return vec4(spot.x, spot.y, when, 0)
})

// Where the cursor sword was at that moment: the new swords split off from there.
const clickFrom: Buffer = buffer({ size: [1, 1], float: 32 }, p => {
  const previous = clickFrom.at(p.cell)
  const hit = pressed()
  const here = follow.at(vec2(0, 0))
  const start = vec2(mix(vec2(previous.x, previous.y), vec2(here.x, here.y), hit.z))

  return vec4(start.x, start.y, 0, 0)
})

// The hold: x = the second a hold that passed HOLD_LAUNCH_SECONDS began (long ago until one does), y = 1 while it lasts,
// z = the second it ended. A held press is a pointer that is down and has not lifted (`gone` 0).
const hold: Buffer = buffer({ size: [1, 1], float: 32 }, p => {
  const previous = hold.at(p.cell)
  let holding = 0

  for (const one of pointers) {
    holding = max(holding, one.down * (1 - step(0.0001, one.gone)) * step(HOLD_LAUNCH_SECONDS, one.age))
  }
  const began = holding * (1 - previous.y)
  const ended = (1 - holding) * previous.y

  return vec4(mix(first ? NEVER : previous.x, time, began), holding, mix(first ? NEVER : previous.z, time, ended), 0)
})

// The swarm's centre: it starts on the cursor sword when a hold begins, follows the held pointer while it lasts, and
// returns to the cursor sword after. x, y in points.
const swarm: Buffer = buffer({ size: [1, 1], float: 32 }, p => {
  const previous = swarm.at(p.cell)
  const state = hold.at(vec2(0, 0))
  const cursor = follow.at(vec2(0, 0))
  let target = vec2(cursor.x, cursor.y)

  for (const one of pointers) {
    const held = one.down * (1 - step(0.0001, one.gone)) * step(HOLD_LAUNCH_SECONDS, one.age)

    target = vec2(mix(target, one.at, held))
  }
  const justBegan = step(time - state.x, dt * 1.5)
  const start = vec2(mix(vec2(previous.x, previous.y), vec2(cursor.x, cursor.y), mix(first ? 1 : 0, 1, justBegan)))
  const eased = vec2(mix(start, target, 1 - exp(-dt * SWARM_FOLLOW_RATE)))

  return vec4(eased.x, eased.y, 0, 0)
})

// The volleys: one texel per launch, x, y where the cursor sword was, z the angle its tip pointed, w when. A launch is written
// into the next texel in turn each SHOT_INTERVAL while the hold lasts.
const volley: Buffer = buffer({ size: [SHOT_LAUNCHES, 1], float: 32 }, p => {
  const previous = volley.at(p.cell)
  const state = hold.at(vec2(0, 0))
  const cursor = follow.at(vec2(0, 0))
  const since = time - state.x
  const stepNow = floor(since / SHOT_INTERVAL)
  const stepBefore = floor((since - dt) / SHOT_INTERVAL)
  const mine = 1 - step(0.5, abs(mod(stepNow, SHOT_LAUNCHES) - p.cell.x))
  const fires = state.y * step(0.5, stepNow - stepBefore) * mine

  return vec4(
    mix(previous.x, cursor.x, fires),
    mix(previous.y, cursor.y, fires),
    mix(previous.z, atan(cursor.w, cursor.z), fires),
    mix(first ? NEVER : previous.w, time, fires),
  )
})

const unit = (angle: number): vec2 => vec2(cos(angle), sin(angle))
const turnBy = (v: vec2, angle: number): vec2 => vec2(v.x * cos(angle) - v.y * sin(angle), v.x * sin(angle) + v.y * cos(angle))
const weightOf = (kind: number, which: number): number => 1 - step(0.5, abs(kind - which))

// --- Where each formation puts sword `index`: an offset from the click point, a heading, a length and an opacity ---

const ellipseAngle = (index: number): number => time * (TWO_PI / ELLIPSE_LAP_SECONDS) + (index * TWO_PI) / 3

const lotusAngle = (index: number): number => (index * TWO_PI) / 8 + time * 0.05
const lotusLunge = (index: number): number => sin(clamp(fract(time / 2.4 - index / 8) / 0.3, 0, 1) * 3.1415927) * 70

// The ten-thousand-swords cycle runs from the click: spiral in, whirl, scatter. `phase` is 0 to 1 across the held time.
// The swirl turns slowly on purpose: 24 swords sweeping round fast would flash any spot they pass more than three times
// a second, which the shader system does not tolerate; it freezes the whole scene for a moment when that goes on.
const CYCLE_START_SECONDS = 0.5
const CYCLE_SECONDS = 5
const SPIRAL_END = 0.4
const WHIRL_END = 0.65
const WHIRL_TURN = 0.9
const SPIRAL_TURN = 1.2
const cyclePhase = (age: number): number => clamp((age - CYCLE_START_SECONDS) / CYCLE_SECONDS, 0, 1)
const spiralWeight = (age: number): number => 1 - step(SPIRAL_END, cyclePhase(age))
const whirlWeight = (age: number): number => step(SPIRAL_END, cyclePhase(age)) * (1 - step(WHIRL_END, cyclePhase(age)))
const scatterWeight = (age: number): number => step(WHIRL_END, cyclePhase(age))
const ringAngle = (index: number): number => (index * TWO_PI) / MOST_SWORDS

const cycleRadius = (age: number): number => {
  const phase = cyclePhase(age)
  const inward = 150 - 124 * smoothstep(0, 1, phase / SPIRAL_END)
  const spread = (phase - WHIRL_END) / (1 - WHIRL_END)

  return spiralWeight(age) * inward + whirlWeight(age) * 28 + scatterWeight(age) * (26 + 134 * spread * spread)
}

const cycleAngle = (index: number, age: number): number => {
  const phase = cyclePhase(age)
  const spiral = ringAngle(index) + SPIRAL_TURN * (phase / SPIRAL_END)
  const whirl = ringAngle(index) + SPIRAL_TURN + WHIRL_TURN * ((phase - SPIRAL_END) / (WHIRL_END - SPIRAL_END))

  return spiralWeight(age) * spiral + whirlWeight(age) * whirl + scatterWeight(age) * (ringAngle(index) + SPIRAL_TURN + WHIRL_TURN)
}

const offsetOf = (kind: number, index: number, age: number): vec2 => {
  const swing = ellipseAngle(index)
  const ellipse = turnBy(vec2(cos(swing) * ELLIPSE_X, sin(swing) * ELLIPSE_Y), ELLIPSE_TILT)
  const thunder = vec2(unit(time * 0.4 + (index * TWO_PI) / 6) * 82)
  const lotus = vec2(unit(lotusAngle(index)) * (44 + 18 * sin(time * 0.9) + lotusLunge(index)))
  const cycle = vec2(unit(cycleAngle(index, age)) * cycleRadius(age))

  return vec2(ellipse * weightOf(kind, 0) + thunder * weightOf(kind, 1) + lotus * weightOf(kind, 2) + cycle * weightOf(kind, 3))
}

const headingOf = (kind: number, index: number, age: number): vec2 => {
  const swing = ellipseAngle(index)
  const ellipse = vec2(normalize(turnBy(vec2(-sin(swing) * ELLIPSE_X, cos(swing) * ELLIPSE_Y), ELLIPSE_TILT)))
  const thunder = unit(time * 0.4 + (index * TWO_PI) / 6 + HALF_PI)
  const lotus = unit(lotusAngle(index))
  const around = unit(cycleAngle(index, age))
  const tangent = vec2(-around.y, around.x)
  const cycle = vec2(vec2(-around.x, -around.y) * spiralWeight(age) + tangent * whirlWeight(age) + around * scatterWeight(age))
  const mixed = vec2(ellipse * weightOf(kind, 0) + thunder * weightOf(kind, 1) + lotus * weightOf(kind, 2) + cycle * weightOf(kind, 3))

  return vec2(normalize(mixed + vec2(0.0001, 0)))
}

const nearness = (index: number): number => (sin(ellipseAngle(index)) + 1) * 0.5

const lengthOf = (kind: number, index: number): number =>
  SWORD_BASE_LENGTH * (weightOf(kind, 0) * (0.75 + 0.5 * nearness(index)) + weightOf(kind, 1) * 0.95 + weightOf(kind, 2) * 0.9 + weightOf(kind, 3) * 0.8)

const opacityOf = (kind: number, index: number): number => weightOf(kind, 0) * (0.55 + 0.45 * nearness(index)) + (1 - weightOf(kind, 0))

// --- Drawing the swords and the ring, per pixel, in the shape's own units ---

/** Lays one flat colour of coverage `cover` over what is already drawn (premultiplied). */
const over = (base: vec4, red: number, green: number, blue: number, cover: number): vec4 =>
  vec4(red * cover + base.x * (1 - cover), green * cover + base.y * (1 - cover), blue * cover + base.z * (1 - cover), cover + base.w * (1 - cover))

const inside = (distance: number): number => 1 - smoothstep(-SOFT_EDGE, SOFT_EDGE, distance)

/** The soft glow around a blade, in one colour. */
const aura = (x: number, y: number, centreX: number, spanX: number): number =>
  exp(-length(vec2(x - centreX - clamp(x - centreX, -spanX, spanX), y)) * 0.05)

/** The wing guard every design shares: two curved wings sweeping back from the blade root. */
const wingGuard = (light: vec4, x: number, reach: number, red: number, green: number, blue: number): vec4 => {
  const back = 42 - x
  const wing = inside(abs(reach - (3 + back * 0.9)) - 2.4) * step(0, back) * step(back, 24)

  return over(light, red, green, blue, wing)
}

// Jade Wind (three-talents): pale blade with a bright runic spine, gold wing guard, teal hilt, jade gem, gold pommel, jade tassel.
const jadeDesign = (x: number, y: number): vec4 => {
  const reach = abs(y)
  let light = over(vec4(0, 0, 0, 0), 0.22, 0.74, 0.97, aura(x, y, 80, 80) * 0.35)
  const tailLength = clamp(-x / 90, 0, 1)
  const tassel = inside(abs(y - 6 * sin(-x * 0.09 + time * 4)) - 2.2 * (1 - tailLength)) * (1 - tailLength) * step(x, 0)

  light = over(light, 0.18, 0.83, 0.75, tassel * 0.85)
  light = over(light, 0.12, 0.44, 0.47, inside(reach - 3) * step(8, x) * step(x, 34))
  const bladeHalf = x < 136 ? 5.5 : 5.5 * (160 - x) / 24
  const blade = inside(reach - bladeHalf) * step(44, x) * step(x, 160)
  light = over(light, 0.83, 0.93, 0.95, blade)
  light = over(light, 0.22, 0.74, 0.97, blade * smoothstep(bladeHalf - 2.2, bladeHalf, reach) * 0.9)
  light = over(light, 0.62, 0.95, 1, inside(reach - 1.1) * step(50, x) * step(x, 148) * 0.95)
  light = wingGuard(light, x, reach, 0.96, 0.78, 0.35)
  light = over(light, 0.37, 0.95, 0.9, inside(length(vec2(x - 39, y)) - 3.4))

  return over(light, 0.96, 0.78, 0.35, inside(length(vec2(x - 4, y)) - 4.4))
}

// Purple Thunder (violet): angular dark violet blade, light violet edge, a white lightning bolt wound along it, crystal guard.
const violetDesign = (x: number, y: number): vec4 => {
  const reach = abs(y)
  let light = over(vec4(0, 0, 0, 0), 0.66, 0.33, 0.97, aura(x, y, 80, 80) * 0.4)
  const bladeHalf = x < 94 ? mix(8, 11, (x - 44) / 50) : x < 116 ? mix(11, 6, (x - 94) / 22) : 6 * (160 - x) / 44
  const blade = inside(reach - bladeHalf) * step(44, x) * step(x, 160)

  light = over(light, 0.16, 0.09, 0.28, inside(reach - 3.5) * step(10, x) * step(x, 34))
  light = over(light, 0.23, 0.14, 0.41, blade)
  light = over(light, 0.75, 0.52, 0.99, blade * smoothstep(bladeHalf - 1.8, bladeHalf, reach))
  light = over(light, 0.66, 0.33, 0.97, inside(reach - 0.9) * step(50, x) * step(x, 152))
  light = over(light, 0.95, 0.91, 1, inside(abs(y - 6 * sin(x * 0.35)) - 0.9) * step(48, x) * step(x, 128))
  light = over(light, 0.72, 0.65, 0.85, inside(reach - (17 - abs(x - 42) * 1.4)) * step(33, x) * step(x, 52))

  return over(light, 0.77, 0.71, 0.99, inside(length(vec2(x + 1, y)) - 4.5))
}

// Fire Spirit (vermilion-lotus): a rippling flame blade, red outer, orange body, yellow core, gold wing guard, deep red hilt.
const fireDesign = (x: number, y: number): vec4 => {
  const ripple = abs(y - 3 * sin(x * 0.12 + time * 6) * step(44, x))
  let light = over(vec4(0, 0, 0, 0), 0.98, 0.45, 0.09, aura(x, y, 100, 60) * 0.45)
  const flameHalf = 9 * clamp((172 - x) / 60, 0, 1)
  const flame = step(44, x) * step(x, 172)

  light = over(light, 0.5, 0.11, 0.11, inside(abs(y) - 3.4) * step(8, x) * step(x, 34))
  light = over(light, 0.94, 0.27, 0.27, inside(ripple - flameHalf * 1.25) * flame * 0.5)
  light = over(light, 0.98, 0.45, 0.09, inside(ripple - flameHalf) * flame)
  light = over(light, 0.99, 0.88, 0.28, inside(ripple - flameHalf * 0.45) * flame)
  light = wingGuard(light, x, abs(y), 0.98, 0.75, 0.14)

  return over(light, 0.98, 0.75, 0.14, inside(length(vec2(x - 4, y)) - 4.6))
}

// Ten Thousand Swords (holy gold): a pale gold blade with a white spine, gold halo rings behind the hilt, small wings, white gem.
const goldDesign = (x: number, y: number): vec4 => {
  const reach = abs(y)
  const halo = length(vec2(x - 30, y))
  let light = over(vec4(0, 0, 0, 0), 0.92, 0.7, 0.03, aura(x, y, 80, 80) * 0.4)
  const bladeHalf = x < 136 ? 6.5 : 6.5 * (162 - x) / 26
  const blade = inside(reach - bladeHalf) * step(44, x) * step(x, 162)

  light = over(light, 0.92, 0.7, 0.03, (1 - smoothstep(0.4, 1.6, abs(halo - 27))) * 0.9)
  light = over(light, 0.99, 0.9, 0.54, (1 - smoothstep(0.4, 1.4, abs(halo - 19))) * 0.7)
  light = over(light, 0.96, 0.91, 0.69, inside(reach - 3) * step(8, x) * step(x, 34))
  light = over(light, 1, 0.95, 0.72, blade)
  light = over(light, 0.92, 0.7, 0.03, blade * smoothstep(bladeHalf - 2, bladeHalf, reach))
  light = over(light, 1, 1, 1, inside(reach - 1.2) * step(48, x) * step(x, 150) * 0.9)
  light = wingGuard(light, x, reach, 0.92, 0.7, 0.03)
  light = over(light, 1, 1, 1, inside(length(vec2(x - 38, y)) - 3.4))

  return over(light, 0.92, 0.7, 0.03, inside(length(vec2(x - 4, y)) - 4.4))
}

/** The sword of formation `kind`, at sword units `x` (along, pommel 0, tip 160) and `y` (across). */
const plainDesignAt = (x: number, y: number, kind: number): vec4 =>
  vec4(jadeDesign(x, y) * weightOf(kind, 0) + violetDesign(x, y) * weightOf(kind, 1) + fireDesign(x, y) * weightOf(kind, 2) + goldDesign(x, y) * weightOf(kind, 3))

/** The neon colour of formation `kind`: jade, violet, fire or gold. */
const accentOf = (kind: number): vec3 =>
  vec3(
    0.37 * weightOf(kind, 0) + 0.75 * weightOf(kind, 1) + 1 * weightOf(kind, 2) + 1 * weightOf(kind, 3),
    0.92 * weightOf(kind, 0) + 0.52 * weightOf(kind, 1) + 0.55 * weightOf(kind, 2) + 0.82 * weightOf(kind, 3),
    0.83 * weightOf(kind, 0) + 0.99 * weightOf(kind, 1) + 0.15 * weightOf(kind, 2) + 0.28 * weightOf(kind, 3),
  )

/**
 * The sword with its neon on: colours pushed brighter, a tight saturated rim hugging the blade, and a wider bloom in the
 * formation's colour that breathes. The bloom fades to nothing before the quad's edge, so no box shows round the sword.
 */
const designAt = (x: number, y: number, kind: number): vec4 => {
  const base = plainDesignAt(x, y, kind)
  const accent = accentOf(kind)
  const distance = length(vec2(x - clamp(x, NEON_BLADE_START, NEON_BLADE_END), y))
  const window = (1 - smoothstep(NEON_FADE_ACROSS_NEAR, NEON_FADE_ACROSS_FAR, abs(y))) * (1 - smoothstep(NEON_FADE_TIP_NEAR, NEON_FADE_TIP_FAR, x)) * smoothstep(QUAD_BACK, QUAD_BACK * 0.6, x)
  const pulse = 0.86 + 0.14 * sin(time * NEON_PULSE_RATE)
  const bloom = exp(-distance * NEON_BLOOM_FALLOFF) * window * pulse
  const rim = exp(-distance * NEON_RIM_FALLOFF) * window * NEON_RIM_STRENGTH
  const glow = clamp(bloom * NEON_BLOOM_STRENGTH + rim, 0, 1)
  const free = 1 - base.w

  return vec4(
    min(base.x * NEON_BRIGHTEN, 1) + accent.x * glow * free,
    min(base.y * NEON_BRIGHTEN, 1) + accent.y * glow * free,
    min(base.z * NEON_BRIGHTEN, 1) + accent.z * glow * free,
    base.w + glow * free,
  )
}

/**
 * The neon array: a glowing outer circle, a turning dashed circle and a hexagon, in the formation's colour. A bright
 * comet runs round the circle and another round the hexagon the other way, the six hexagon corners take turns to
 * spark, and the whole array breathes. When it opens, it flares once. For the jade formation the flight track is drawn
 * too. `offset` is from the click point and `age` is seconds since the click. Every flash is slow and small (well
 * under three a second at any spot), so it stays clear of flashing.
 */
const ringAt = (offset: vec2, kind: number, age: number): vec4 => {
  const radius = length(offset)
  const angle = atan(offset.y, offset.x)
  const outer = 1 - smoothstep(0.5, 1.8, abs(radius - RING_OUTER))
  const dashes = step(0.5, fract(angle / TWO_PI * 36 + time * 0.05))
  const dashed = (1 - smoothstep(0.5, 1.5, abs(radius - RING_DASHED))) * dashes
  const spin = time * 0.03
  const hexagon = max(max(abs(dot(offset, unit(spin))), abs(dot(offset, unit(spin + 1.0472)))), abs(dot(offset, unit(spin + 2.0944))))
  const hex = 1 - smoothstep(0.5, 1.8, abs(hexagon - HEXAGON_APOTHEM))
  const breathe = 0.7 + 0.3 * sin(time * 2.2)
  const lines = (outer * 0.55 + dashed * 0.45 + hex * 0.5) * breathe
  const glow = (exp(-abs(radius - RING_OUTER) * 0.1) + exp(-abs(hexagon - HEXAGON_APOTHEM) * 0.12)) * 0.16 * breathe

  // Comets: a bright head with a tail behind it, one on each shape, running opposite ways.
  const circleComet = exp(-mod(time * 1.1 - angle, TWO_PI) * 2.4) * outer
  const hexComet = exp(-mod(angle + time * 0.8, TWO_PI) * 2.4) * hex
  // Corner sparks: each corner swells and fades about every 2.6 seconds, staggered round the hexagon.
  let sparks = 0
  for (const corner of range(6)) {
    const spot = unit(spin + 0.5236 + corner * 1.0472) * (HEXAGON_APOTHEM / 0.866)
    const swell = pow(max(sin(time * 2.4 + corner * 1.0472), 0), 6)

    sparks = sparks + exp(-dot(offset - spot, offset - spot) / 26) * swell
  }
  // One flare as the array opens.
  const flare = clamp(1 - age / 0.7, 0, 1) * (outer + hex) * 0.9

  const hot = clamp(circleComet * 0.9 + hexComet * 0.8 + sparks * 0.9 + flare, 0, 1)
  const body = clamp(lines + glow, 0, 1)
  const accent = accentOf(kind)
  const cover = clamp(body + hot, 0, 1)
  const turned = turnBy(offset, -ELLIPSE_TILT)
  const ratio = length(vec2(turned.x / ELLIPSE_X, turned.y / ELLIPSE_Y))
  const near = 1 - smoothstep(0.5, 1.6, abs(ratio - 1) * ELLIPSE_Y)
  const track = near * step(0.55, fract(atan(turned.y / ELLIPSE_Y, turned.x / ELLIPSE_X) / TWO_PI * 40 - time * 0.4)) * 0.5 * weightOf(kind, 0)
  const neon = vec4(mix(accent.x, 1, hot * 0.6) * cover, mix(accent.y, 1, hot * 0.6) * cover, mix(accent.z, 1, hot * 0.6) * cover, cover)

  return vec4(vec4(0.37 * track, 0.92 * track, 0.83 * track, track) + neon * (1 - track))
}

// --- The pass: one quad for the ring, one per sword, one for the cursor sword ---

/** How much of the formation shows `age` seconds after a click: full while flying and held, then fading out. */
const presence = (age: number): number =>
  step(0, age) * (1 - smoothstep(FLIGHT_SECONDS + HOLD_SECONDS, FLIGHT_SECONDS + HOLD_SECONDS + FADE_SECONDS, age))

const formation: Buffer = buffer({ scale: FORMATION_RESOLUTION, float: 16 })

const formationPass = shapes(
  { count: 4, instances: INSTANCE_COUNT, draw: 'strip', cover: FORMATION_COVER, into: formation, clear: true },
  (vertex, instance) => {
    const kind = floor(input.kind + 0.5)
    const click = clickAt.at(vec2(0, 0))
    const age = time - click.z
    const centre = vec2(click.x, click.y)
    const from = vec2(clickFrom.at(vec2(0, 0)).xy)
    const corner = vec2(mod(vertex, 2), floor(vertex / 2))
    const isRing = weightOf(instance, RING_INSTANCE)
    const isCursor = weightOf(instance, CURSOR_INSTANCE)
    const isShot = step(SHOT_FIRST_INSTANCE - 0.5, instance)
    const isSwarm = step(SWARM_FIRST_INSTANCE - 0.5, instance) * (1 - isShot)
    const isSword = 1 - isRing - isCursor - isSwarm - isShot
    const swordIndex = max(instance - 1, 0)

    // Where this sword is: it leaves the cursor sword (staggered) and settles into its place in the formation.
    const launched = age - swordIndex * LAUNCH_SPACING
    const progress = clamp(launched / FLIGHT_SECONDS, 0, 1)
    const travel = progress * progress * (3 - 2 * progress)
    const settled = smoothstep(0.7, 1, progress)
    const flight = vec2(normalize(vec2(centre - from + vec2(0.001, 0))))
    const place = vec2(mix(from, centre + offsetOf(kind, swordIndex, age), travel))
    const heading = vec2(normalize(vec2(mix(flight, headingOf(kind, swordIndex, age), settled) + vec2(0.0001, 0))))

    // A held-button swarm sword: it circles the swarm's centre, lunges at it in turn, and bursts out from the cursor sword when launched.
    const cursor = follow.at(vec2(0, 0))
    const held = hold.at(vec2(0, 0))
    const centreNow = swarm.at(vec2(0, 0))
    const slot = max(instance - SWARM_FIRST_INSTANCE, 0)
    const swarmAge = time - held.x - slot * SWARM_STAGGER
    const burst = smoothstep(0, 1, clamp(swarmAge / SWARM_FLIGHT_SECONDS, 0, 1))
    const around = unit(slot * TWO_PI / SWARM_COUNT + time * SWARM_TURN_RATE)
    const lunge = sin(clamp(fract(time / SWARM_LUNGE_SECONDS - slot / SWARM_COUNT) / SWARM_LUNGE_SHARE, 0, 1) * 3.1415927)
    const reach = (SWARM_RADIUS + SWARM_RADIUS_BREATH * sin(time * 1.3 + slot)) * (1 - SWARM_PLUNGE * lunge) * mix(1, burst, held.y)
    const swarmPoint = vec2(vec2(centreNow.x, centreNow.y) + around * reach)
    const tangent = vec2(-around.y, around.x)
    const swarmHeading = vec2(normalize(vec2(mix(tangent, vec2(-around.x, -around.y), lunge) + vec2(0.0001, 0))))
    const swarmAlpha = mix(1 - smoothstep(0, SWARM_FADE_SECONDS, time - held.z), smoothstep(0, 0.3, swarmAge), held.y)

    // A sword shadow: thrown from where the cursor sword was, along the way its tip pointed, thinning as it flies.
    const shotSlot = max(instance - SHOT_FIRST_INSTANCE, 0)
    const record = volley.at(vec2(floor(shotSlot / SHOT_FAN), 0))
    const shotAge = time - record.w
    const shotDirection = unit(record.z + (mod(shotSlot, SHOT_FAN) - 1) * SHOT_FAN_SPREAD)
    const shotPoint = vec2(vec2(record.x, record.y) + shotDirection * (SHOT_SPEED * max(shotAge, 0)))
    const shotAlpha = step(0, shotAge) * smoothstep(0, SHOT_APPEAR_SECONDS, shotAge) * (1 - smoothstep(SHOT_LIFE_SECONDS * 0.5, SHOT_LIFE_SECONDS, shotAge)) * SHOT_OPACITY

    const swordCentre = vec2(mix(mix(mix(place, vec2(cursor.x, cursor.y), isCursor), swarmPoint, isSwarm), shotPoint, isShot))
    const swordHeading = vec2(mix(mix(mix(heading, vec2(cursor.z, cursor.w), isCursor), swarmHeading, isSwarm), shotDirection, isShot))
    const scale = mix(mix(mix(lengthOf(kind, swordIndex), CURSOR_SWORD_LENGTH, isCursor), SWARM_SWORD_LENGTH, isSwarm), SHOT_SWORD_LENGTH, isShot) / DESIGN_LENGTH

    // The quad's corner in sword units, and where it lands in points.
    const local = vec2(mix(QUAD_BACK, QUAD_FRONT, corner.x), mix(-QUAD_HALF_HEIGHT, QUAD_HALF_HEIGHT, corner.y))
    const swordPoint = vec2(swordCentre + swordHeading * ((local.x - DESIGN_LENGTH * 0.5) * scale) + vec2(-swordHeading.y, swordHeading.x) * (local.y * scale))
    const ringLocal = vec2((corner.x * 2 - 1) * REACH, (corner.y * 2 - 1) * REACH)
    const point = vec2(mix(swordPoint, vec2(centre + ringLocal), isRing))
    const ringShown = presence(age) * smoothstep(0.5, 1, clamp(age / FLIGHT_SECONDS, 0, 1))
    const alpha = mix(mix(mix(presence(launched) * smoothstep(0, APPEAR_SECONDS, launched) * opacityOf(kind, swordIndex), 1, isCursor), swarmAlpha, isSwarm), shotAlpha, isShot) * (1 - isRing) + ringShown * isRing
    const paintAt = vec2(mix(local, ringLocal, isRing))
    const spare = isSword * step(SWORD_COUNTS.at(kind), swordIndex)
    const gone = step(TOTAL_SECONDS, age) * (1 - isCursor - isSwarm - isShot)
    const faint = (1 - isCursor) * (1 - step(0.002, alpha))

    return {
      at: vec2(point / size * 2 - 1),
      a: vec4(paintAt.x, paintAt.y, kind, alpha),
      b: vec4(isRing, 0, 0, 0),
      hide: spare + gone + faint > 0.5,
    }
  },
  spot => {
    const local = vec2(spot.a.x, spot.a.y)
    const light = mix(designAt(local.x, local.y, spot.a.z), ringAt(local, spot.a.z, time - clickAt.at(vec2(0, 0)).z), spot.b.x)

    return vec4(light * spot.a.w)
  },
)

// Keeps a soft glow where the cursor sword has been and fades it, so the sword drags a streak across the scene.
const trail: Buffer = buffer({ float: 16, scale: TRAIL_RESOLUTION }, p => {
  const faded = vec4(trail.sample(p.uv) * exp(-dt * TRAIL_FADE_RATE))
  const state = follow.at(vec2(0, 0))
  const offset = vec2(p.point - vec2(state.x, state.y))
  const along = abs(dot(offset, vec2(state.z, state.w)))
  const across = abs(dot(offset, vec2(-state.w, state.z)))
  const gap = length(vec2(max(along - CURSOR_SWORD_LENGTH * 0.5, 0), across))
  const glow = clamp(exp(-gap * 0.16) * 0.5, 0, 1)

  return vec4(max(faded.x, 0.3 * glow), max(faded.y, 0.85 * glow), max(faded.z, 0.8 * glow), max(faded.w, glow))
})

export default shader({
  fps: 60,
  passes: [
    follow,
    clickAt,
    clickFrom,
    hold,
    swarm,
    volley,
    formation,
    formationPass,
    trail,
    picture(p => {
      const swords = formation.sample(p.uv)

      return vec4(swords + trail.sample(p.uv) * (1 - swords.w))
    }),
  ],
})
