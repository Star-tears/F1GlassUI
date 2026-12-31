'use client'
import {
  useLiquidGlass,
  useSlot,
  useF1,
  useValue,
  type Size,
  type ControlShape,
  moveRadio,
} from '../runtime.js'
import { useRef, type CSSProperties, type PointerEvent } from 'react'
import { type RadioOptionsProps } from './radio-group.js'
import { RadioGroupPrimitive as Radio } from '../headless.js'

export interface SegmentedControlProps extends Omit<RadioOptionsProps, 'orientation'> {
  size?: Size
  shape?: ControlShape
  variant?: 'contrast' | 'accent'
}
export function SegmentedControl({
  label,
  options,
  className,
  variant = 'contrast',
  size = 'md',
  shape,
  value,
  defaultValue,
  onValueChange,
  ...props
}: SegmentedControlProps) {
  const slot = useSlot()
  const { unstyled } = useF1()

  const [current, set] = useValue(
    value,
    defaultValue ?? options.find((o) => !o.disabled)?.value ?? '',
    onValueChange,
  )
  const selected = options.findIndex((o) => o.value === current)
  const activeLens = useLiquidGlass<HTMLSpanElement>()
  const gesture = useRef<{
    id: number
    origin: number
    center: number
    pitch: number
    target: number
  } | null>(null)
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0 || gesture.current || options.length < 2) return
    const root = e.currentTarget
    const item = (e.target as Element).closest<HTMLButtonElement>('button[role="radio"]')
    if (!item || item.disabled) return
    const nodes = root.querySelectorAll<HTMLButtonElement>('button[role="radio"]')
    if (nodes.length < 2) return
    const first = nodes[0].getBoundingClientRect()
    const pitch = nodes[1].getBoundingClientRect().left - first.left
    if (!pitch) return
    gesture.current = {
      id: e.pointerId,
      origin: e.clientX,
      center: first.left + first.width / 2,
      pitch,
      target: selected,
    }
    item.setPointerCapture?.(e.pointerId)
  }
  // Move the refractive plate independently of the checked radio. The form
  // changes once on release. Native clicks and the arrow keys remain intact.
  function move(e: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current
    if (!drag || e.pointerId !== drag.id || e.buttons !== 1) return
    const root = e.currentTarget
    if (!root.dataset.dragging && Math.abs(drag.origin - e.clientX) < 6) return
    if (!root.hasPointerCapture?.(e.pointerId)) root.setPointerCapture?.(e.pointerId)
    const pos = Math.max(0, Math.min(options.length - 1, (e.clientX - drag.center) / drag.pitch))
    drag.target = Math.round(pos)
    root.dataset.dragging = 'true'
    if (!unstyled) root.style.setProperty('--f1-drag-index', pos.toFixed(4))
    const children = root.querySelectorAll<HTMLButtonElement>('button[role="radio"]')
    children.forEach((el, i) => el.toggleAttribute('data-lens', i === drag.target))
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    const drag = gesture.current
    if (!drag || drag.id !== e.pointerId) return
    gesture.current = null
    const root = e.currentTarget
    if (!root.dataset.dragging) return
    delete root.dataset.dragging
    root.style.removeProperty('--f1-drag-index')
    const children = root.querySelectorAll<HTMLButtonElement>('button[role="radio"]')
    children.forEach((el) => el.removeAttribute('data-lens'))
    if (e.type !== 'pointerup') return
    const item = children[drag.target]
    if (item && !item.disabled) {
      item.focus({ preventScroll: true })
      item.click()
    }
  }
  return (
    <Radio.Root
      onKeyDownCapture={moveRadio}
      {...props}
      ref={useLiquidGlass<HTMLDivElement>(undefined, 'control')}
      value={current}
      onValueChange={set}
      aria-label={label}
      orientation="horizontal"
      data-size={size}
      data-shape={shape}
      data-variant={variant}
      onPointerDown={begin}
      onPointerMove={move}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={(e) => {
        // Transferring capture from the radio to the group is part of a drag.
        if (e.target === e.currentTarget || !e.currentTarget.dataset.dragging) release(e)
      }}
      style={
        unstyled
          ? undefined
          : ({ '--items': Math.max(1, options.length), '--index': selected } as CSSProperties)
      }
      {...slot('segmented-control', 'f1-segment', className)}
    >
      {!unstyled && selected >= 0 && (
        <span
          ref={activeLens}
          {...slot('segmented-control-indicator', 'f1-segment-active')}
          aria-hidden
        />
      )}
      {options.map((o) => (
        <Radio.Item
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          {...slot('segmented-control-item', 'f1-plain f1-segment-item')}
        >
          {o.icon}
          {o.label}
        </Radio.Item>
      ))}
    </Radio.Root>
  )
}
