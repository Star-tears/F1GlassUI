'use client'
import { type HTMLAttributes } from 'react'
import { useSlot } from '../runtime.js'

export function StreamingText({
  children,
  streaming = true,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { streaming?: boolean }) {
  const slot = useSlot()

  return (
    <span {...slot('streaming-text', 'f1-stream', className)} aria-busy={streaming} {...props}>
      {children}
    </span>
  )
}
