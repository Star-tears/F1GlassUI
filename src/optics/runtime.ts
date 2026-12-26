/*! Adapted from Liquid Glass by Bilal Abdullah Gürşen, MIT.
 * https://github.com/bilalgursen/liquid-glass • see licenses/liquid-glass.txt
 */
// One shared WebGL2 context draws every glass control and copies the result into each control's
// own <canvas>, so a page full of controls never runs into the browser's GPU context limit.
//
// A view supplies its scene as two Canvas2D layers — `bg` (what sits beneath the
// glass: tracks, fills, labels) and `fg` (crisp content above it) — plus one lens in
// design units.

import type { LensState } from './physics.js'
import { glassTokens, hexToRgb, type GlassThemeName, type GlassTokens } from './tokens.js'

export type GlassViewSpec = {
  /** Canvas size in CSS px. */
  width: number
  height: number
  /** CSS px per design unit. */
  unit: number
  /** Advance animation; return true while anything still moves. */
  step?: (dt: number, reducedMotion: boolean) => boolean
  /** Paint both layers (contexts are cleared and scaled to CSS px) and return the lens. */
  draw: (
    bg: CanvasRenderingContext2D,
    fg: CanvasRenderingContext2D,
    tokens: GlassTokens,
    theme: GlassThemeName,
  ) => LensState
  /** 1 = foreground hides inside the clear lens so the refracted backdrop shows (segmented labels). */
  fgUnderLens?: number
  /** Redraw every frame even when the view is idle. */
  alwaysRender?: boolean
}

/** Running totals for one view: GPU passes and main-thread time spent in them. */
export type GlassViewStats = { renders: number; ms: number }

export type GlassViewHandle = {
  invalidate: () => void
  dispose: () => void
  stats: () => GlassViewStats
}

const SHADER_DPR_REF = 2.27 // Baseline device pixels per design unit for blur scaling.

type View = {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  spec: () => GlassViewSpec
  bgCanvas: HTMLCanvasElement
  fgCanvas: HTMLCanvasElement
  bgTex: WebGLTexture | null
  fgTex: WebGLTexture | null
  u: ReturnType<typeof createUniforms>
  devW: number
  devH: number
  dpr: number
  dirty: boolean
  visible: boolean
  surface: string
  renders: number
  renderMs: number
}

type Vec2 = [number, number]
type Vec3 = [number, number, number]

/** What a view last asked the shader for. Lengths are in design units unless they say otherwise. */
function createUniforms() {
  return {
    size: [1, 1] as Vec2,
    unit: 1,
    devicePx: 1,
    blurShift: 0,
    center: [0, 0] as Vec2,
    half: [1, 1] as Vec2,
    radius: 1,
    bevel: 1,
    refract: 0,
    mag: 0,
    disp: 0,
    blurC: 0.35,
    blurE: 2.2,
    frost: 0,
    rim: 0.55,
    caustic: 0.08,
    inner: 0.1,
    topRefl: 0.3,
    shOp: 0.12,
    shSoft: 34,
    shOff: 22,
    stretch: [1, 1] as Vec2,
    shift: [0, 0] as Vec2,
    frostCenter: [0.98, 0.98, 0.99] as Vec3,
    frostEdge: [0.89, 0.89, 0.91] as Vec3,
    surface: [0.87, 0.87, 0.89] as Vec3,
    lensOn: 1,
    pressLight: 0,
    lightOffset: [0, 0] as Vec2,
    fgHide: 0,
  }
}

// Two triangles cover the canvas. Each vertex stores its position and texture coordinates
// with v = 1 at the top.
const QUAD = new Float32Array([
  -1, 1, 0, 1, -1, -1, 0, 0, 1, 1, 1, 1, -1, -1, 0, 0, 1, -1, 1, 0, 1, 1, 1, 1,
])

const VERTEX = `#version 300 es
in vec2 aPos;
in vec2 aUv;
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

// The shader uses 1 / 1.4 for center flatness and 1 / 2.2 for sRGB darkening.
// Keep the expression order and uniform block layout stable to avoid GPU rounding differences.
// Guard pow() against negative bases and avoid normalizing a zero-length slope.
const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

layout( std140 ) uniform Lens {
  vec2 uSize;
  float uUnit;
  vec2 uCenter;
  vec2 uStretch;
  vec2 uHalf;
  float uRadius;
  float uBevel;
  float uRefract;
  vec2 uShift;
  float uMag;
  float uDisp;
  float uBlurC;
  float uBlurE;
  float uBlurShift;
  vec3 uSurface;
  float uTopRefl;
  vec3 uFrostCenter;
  vec3 uFrostEdge;
  float uFrost;
  float uInner;
  float uDevicePx;
  float uRim;
  float uCaustic;
  float uPressLight;
  vec2 uLightOffset;
  float uLensOn;
  float uFgHide;
  float uShSoft;
  float uShOff;
  float uShOp;
};
uniform sampler2D uBack;
uniform sampler2D uFront;

in vec2 vUv;
out vec4 outColor;

vec2 px;
vec2 p;
vec2 st;
vec2 stBack;
vec4 baseTexel;
vec4 base;
vec2 local;
vec2 q;
float dist;
vec2 qH;
float h;
vec2 qHx;
vec2 qHy;
vec3 normal;
float depth;
float edge;
vec2 qDx;
vec2 qDy;
vec2 sdfSlope;
vec2 sdfDir;
vec2 refr;
vec2 origin;
vec2 magnified;
vec2 atG;
vec2 uvG;
float disp;
vec2 atR;
vec2 uvR;
vec2 stR;
float lod;
vec4 texelR;
vec2 uvGreen;
vec2 stG;
vec4 texelG;
vec2 atB;
vec2 uvB;
vec2 stB;
vec4 texelB;
vec3 glass;
float nx;
float up;
float left;
float right;
float down;
vec3 rimCol;
float rimW;
float aa;
float mask;
vec2 stFg;
vec2 stFront;
vec4 fgTexel;
vec4 fg;
vec2 qNear;
vec2 qFar;
float keep;
vec4 col;

void main() {
  px = ( vec2( vUv.x, ( 1.0 - vUv.y ) ) * uSize );
  p = ( px / vec2( uUnit ) );
  st = vec2( vUv.x, vUv.y );
  stBack = st;
  baseTexel = texture( uBack, stBack );
  base = baseTexel;

  // The lens: this pixel from its centre, and how far outside its edge (negative inside)
  local = ( ( p - uCenter ) / uStretch );
  // A flat switch is a single silhouette. Use the track's pixel coverage for
  // both halves, even when zoom puts a horizontal edge between device pixels.
  if (uRadius == 0.0 && uFrost == 1.0) {
    float thumb = step(abs(local.x), uHalf.x) * uLensOn;
    outColor = vec4(mix(base.rgb, uFrostCenter * base.a, thumb), base.a);
    return;
  }
  q = ( ( abs( local ) - uHalf ) + vec2( uRadius ) );
  dist = ( ( length( max( q, 0.0 ) ) + min( max( q.x, q.y ), 0.0 ) ) - uRadius );

  // Surface normal from the bevel height field (0 at the rim, 1 across the flat middle)
  qH = ( ( abs( local ) - uHalf ) + vec2( uRadius ) );
  h = sqrt( ( 1.0 - pow( ( 1.0 - pow( clamp( ( ( - ( ( length( max( qH, 0.0 ) ) + min( max( qH.x, qH.y ), 0.0 ) ) - uRadius ) ) / uBevel ), 0.0, 1.0 ), 0.7142857142857143 ) ), 2.0 ) ) );
  qHx = ( ( abs( ( local + vec2( 1.25, 0.0 ) ) ) - uHalf ) + vec2( uRadius ) );
  qHy = ( ( abs( ( local + vec2( 0.0, 1.25 ) ) ) - uHalf ) + vec2( uRadius ) );
  normal = normalize( vec3( ( - ( ( vec2( ( sqrt( ( 1.0 - pow( ( 1.0 - pow( clamp( ( ( - ( ( length( max( qHx, 0.0 ) ) + min( max( qHx.x, qHx.y ), 0.0 ) ) - uRadius ) ) / uBevel ), 0.0, 1.0 ), 0.7142857142857143 ) ), 2.0 ) ) ) - h ), ( sqrt( ( 1.0 - pow( ( 1.0 - pow( clamp( ( ( - ( ( length( max( qHy, 0.0 ) ) + min( max( qHy.x, qHy.y ), 0.0 ) ) - uRadius ) ) / uBevel ), 0.0, 1.0 ), 0.7142857142857143 ) ), 2.0 ) ) ) - h ) ) / vec2( 1.25 ) ) * vec2( 42.0 ) ) ), 1.0 ) );
  depth = clamp( ( 1.0 - h ), 0.0, 1.0 );
  edge = smoothstep( ( uBevel * 0.35 ), 0.0, ( - dist ) );
  qDx = ( ( abs( ( local + vec2( 1.25, 0.0 ) ) ) - uHalf ) + vec2( uRadius ) );
  qDy = ( ( abs( ( local + vec2( 0.0, 1.25 ) ) ) - uHalf ) + vec2( uRadius ) );
  // On the diagonal of a box's flat middle a step to either side leaves the distance as it was:
  // the slope is ( 0, 0 ), and normalize() of that is not a number, which some GPUs draw as a
  // stray pixel. There the glass is flat, so it faces nowhere. Every other pixel is as it was.
  sdfSlope = vec2( ( ( ( length( max( qDx, 0.0 ) ) + min( max( qDx.x, qDx.y ), 0.0 ) ) - uRadius ) - dist ), ( ( ( length( max( qDy, 0.0 ) ) + min( max( qDy.x, qDy.y ), 0.0 ) ) - uRadius ) - dist ) );
  sdfDir = ( dot( sdfSlope, sdfSlope ) > 0.0 ) ? normalize( sdfSlope ) : vec2( 0.0 );

  // Refraction with chromatic dispersion; the layers are read where nothing was drawn as the
  // surface the control sits on
  refr = ( - ( ( sdfDir * vec2( uRefract ) ) * vec2( pow( edge, 1.6 ) ) ) );
  origin = ( uCenter + uShift );
  magnified = ( local * vec2( ( 1.0 / ( ( uMag * h ) + 1.0 ) ) ) );
  atG = ( ( ( origin + magnified ) + refr ) * vec2( uUnit ) );
  uvG = clamp( vec2( ( atG.x / uSize.x ), ( 1.0 - ( atG.y / uSize.y ) ) ), vec2( 0.0005, 0.0005 ), vec2( 0.9995, 0.9995 ) );
  disp = ( uDisp * 0.35 );
  atR = ( ( ( origin + magnified ) + ( refr * vec2( ( disp + 1.0 ) ) ) ) * vec2( uUnit ) );
  uvR = clamp( vec2( ( atR.x / uSize.x ), ( 1.0 - ( atR.y / uSize.y ) ) ), vec2( 0.0005, 0.0005 ), vec2( 0.9995, 0.9995 ) );
  stR = uvR;
  lod = max( ( mix( uBlurC, uBlurE, pow( edge, 1.3 ) ) + uBlurShift ), 0.0 );
  texelR = textureLod( uBack, stR, lod );
  uvGreen = uvG;
  stG = uvGreen;
  texelG = textureLod( uBack, stG, lod );
  atB = ( ( ( origin + magnified ) + ( refr * vec2( ( 1.0 - disp ) ) ) ) * vec2( uUnit ) );
  uvB = clamp( vec2( ( atB.x / uSize.x ), ( 1.0 - ( atB.y / uSize.y ) ) ), vec2( 0.0005, 0.0005 ), vec2( 0.9995, 0.9995 ) );
  stB = uvB;
  texelB = textureLod( uBack, stB, lod );
  glass = vec3( ( texelR.xyz + ( vec3( ( 1.0 - texelR.w ) ) * uSurface ) ).x, ( texelG.xyz + ( vec3( ( 1.0 - texelG.w ) ) * uSurface ) ).y, ( texelB.xyz + ( vec3( ( 1.0 - texelB.w ) ) * uSurface ) ).z );

  // Top reflection
  nx = ( local.x / uHalf.x );
  glass = ( glass * pow( clamp( ( vec3( 1.0 ) - ( vec3( 1.0, 1.0, 0.72 ) * vec3( ( ( ( ( smoothstep( 0.75, -0.05, ( local.y / uHalf.y ) ) * ( ( nx * -0.12 ) + 1.0 ) ) * uTopRefl ) * 0.6 ) + 0.02 ) ) ) ), vec3( 0.0 ), vec3( 1.0 ) ), vec3( 0.45454545454545453 ) ) );

  // Frosted resting state
  glass = mix( glass, mix( uFrostCenter, uFrostEdge, pow( depth, 1.6 ) ), uFrost );

  // Inner shading
  up = clamp( ( - sdfDir.y ), 0.0, 1.0 );
  left = clamp( ( - sdfDir.x ), 0.0, 1.0 );
  right = clamp( sdfDir.x, 0.0, 1.0 );
  down = clamp( sdfDir.y, 0.0, 1.0 );
  glass = ( glass * vec3( pow( clamp( ( 1.0 - ( ( ( smoothstep( ( uBevel * -0.19 ), ( uBevel * -0.024 ), dist ) * ( ( ( up + ( left * 0.6 ) ) + ( right * 0.3 ) ) + ( down * 0.15 ) ) ) * uInner ) * 2.2 ) ), 0.0, 1.0 ), 0.45454545454545453 ) ) );
  glass = ( glass * vec3( pow( clamp( ( 1.0 - ( ( ( smoothstep( ( uBevel * -0.73 ), ( uBevel * -0.13 ), dist ) * left ) * uInner ) * 2.0 ) ), 0.0, 1.0 ), 0.45454545454545453 ) ) );
  glass = ( glass * vec3( pow( clamp( ( 1.0 - ( ( ( exp( ( - pow( abs( ( ( dist + ( uBevel * 0.45 ) ) / ( uBevel * 0.26 ) ) ), 2.0 ) ) ) * ( ( ( ( right * 0.9 ) + ( up * 0.5 ) ) + ( left * 0.4 ) ) + ( down * 0.3 ) ) ) * uInner ) * 1.5 ) ), 0.0, 1.0 ), 0.45454545454545453 ) ) );

  // A fixed rim keeps the resting surface independent of the cursor.
  rimCol = mix( vec3( 1.0 ), vec3( 0.82, 0.9, 1.08 ), down * 0.6 );
  rimW = max( uDevicePx * 1.1, 1.0 );
  float rimEdge = 1.0 - smoothstep( 0.0, rimW * 1.6, abs( dist + rimW * 1.8 ) );
  float rimSide = right * right * 0.9 + down * down * 0.2 + left * left * 0.55;
  glass += rimCol * ( rimEdge * rimSide * uRim + pow( clamp( 1.0 - normal.z, 0.0, 1.0 ), 6.0 ) * right * 0.02 );

  // Caustic
  glass = ( glass + ( vec3( 1.0, 0.92, 0.86 ) * vec3( ( ( smoothstep( 0.72, 0.98, depth ) * down ) * uCaustic ) ) ) );

  // Light follows the contact point inside the thumb. Keyboard presses are centered.
  float falloff = 1.0 - smoothstep( 0.0, max( uHalf.x, uHalf.y ) * 1.5, length( local - uLightOffset ) );
  glass = mix( glass, vec3( 1.0 ), uPressLight * falloff );

  // The edge of the lens, one pixel soft
  aa = max( fwidth( dist ), 0.0001 );
  mask = (1.0 - smoothstep(-aa, aa, dist)) * uLensOn;

  // Foreground layer on top (optionally hidden inside the clear lens)
  stFg = vec2( vUv.x, vUv.y );
  stFront = stFg;
  fgTexel = texture( uFront, stFront );
  fg = ( fgTexel * vec4( ( 1.0 - ( ( mask * ( 1.0 - uFrost ) ) * uFgHide ) ) ) );

  // Glass drop shadow (tight + ambient), kept close to the glass and faded at the canvas border
  qNear = ( ( abs( ( local - vec2( 0.0, uShOff ) ) ) - uHalf ) + vec2( uRadius ) );
  qFar = ( ( abs( ( local - vec2( 0.0, ( uShOff * 1.6 ) ) ) ) - uHalf ) + vec2( uRadius ) );
  keep = pow( clamp( ( 1.0 - ( ( clamp( ( ( ( ( ( 1.0 - smoothstep( -6.0, uShSoft, ( ( length( max( qNear, 0.0 ) ) + min( max( qNear.x, qNear.y ), 0.0 ) ) - uRadius ) ) ) * uShOp ) + ( ( 1.0 - smoothstep( -10.0, ( uShSoft * 1.5 ), ( ( length( max( qFar, 0.0 ) ) + min( max( qFar.x, qFar.y ), 0.0 ) ) - uRadius ) ) ) * uShOp ) ) * ( ( smoothstep( -0.1, 0.9, ( local.y / uHalf.y ) ) * 0.92 ) + 0.08 ) ) * smoothstep( -4.0, 14.0, dist ) ), 0.0, 0.85 ) * smoothstep( 0.0, 14.0, min( min( px.x, px.y ), min( ( uSize.x - px.x ), ( uSize.y - px.y ) ) ) ) ) * uLensOn ) ), 0.0, 1.0 ), 0.45454545454545453 );

  // Outside the lens the backdrop under its shadow, inside it the glass, and the foreground over both
  col = ( fg + ( mix( vec4( ( base.xyz * vec3( keep ) ), ( base.w + ( ( 1.0 - base.w ) * ( 1.0 - keep ) ) ) ), vec4( clamp( glass, vec3( 0.0 ), vec3( 1.0 ) ), 1.0 ), mask ) * vec4( ( 1.0 - fg.w ) ) ) );
  outColor = max( vec4( col.xyz, col.w ), 0.0 );
}
`

/** The members of the shader's Lens block, as createUniforms() names them. */
const UNIFORMS = [
  'uSize',
  'uUnit',
  'uCenter',
  'uStretch',
  'uHalf',
  'uRadius',
  'uBevel',
  'uRefract',
  'uShift',
  'uMag',
  'uDisp',
  'uBlurC',
  'uBlurE',
  'uBlurShift',
  'uSurface',
  'uTopRefl',
  'uFrostCenter',
  'uFrostEdge',
  'uFrost',
  'uInner',
  'uDevicePx',
  'uRim',
  'uCaustic',
  'uPressLight',
  'uLightOffset',
  'uLensOn',
  'uFgHide',
  'uShSoft',
  'uShOff',
  'uShOp',
] as const

function makeLayer() {
  const canvas = document.createElement('canvas')
  canvas.width = 2
  canvas.height = 2
  return canvas
}

function themeOf(el: HTMLElement): GlassThemeName {
  return el.closest('[data-f1-theme]')?.getAttribute('data-f1-theme') === 'light' ? 'light' : 'dark'
}

function setVec3(u: Vec3, hex: string) {
  const [r, g, b] = hexToRgb(hex)
  u[0] = r
  u[1] = g
  u[2] = b
}

async function createRuntime() {
  const glCanvas = document.createElement('canvas')
  const context = glCanvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
  })
  if (!context) throw new Error('WebGL2 is not available')
  const gl = context
  let glW = 0
  let glH = 0
  /** Where each member of the Lens block starts, in floats, and the block as it is sent. */
  let at: Record<(typeof UNIFORMS)[number], number>
  let block = new Float32Array(0)
  /** False between a lost context and its return: nothing is drawn. */
  let alive = false

  /** The program, the quad and the state every draw shares. Again after a lost context comes back. */
  function setUp() {
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      return sh
    }
    const vs = compile(gl.VERTEX_SHADER, VERTEX)
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT)
    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.bindAttribLocation(program, 0, 'aPos')
    gl.bindAttribLocation(program, 1, 'aUv')
    gl.linkProgram(program)
    // Check individual shader compile errors only if the program fails to link.
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      if (gl.isContextLost()) return false
      for (const sh of [vs, fs])
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
          console.warn('[liquid-glass] control shader failed to compile', gl.getShaderInfoLog(sh))
      throw new Error('The glass shader did not link')
    }
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8)
    const lens = gl.getUniformBlockIndex(program, 'Lens')
    gl.uniformBlockBinding(program, lens, 0)
    const offsets: number[] = gl.getActiveUniforms(
      program,
      gl.getUniformIndices(program, [...UNIFORMS])!,
      gl.UNIFORM_OFFSET,
    )
    at = Object.fromEntries(UNIFORMS.map((name, i) => [name, offsets[i] / 4])) as typeof at
    block = new Float32Array(
      gl.getActiveUniformBlockParameter(program, lens, gl.UNIFORM_BLOCK_DATA_SIZE) / 4,
    )
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, gl.createBuffer())
    gl.bufferData(gl.UNIFORM_BUFFER, block.byteLength, gl.DYNAMIC_DRAW)
    gl.uniform1i(gl.getUniformLocation(program, 'uBack'), 0)
    gl.uniform1i(gl.getUniformLocation(program, 'uFront'), 1)
    // The glass is opaque where it draws and the canvas is see-through elsewhere: nothing blends.
    gl.disable(gl.BLEND)
    gl.disable(gl.DEPTH_TEST)
    // The layers are 2D canvases: top row at v = 1, colour already multiplied by alpha, untouched.
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE)
    return true
  }
  alive = setUp()

  /** Uploads a layer into its texture (made on first use), the backdrop with its mipmaps for the blur. */
  function upload(tex: WebGLTexture | null, unit: number, layer: HTMLCanvasElement, mipmapped: boolean) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    if (!tex) {
      tex = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        mipmapped ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
      )
    } else gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, layer)
    if (mipmapped) gl.generateMipmap(gl.TEXTURE_2D)
    return tex
  }

  const views = new Set<View>()
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

  // Each control invalidates its own view. Stop the loop as soon as all springs settle.
  let raf = 0
  const wake = () => {
    if (!raf && views.size && alive) raf = requestAnimationFrame(tick)
  }

  // A lost context takes the program and every texture with it. When it comes back they are
  // made again and every view is drawn again; until then the canvases keep their last picture.
  glCanvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault()
    alive = false
    for (const view of views) delete view.canvas.dataset.drawn
  })
  glCanvas.addEventListener('webglcontextrestored', () => {
    for (const v of views) {
      v.bgTex = v.fgTex = null
      v.dirty = true
    }
    glW = glCanvas.width
    glH = glCanvas.height
    alive = setUp()
    wake()
  })

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      for (const v of views) {
        if (v.canvas === entry.target) {
          v.visible = entry.isIntersecting
          if (v.visible) v.dirty = true
        }
      }
    }
    wake()
  })
  // Theme switches anywhere re-render every view.
  const themeChanged = () => {
    views.forEach((v) => (v.dirty = true))
    wake()
  }
  reducedMotion.addEventListener('change', themeChanged)
  new MutationObserver(themeChanged).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-f1-theme', 'data-f1-glass'],
    subtree: true,
  })
  // class="dark" is only watched on <html> (a subtree class watch would fire on every re-render).
  new MutationObserver(themeChanged).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  function resizeLayers(v: View, spec: GlassViewSpec) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const devW = Math.max(2, Math.round(spec.width * dpr))
    const devH = Math.max(2, Math.round(spec.height * dpr))
    if (devW === v.devW && devH === v.devH && dpr === v.dpr) return
    v.devW = devW
    v.devH = devH
    v.dpr = dpr
    v.canvas.width = devW
    v.canvas.height = devH
    for (const c of [v.bgCanvas, v.fgCanvas]) {
      c.width = devW
      c.height = devH
    }
  }

  function present(v: View) {
    if (!alive || !v.bgTex || !v.fgTex) return
    // The shared GL canvas only grows, and each view is drawn into its top-left corner. Sizing
    // it to every view in turn gave it a new drawing buffer for each control on each frame: the
    // costliest call of a page with several controls.
    if (glW < v.devW || glH < v.devH) {
      glW = glCanvas.width = Math.max(glW, v.devW)
      glH = glCanvas.height = Math.max(glH, v.devH)
    }
    gl.viewport(0, glH - v.devH, v.devW, v.devH)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, v.bgTex)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, v.fgTex)
    const u = v.u
    block.set(u.size, at.uSize)
    block[at.uUnit] = u.unit
    block[at.uDevicePx] = u.devicePx
    block[at.uBlurShift] = u.blurShift
    block.set(u.center, at.uCenter)
    block.set(u.half, at.uHalf)
    block[at.uRadius] = u.radius
    block[at.uBevel] = u.bevel
    block[at.uRefract] = u.refract
    block[at.uMag] = u.mag
    block[at.uDisp] = u.disp
    block[at.uBlurC] = u.blurC
    block[at.uBlurE] = u.blurE
    block[at.uFrost] = u.frost
    block[at.uRim] = u.rim
    block[at.uCaustic] = u.caustic
    block[at.uInner] = u.inner
    block[at.uTopRefl] = u.topRefl
    block[at.uShOp] = u.shOp
    block[at.uShSoft] = u.shSoft
    block[at.uShOff] = u.shOff
    block.set(u.stretch, at.uStretch)
    block.set(u.shift, at.uShift)
    block.set(u.frostCenter, at.uFrostCenter)
    block.set(u.frostEdge, at.uFrostEdge)
    block.set(u.surface, at.uSurface)
    block[at.uLensOn] = u.lensOn
    block[at.uPressLight] = u.pressLight
    block.set(u.lightOffset, at.uLightOffset)
    block[at.uFgHide] = u.fgHide
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, block)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    v.ctx.clearRect(0, 0, v.devW, v.devH)
    v.ctx.drawImage(glCanvas, 0, 0, v.devW, v.devH, 0, 0, v.devW, v.devH)
    if (!v.canvas.dataset.drawn) v.canvas.dataset.drawn = 'true'
  }

  function render(v: View, refresh: boolean) {
    const t0 = performance.now()
    const spec = v.spec()
    resizeLayers(v, spec)
    const theme = themeOf(v.canvas)
    const tokens = glassTokens[theme]

    const bg = v.bgCanvas.getContext('2d')!
    const fg = v.fgCanvas.getContext('2d')!
    for (const ctx of [bg, fg]) {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, v.devW, v.devH)
      ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0)
    }
    const lens = spec.draw(bg, fg, tokens, theme)
    if (!alive) return
    if (alive) {
      v.bgTex = upload(v.bgTex, 0, v.bgCanvas, true)
      v.fgTex = upload(v.fgTex, 1, v.fgCanvas, false)
    }

    const u = v.u
    u.size[0] = v.devW
    u.size[1] = v.devH
    u.unit = spec.unit * v.dpr
    u.devicePx = 1 / (spec.unit * v.dpr)
    u.blurShift = Math.log2(Math.max((spec.unit * v.dpr) / SHADER_DPR_REF, 1e-3))
    u.center[0] = lens.x
    u.center[1] = lens.y
    u.half[0] = Math.max(lens.hx, 0.5)
    u.half[1] = Math.max(lens.hy, 0.5)
    u.radius = Math.max(0, Math.min(lens.radius, Math.min(lens.hx, lens.hy) - 0.5))
    u.bevel = Math.max(lens.bevel, 1)
    u.refract = lens.refract
    u.mag = lens.mag
    u.disp = lens.disp
    u.blurC = lens.blurCenter
    u.blurE = lens.blurEdge
    u.frost = lens.frost
    u.rim = lens.rim
    u.caustic = lens.caustic
    u.inner = lens.inner
    u.topRefl = lens.topRefl
    u.shOp = lens.shadowOpacity
    u.shSoft = lens.shadowSoftness
    u.shOff = lens.shadowOffset
    u.stretch[0] = lens.stretchX
    u.stretch[1] = lens.stretchY
    u.shift[0] = lens.shiftX
    u.shift[1] = 0
    setVec3(u.frostCenter, lens.frostCenter ?? tokens.frostCenter)
    setVec3(u.frostEdge, lens.frostEdge ?? tokens.frostEdge)
    // What the glass sits on (a card, the page) comes from CSS so nested glass matches it.
    if (refresh || !v.surface)
      v.surface = getComputedStyle(v.canvas).getPropertyValue('--f1-solid').trim() || tokens.surface
    setVec3(u.surface, v.surface.startsWith('#') ? v.surface : tokens.surface)
    u.lensOn = lens.visible === false ? 0 : 1
    u.fgHide = spec.fgUnderLens ?? 0
    u.pressLight = lens.pressLight ?? 0
    u.lightOffset[0] = lens.lightX ?? 0
    u.lightOffset[1] = lens.lightY ?? 0
    present(v)
    v.renders++
    v.renderMs += performance.now() - t0
  }

  let last = 0
  function tick(now: number) {
    raf = 0
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
    last = now
    let running = false
    for (const v of views) {
      if (!v.visible) continue
      const spec = v.spec()
      const moving = spec.step?.(dt, reducedMotion.matches) ?? false
      if (moving) running = true
      if (moving || v.dirty || spec.alwaysRender) {
        const refresh = v.dirty
        v.dirty = false
        render(v, refresh)
        // A naive view asks for another frame always.
        if (spec.alwaysRender) running = true
      }
    }
    if (running && views.size && alive) raf = requestAnimationFrame(tick)
    else last = 0
  }
  wake()

  return {
    async createView(canvas: HTMLCanvasElement, spec: () => GlassViewSpec): Promise<GlassViewHandle> {
      const view: View = {
        canvas,
        ctx: canvas.getContext('2d', { willReadFrequently: false })!,
        spec,
        bgCanvas: makeLayer(),
        fgCanvas: makeLayer(),
        bgTex: null,
        fgTex: null,
        u: createUniforms(),
        devW: 0,
        devH: 0,
        dpr: 0,
        dirty: true,
        visible: true,
        surface: '',
        renders: 0,
        renderMs: 0,
      }
      views.add(view)
      io.observe(canvas)
      resizeLayers(view, spec())
      wake()
      return {
        invalidate: () => {
          view.dirty = true
          wake()
        },
        stats: () => ({ renders: view.renders, ms: view.renderMs }),
        dispose: () => {
          views.delete(view)
          delete canvas.dataset.drawn
          io.unobserve(canvas)
          gl.deleteTexture(view.bgTex)
          gl.deleteTexture(view.fgTex)
        },
      }
    },
  }
}

let runtime: ReturnType<typeof createRuntime> | null = null

/** Lazily creates the shared renderer (client only). */
export function getGlassRuntime() {
  runtime ??= createRuntime()
  return runtime
}
