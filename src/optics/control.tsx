'use client'
import { useEffect, useRef } from 'react'
import { useF1 } from '../core.js'
import type { GlassViewHandle } from './runtime.js'

type Control = 'switch' | 'range'
type Lens = { invalidate: () => void; dispose: () => void }

/** Keep inputs in the document, even if the GPU is unavailable or the context is lost. */
export function ControlLens({ kind }: { kind: Control }) {
  const { glass, unstyled } = useF1()
  const canvas = useRef<HTMLCanvasElement>(null)
  const current = useRef<Lens | null>(null)
  useEffect(() => {
    const node = canvas.current
    if (
      !node ||
      node.closest('[inert]') ||
      glass !== 'liquid' ||
      typeof WebGL2RenderingContext === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      typeof ResizeObserver === 'undefined' ||
      !window.matchMedia
    )
      return
    const media = window.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)')
    let ended = false,
      loading = false,
      visible = false
    function refresh() {
      if (ended) return
      if (media.matches) {
        current.current?.dispose()
        current.current = null
        return
      }
      if (!visible || loading || current.current) return
      loading = true
      mount(node!, kind)
        .then((lens) => {
          loading = false
          if (ended || media.matches) lens.dispose()
          else current.current = lens
        })
        .catch(() => {
          loading = false
        }) // The CSS fallback remains visible until a successful frame.
    }
    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting)
        refresh()
      },
      { rootMargin: '90px' },
    )
    observer.observe(node.parentElement!)
    media.addEventListener('change', refresh)
    return () => {
      ended = true
      observer.disconnect()
      media.removeEventListener('change', refresh)
      current.current?.dispose()
      current.current = null
    }
  }, [kind, glass, unstyled])
  useEffect(() => {
    current.current?.invalidate()
  })
  return unstyled ? null : <canvas className="f1-optic" aria-hidden ref={canvas} width={1} height={1} />
}

async function mount(canvas: HTMLCanvasElement, kind: Control): Promise<Lens> {
  const [
    { getGlassRuntime },
    {
      stepSpring,
      stepPress,
      stepHover,
      springPair,
      startPress,
      pressedLens,
      sliderOptics,
      saturate: clamp01,
    },
  ] = await Promise.all([import('./runtime.js'), import('./physics.js')])
  const runtime = await getGlassRuntime()
  const track = canvas.parentElement
  const input = track?.closest('label')?.querySelector('input')
  if (!track || !input || !canvas.isConnected) return { dispose() {}, invalidate() {} }
  const isSwitch = kind === 'switch'
  const selected = () =>
    isSwitch
      ? Number(input.checked)
      : clamp01(
          (Number(input.value) - Number(input.min || 0)) /
            Math.max(0.00001, Number(input.max || 100) - Number(input.min || 0)),
        )
  const motion = { x: selected(), v: 0 },
    pressure = { x: 0, v: 0 }
  const hover = springPair()
  let pointerId: number | undefined,
    contact: { x: number; y: number } | undefined,
    over = false,
    keyDown = false,
    drag: number | undefined,
    width = 0,
    height = 0,
    pad = 0,
    unit = 1
  let handle: GlassViewHandle | undefined
  const measure = () => {
    width = track.clientWidth
    height = track.clientHeight
    unit = (isSwitch ? height / 60 : Math.min(0.34, height / 90)) || 1
    pad = Math.round(isSwitch ? height * 0.7 : 20)
    canvas.style.setProperty('--pad', pad + 'px')
    handle?.invalidate()
  }
  measure()
  let wasMoving = false
  const spec = {
    get width() {
      return width + pad * 2
    },
    get height() {
      return height + pad * 2
    },
    get unit() {
      return unit
    },
    step(dt: number, reduced: boolean) {
      const target = drag ?? selected()
      if (reduced) {
        motion.x = target
        motion.v = pressure.x = pressure.v = 0
        hover.horizontal.x = hover.horizontal.v = hover.vertical.x = hover.vertical.v = 0
        wasMoving = false
        return false
      }
      const moving = stepSpring(
        motion,
        target,
        drag != null ? 54 : isSwitch ? 18 : 46,
        drag != null ? 1 : isSwitch ? 0.7 : 0.9,
        dt,
      )
      // A short click should keep the switch lens clear while it crosses the track.
      const crossing = isSwitch && drag == null && Math.abs(target - motion.x) > 0.08
      const pressing = stepPress(pressure, pointerId !== undefined || keyDown || crossing, dt)
      const growing = !isSwitch && stepHover(hover, over && !input.disabled, dt)
      const next = moving || pressing || growing
      const redraw = next || wasMoving
      wasMoving = next
      return redraw
    },
    draw(ctx: CanvasRenderingContext2D) {
      const css = getComputedStyle(canvas)
      const colors = {
        accent: css.getPropertyValue('--f1-accent').trim(),
        rail: css.getPropertyValue('--f1-track-color').trim(),
      }
      const pos = clamp01(motion.x)
      const trackHeight = isSwitch ? height : 6
      const center = pad + height / 2
      ctx.fillStyle = colors.rail || '#464852'
      ctx.fillRect(pad, center - trackHeight / 2, width, trackHeight)
      ctx.fillStyle = colors.accent || '#ed2423'
      ctx.globalAlpha = isSwitch ? pos : 1
      ctx.fillRect(pad, center - trackHeight / 2, isSwitch ? width : pos * width, trackHeight)
      ctx.globalAlpha = 1
      // Match the equal halves of the CSS strip. Only the held lens swells.
      const rest = isSwitch ? { w: width / unit / 2, h: 60 } : { w: 56, h: 68 }
      const held = isSwitch ? { w: rest.w * 1.48, h: 82 } : { w: 122, h: 100 }
      const pc = clamp01(pressure.x)
      const k = held.h / 120
      const lens = pressedLens(pressure.x, rest, held, isSwitch ? 1 : 0.96, {
        ...sliderOptics,
        bevelWidth: 32 * k,
        refraction: isSwitch ? 22 : 30,
        shadowSoftness: 27 * k,
        shadowOffset: 11 * k,
        rimIntensity: 0.48,
        topReflection: 0.2,
        shadowOpacity: 0.13,
      })
      const travel = Math.max(0, width / unit - rest.w)
      const x = (pad + width * 0.5) / unit + (motion.x - 0.5) * travel
      const velocity = Math.min(0.1, Math.abs(motion.v) * 0.007)
      return {
        ...lens,
        radius: (isSwitch ? 0 : 1.8) + pc * 4,
        x,
        y: center / unit,
        stretchX: 1 + velocity + hover.horizontal.x * 0.09 * (1 - pc),
        stretchY: 1 - velocity * 0.39 + hover.vertical.x * 0.1 * (1 - pc),
        shiftX: 0,
        frostCenter: isSwitch ? '#f6f7fa' : '#ffffff',
        frostEdge: isSwitch ? '#f6f7fa' : '#eff2f8',
        pressLight: pc * 0.23,
        lightX: contact ? Math.max(-lens.hx, Math.min(lens.hx, (pad + contact.x) / unit - x)) : 0,
        lightY: contact ? (contact.y - height / 2) / unit : 0,
      }
    },
  }
  handle = await runtime.createView(canvas, () => spec)
  const observer = new ResizeObserver(measure)
  observer.observe(track)
  const events = new AbortController()
  const listen = { signal: events.signal }
  const wake = () => handle?.invalidate()
  let gesture: {
    id: number
    x: number
    initial: number
    lastX: number
    lastAt: number
    speed: number
  } | null = null
  let cancelClick = false
  function locate(e: PointerEvent) {
    const r = track!.getBoundingClientRect()
    contact = {
      x: width * clamp01((e.clientX - r.left) / Math.max(1, r.width)),
      y: height * clamp01((e.clientY - r.top) / Math.max(1, r.height)),
    }
  }
  if (!isSwitch) {
    const hoverRange = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      over = e.type === 'pointerenter' && !input.matches(':disabled')
      wake()
    }
    input.addEventListener('pointerenter', hoverRange, listen)
    input.addEventListener('pointerleave', hoverRange, listen)
  }
  input.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || !e.isPrimary || input.matches(':disabled')) return
      pointerId = e.pointerId
      locate(e)
      startPress(pressure)
      cancelClick = false
      wake()
      if (isSwitch) {
        gesture = {
          id: e.pointerId,
          x: e.clientX,
          initial: selected(),
          lastX: e.clientX,
          lastAt: e.timeStamp,
          speed: 0,
        }
        input.setPointerCapture?.(e.pointerId)
      }
    },
    listen,
  )
  input.addEventListener(
    'pointermove',
    (e) => {
      if (pointerId !== e.pointerId) return
      locate(e)
      wake()
      if (!gesture) return
      const dx = e.clientX - gesture.x
      if (drag == null && Math.abs(dx) < 3) return
      drag = clamp01(gesture.initial + dx / Math.max(width / 2, 1))
      const dt = e.timeStamp - gesture.lastAt
      if (dt > 0) gesture.speed = (e.clientX - gesture.lastX) / dt
      gesture.lastX = e.clientX
      gesture.lastAt = e.timeStamp
    },
    listen,
  )
  function release(e: PointerEvent) {
    if (pointerId !== e.pointerId) return
    if (e.type === 'pointerup' && gesture && drag != null) {
      const next =
        e.timeStamp - gesture.lastAt < 85 && Math.abs(gesture.speed) > 0.13
          ? gesture.speed > 0
          : drag >= 0.5
      cancelClick = next === !!gesture.initial
    }
    gesture = null
    drag = undefined
    pointerId = undefined
    wake()
  }
  window.addEventListener('pointerup', release, { ...listen, capture: true })
  window.addEventListener('pointercancel', release, { ...listen, capture: true })
  input.addEventListener(
    'click',
    (e) => {
      if (cancelClick && e.detail > 0) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      cancelClick = false
      wake()
    },
    { capture: true, ...listen },
  )
  input.addEventListener('input', wake, listen)
  input.form?.addEventListener('reset', wake, listen)
  input.addEventListener(
    'keydown',
    (e) => {
      if ([' ', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        contact = undefined
        if (!keyDown) startPress(pressure)
        keyDown = true
        wake()
      }
    },
    listen,
  )
  const clear = () => {
    pointerId = undefined
    keyDown = false
    drag = undefined
    gesture = null
    wake()
  }
  input.addEventListener(
    'keyup',
    () => {
      if (!keyDown) return
      keyDown = false
      wake()
    },
    listen,
  )
  input.addEventListener('blur', clear, listen)
  window.addEventListener('blur', clear, listen)
  return {
    invalidate: wake,
    dispose() {
      events.abort()
      observer.disconnect()
      handle?.dispose()
    },
  }
}
