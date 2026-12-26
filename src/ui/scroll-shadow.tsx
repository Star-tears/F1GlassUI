'use client'
import { useState, useRef, useEffect, type HTMLAttributes } from 'react'
import { useSlot, useF1 } from '../runtime.js'

export interface ScrollShadowProps extends HTMLAttributes<HTMLDivElement> {
  label: string
  maxHeight?: number | string
  fade?: number
}
export function ScrollShadow({
  label,
  children,
  className,
  onScroll,
  maxHeight = 210,
  fade = 24,
  style,
  ...props
}: ScrollShadowProps) {
  const slot = useSlot()
  const { unstyled } = useF1()

  const root = useRef<HTMLDivElement>(null),
    content = useRef<HTMLDivElement>(null)
  const [edges, update] = useState({ top: false, bottom: false })
  function measure(el: HTMLDivElement) {
    const top = el.scrollTop > 1,
      bottom = el.scrollHeight - el.scrollTop - el.clientHeight > 1
    update((old) => (old.top === top && old.bottom === bottom ? old : { top, bottom }))
  }
  useEffect(() => {
    const node = root.current,
      inner = content.current
    if (!node || !inner) return
    measure(node)
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(() => measure(node))
    observer.observe(node)
    observer.observe(inner)
    return () => observer.disconnect()
  }, [])
  const size = Math.max(0, fade)
  const mask =
    'linear-gradient(to bottom, ' +
    (edges.top ? 'transparent' : 'black') +
    ',black ' +
    (edges.top ? size : 0) +
    'px,black calc(100% - ' +
    (edges.bottom ? size : 0) +
    'px),' +
    (edges.bottom ? 'transparent' : 'black') +
    ')'
  return (
    <div
      {...slot('scroll-shadow', 'f1-scroll', className)}
      ref={root}
      tabIndex={0}
      role="region"
      aria-label={label}
      {...props}
      style={unstyled ? style : { maxHeight, maskImage: mask, WebkitMaskImage: mask, ...style }}
      onScroll={(e) => {
        measure(e.currentTarget)
        onScroll?.(e)
      }}
    >
      <div ref={content}>{children}</div>
    </div>
  )
}
