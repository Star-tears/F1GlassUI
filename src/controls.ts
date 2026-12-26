'use client'
import { type HTMLAttributes, type KeyboardEvent } from 'react'

export type Box = HTMLAttributes<HTMLDivElement>
// Commit focus and selection together, even when keyup precedes the next task.
export function moveRadio(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return
  const keys = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown', 'Home', 'End']
  const { key, currentTarget: root } = event
  if (!keys.includes(key)) return
  const items = Array.from(root.querySelectorAll<HTMLButtonElement>('button[role=radio]:not(:disabled)'))
  const from = items.indexOf(event.target as HTMLButtonElement)
  if (from === -1) return
  const delta = keys.indexOf(key) < 2 ? -1 : 1
  const next =
    items[
      key === 'Home'
        ? 0
        : key === 'End'
          ? items.length - 1
          : (from + items.length + delta) % items.length
    ]
  event.preventDefault()
  next.focus()
  if (next.getAttribute('aria-checked') !== 'true') next.click()
}
export type Openable = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void }
export type AnimatedOverlay = Openable & {
  /** Animate entry and exit unless the system requests reduced motion. Defaults to true. */
  animated?: boolean
}
export type FloatOptions = {
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  className?: string
}
