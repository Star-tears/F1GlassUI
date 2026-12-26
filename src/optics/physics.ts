/*! Adapted from Liquid Glass by Bilal Abdullah Gürşen, MIT.
 * https://github.com/bilalgursen/liquid-glass • see licenses/liquid-glass.txt
 */

export type Spring = { x: number; v: number }

/** Damped spring toward `target` (omega = speed, zeta = damping ratio; 1 = critical). */
export function stepSpring(s: Spring, target: number, omega: number, zeta: number, dt: number) {
  const d = s.x - target
  if (zeta > 0.9995) {
    const b = s.v + omega * d
    const e = Math.exp(-omega * dt)
    s.x = target + (d + b * dt) * e
    s.v = (s.v - omega * b * dt) * e
  } else {
    const wd = omega * Math.sqrt(1 - zeta * zeta)
    const b = (s.v + zeta * omega * d) / wd
    const e = Math.exp(-zeta * omega * dt)
    const cos = Math.cos(wd * dt)
    const sin = Math.sin(wd * dt)
    const x = (d * cos + b * sin) * e
    s.x = target + x
    s.v = e * wd * (b * cos - d * sin) - zeta * omega * x
  }
  const settled = Math.abs(s.x - target) < 5e-4 * Math.max(1, Math.abs(target)) && Math.abs(s.v) < 0.005
  if (settled) {
    s.x = target
    s.v = 0
  }
  return !settled
}

/** A tap can start and finish between frames. Give it a small initial impulse. */
export function startPress(s: Spring) {
  s.v = Math.max(s.v, 18 * (1 - s.x))
}

/** Firm contact, then a slightly softer rebound. Keep velocity across reversals. */
export function stepPress(s: Spring, held: boolean, dt: number) {
  return held ? stepSpring(s, 1, 31, 0.78, dt) : stepSpring(s, 0, 25, 0.62, dt)
}

// Separate springs let the horizontal and vertical axes settle at different times.
export const springPair = () => ({ horizontal: { x: 0, v: 0 }, vertical: { x: 0, v: 0 } })

export function stepHover(s: ReturnType<typeof springPair>, over: boolean, dt: number) {
  const x = stepSpring(s.horizontal, Number(over), 17, 0.42, dt)
  const y = stepSpring(s.vertical, Number(over), 12, 0.34, dt)
  return x || y
}

// Bound the displacement on a long drag. Stretch along the pull and narrow
// the opposite axis, then let both springs return through their rest point.
export function stepPull(s: Spring, distance: number, held: boolean, dt: number) {
  const target = held ? (7 * distance) / (32 + Math.abs(distance)) : 0
  return held ? stepSpring(s, target, 36, 1, dt) : stepSpring(s, 0, 20, 0.58, dt)
}

export function swell(hover: number, press: number, amount: number) {
  return 1 + amount * (hover + (2 - hover) * press)
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const saturate = (v: number) => Math.max(0, Math.min(1, v))

/** Lens dimensions are in design units. GlassViewSpec.unit converts them to CSS pixels. */
export type LensState = {
  x: number
  y: number
  hx: number
  hy: number
  radius: number
  bevel: number
  refract: number
  mag: number
  disp: number
  blurCenter: number
  blurEdge: number
  frost: number
  rim: number
  caustic: number
  inner: number
  topRefl: number
  shadowOpacity: number
  shadowSoftness: number
  shadowOffset: number
  stretchX: number
  stretchY: number
  shiftX: number
  pressLight?: number
  lightX?: number
  lightY?: number
  frostCenter?: string
  frostEdge?: string
  visible?: boolean
}

export type GlassOptics = {
  refraction: number
  restRefraction: number
  bevelWidth: number
  cornerRadius: number
  magnification: number
  dispersion: number
  blurCenter: number
  blurEdge: number
  frostBlur: number
  rimIntensity: number
  topReflection: number
  innerShading: number
  causticStrength: number
  shadowOpacity: number
  shadowSoftness: number
  shadowOffset: number
}

/** Default lens parameters for switches and sliders. */
export const sliderOptics: GlassOptics = {
  refraction: 37,
  restRefraction: 6,
  bevelWidth: 62,
  cornerRadius: 126,
  magnification: 0,
  dispersion: 0.12,
  blurCenter: 0.35,
  blurEdge: 2.2,
  frostBlur: 4,
  rimIntensity: 0.55,
  topReflection: 0.3,
  innerShading: 0.1,
  causticStrength: 0.08,
  shadowOpacity: 0.12,
  shadowSoftness: 34,
  shadowOffset: 22,
}

/**
 * Expand the resting thumb into the pressed lens. The spring may overshoot
 * the 0…1 range, so clamp optical parameters separately from lens dimensions.
 */
export function pressedLens(
  press: number,
  rest: { w: number; h: number },
  lens: { w: number; h: number },
  frostAtRest: number,
  o: GlassOptics = sliderOptics,
): Omit<LensState, 'x' | 'y' | 'stretchX' | 'stretchY' | 'shiftX'> {
  const p = Math.max(-0.12, Math.min(1.15, press))
  const pc = saturate(press)
  const hx = lerp(rest.w / 2, lens.w / 2, p)
  const hy = lerp(rest.h / 2, lens.h / 2, p)
  const frost = frostAtRest * (1 - pc)
  const clear = 1 - frost
  return {
    hx,
    hy,
    radius: Math.min(lerp(rest.h / 2, o.cornerRadius, pc), Math.min(hx, hy) - 1),
    bevel: Math.max(lerp(rest.h * 0.42, o.bevelWidth, pc), 2),
    refract: lerp(o.restRefraction, o.refraction, pc) * lerp(0.06, 1, clear),
    mag: o.magnification * pc,
    disp: o.dispersion * clear,
    blurCenter: lerp(o.blurCenter, o.frostBlur, frost),
    blurEdge: lerp(o.blurEdge, o.frostBlur, frost),
    frost,
    rim: o.rimIntensity * lerp(0.04, 1, clear),
    caustic: o.causticStrength * clear,
    // A fully frosted (white) pill is flat: no inner shading bands or top dimming.
    inner: o.innerShading * clear,
    topRefl: o.topReflection * clear,
    // Only clear glass casts a shadow; a frosted pill sits flat.
    shadowOpacity: o.shadowOpacity * lerp(0.55, 1, pc) * clear,
    shadowSoftness: o.shadowSoftness * lerp(0.6, 1, pc),
    shadowOffset: o.shadowOffset * lerp(0.5, 1, pc),
  }
}
