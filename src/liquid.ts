'use client'
import { useCallback, useRef, type ForwardedRef, type RefCallback } from 'react'
import { useComposedRefs } from '@radix-ui/react-compose-refs'
import { useF1 } from './core.js'
import {
  springPair,
  startPress,
  stepHover,
  stepPress,
  stepPull,
  swell,
  saturate,
} from './optics/physics.js'
import { refract } from './optics/refraction.js'

type Visual = 'surface' | 'control' | 'action' | 'tint' | 'off'

// When controls are nested, only the innermost glass surface should light up.
const handled = new WeakSet<PointerEvent>()
const lightProperties = ['--f1-hit-x', '--f1-hit-y', '--f1-pressure', '--f1-light', '--f1-light-radius']

function attach(host: HTMLElement, kind: Visual) {
  const win = host.ownerDocument.defaultView
  if (!win?.matchMedia || !win.requestAnimationFrame || host.closest('[inert]') || kind === 'off') return
  // Buttons in a toolbar share its glass. A panel never owns its controls' gestures.
  if (host.matches('.f1-group > .f1-button')) return
  const events = new win.AbortController()
  const options = { signal: events.signal, passive: true }
  const opaque = win.matchMedia('(prefers-reduced-transparency: reduce), (forced-colors: active)')
  let removeMap: (() => void) | undefined
  function configureGlass() {
    removeMap?.()
    removeMap = opaque.matches ? undefined : refract(host)
  }
  if (kind !== 'tint') {
    configureGlass()
    opaque.addEventListener('change', configureGlass, options)
  }
  function disconnect() {
    events.abort()
    removeMap?.()
  }
  // Reading, selecting text and scrolling should leave the glass in place.
  if (kind === 'surface') return disconnect

  const action = kind === 'action' || kind === 'tint'
  const movable = action && !host.matches('.f1-tab, .f1-page, .f1-scene-index > .f1-button')
  const tracking = { ...options, capture: true }
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)')
  const pressure = { x: 0, v: 0 }
  const hover = springPair()
  const pull = springPair()
  let pointer: { id: number; startX: number; startY: number } | undefined
  let key: string | undefined
  let over = false,
    frame = 0,
    last = 0
  let width = 0,
    height = 0,
    dx = 0,
    dy = 0
  let pending: PointerEvent | undefined
  let response = 1
  function configureMotion() {
    if (opaque.matches || reduced.matches) clear()
  }
  function disabled() {
    return (
      reduced.matches ||
      opaque.matches ||
      host.matches(':disabled, [aria-disabled=true], [data-disabled]') ||
      !!host.querySelector(':scope > input:disabled')
    )
  }
  function measure() {
    width = host.offsetWidth
    height = host.offsetHeight
    // Wide fields and full-width buttons need local feedback, with less travel.
    const length = Math.max(width, height)
    response = length ? Math.min(1, Math.min(200, 4 * Math.min(width, height)) / length) : 1
  }
  function detachPointer() {
    pointer = undefined
    pending = undefined
    dx = dy = 0
    win!.removeEventListener('pointermove', move, true)
    win!.removeEventListener('pointerup', release, true)
    win!.removeEventListener('pointercancel', release, true)
    win!.removeEventListener('blur', cancel)
  }
  function clear() {
    detachPointer()
    over = false
    key = undefined
    for (const s of [pressure, hover.horizontal, hover.vertical, pull.horizontal, pull.vertical])
      s.x = s.v = 0
    if (frame) win!.cancelAnimationFrame(frame)
    frame = last = 0
    for (const name of [...lightProperties, '--f1-swell', '--f1-pull']) host.style.removeProperty(name)
  }
  function wake() {
    if (!frame) frame = win!.requestAnimationFrame(paint)
  }
  function press() {
    const radius = Math.max(
      36,
      Math.min(112, Math.min(width, height) * 2, Math.max(width, height) * 0.7),
    )
    host.style.setProperty('--f1-light-radius', radius + 'px')
    startPress(pressure)
    wake()
  }
  function hit(clientX: number, clientY: number) {
    // Convert viewport coordinates back to the unscaled plate. The pointer
    // can leave the control while pressed, but its light stops at the edge.
    const r = host.getBoundingClientRect()
    const x = width && r.width ? width * saturate((clientX - r.left) / r.width) : clientX - r.left
    const y = height && r.height ? height * saturate((clientY - r.top) / r.height) : clientY - r.top
    host.style.setProperty('--f1-hit-x', Math.round(x) + 'px')
    host.style.setProperty('--f1-hit-y', Math.round(y) + 'px')
  }
  function paint(time: number) {
    frame = 0
    const dt = last ? Math.min(0.035, (time - last) / 1000) : 1 / 60
    last = time
    if (pending) {
      hit(pending.clientX, pending.clientY)
      pending = undefined
    }
    const held = !!pointer || !!key
    const pressing = stepPress(pressure, held, dt)
    const growing = stepHover(hover, over, dt)
    const movingX = movable && stepPull(pull.horizontal, dx, !!pointer, dt)
    const movingY = movable && stepPull(pull.vertical, dy, !!pointer, dt)
    const moving = pressing || growing || movingX || movingY
    if (!moving && !held && !over) return clear()
    if (pressing || held) {
      host.style.setProperty('--f1-pressure', pressure.x.toFixed(4))
      host.style.setProperty('--f1-light', (saturate(pressure.x) * response).toFixed(4))
    } else {
      for (const name of lightProperties) host.style.removeProperty(name)
    }
    // Movable controls grow up to 4% on hover and 8% on press, with a cap for large surfaces.
    const size = Math.max(width, height, 1)
    const gain = response * (movable ? Math.min(0.04, 6 / size) : Math.min(0.02, 2.5 / size))
    const pullX = pull.horizontal.x * response
    const pullY = pull.vertical.x * response
    const stretchX = 1 + Math.min(0.09, (Math.abs(pullX) * 0.6) / Math.max(1, width))
    const stretchY = 1 + Math.min(0.09, (Math.abs(pullY) * 0.6) / Math.max(1, height))
    const x = (swell(hover.horizontal.x, pressure.x, gain) * stretchX) / Math.sqrt(stretchY)
    const y = (swell(hover.vertical.x, pressure.x, gain) * stretchY) / Math.sqrt(stretchX)
    host.style.setProperty('--f1-swell', x.toFixed(4) + ' ' + y.toFixed(4))
    if (movingX || movingY || pullX || pullY) {
      host.style.setProperty('--f1-pull', pullX.toFixed(2) + 'px ' + pullY.toFixed(2) + 'px')
    } else host.style.removeProperty('--f1-pull')
    if (moving) wake()
    else last = 0
  }
  function move(e: PointerEvent) {
    if (!pointer || pointer.id !== e.pointerId) return
    pending = e
    dx = e.clientX - pointer.startX
    dy = e.clientY - pointer.startY
    wake()
  }
  function release(e: PointerEvent) {
    if (!pointer || e.pointerId !== pointer.id) return
    if (e.type === 'pointercancel') over = false
    if (pending) hit(pending.clientX, pending.clientY)
    detachPointer()
    wake()
  }
  function cancel() {
    over = false
    key = undefined
    detachPointer()
    wake()
  }
  host.addEventListener(
    'pointerenter',
    (e) => {
      if (e.target !== host || e.pointerType !== 'mouse' || disabled()) return
      measure()
      over = true
      wake()
    },
    options,
  )
  host.addEventListener(
    'pointerleave',
    (e) => {
      if (e.target !== host || !over) return
      over = false
      wake()
    },
    options,
  )
  host.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 || e.isPrimary === false || handled.has(e) || pointer) return
      handled.add(e)
      if (
        disabled() ||
        (e.target instanceof Element &&
          e.target.closest(':disabled, [aria-disabled=true], [data-disabled], .f1-switch, .f1-slider'))
      )
        return
      measure()
      pointer = { id: e.pointerId, startX: e.clientX, startY: e.clientY }
      hit(e.clientX, e.clientY)
      press()
      win.addEventListener('pointermove', move, tracking)
      win.addEventListener('pointerup', release, tracking)
      win.addEventListener('pointercancel', release, tracking)
      win.addEventListener('blur', cancel, options)
    },
    options,
  )
  if (action || host.matches('.f1-segment, .f1-select')) {
    host.addEventListener(
      'keydown',
      (e) => {
        if (e.repeat || disabled() || (e.key !== ' ' && e.key !== 'Enter')) return
        key = e.key
        measure()
        if (e.target === host) {
          host.style.setProperty('--f1-hit-x', '50%')
          host.style.setProperty('--f1-hit-y', '50%')
        } else {
          const target = (e.target as HTMLElement).getBoundingClientRect()
          hit(target.x + target.width / 2, target.y + target.height / 2)
        }
        press()
      },
      options,
    )
    const releaseKey = (e: KeyboardEvent | FocusEvent) => {
      if (!key || ('key' in e && e.key !== key)) return
      key = undefined
      wake()
    }
    host.addEventListener('keyup', releaseKey, options)
    host.addEventListener('focusout', releaseKey, options)
  }
  reduced.addEventListener('change', configureMotion, options)
  opaque.addEventListener('change', configureMotion, options)
  return () => {
    disconnect()
    clear()
  }
}

/** Refract a stationary surface by default. Use "action" for a pressable glass control. */
export function useLiquidGlass<T extends HTMLElement = HTMLDivElement>(
  ref?: ForwardedRef<T>,
  kind: Visual = 'surface',
): RefCallback<T> {
  const { glass, unstyled } = useF1()
  const cleanup = useRef<(() => void) | undefined>(undefined)
  const optics = useCallback(
    (node: T | null) => {
      cleanup.current?.()
      cleanup.current = node && !unstyled && glass === 'liquid' ? attach(node, kind) : undefined
    },
    [kind, glass, unstyled],
  )
  return useComposedRefs(ref, optics)
}
