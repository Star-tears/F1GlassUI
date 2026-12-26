'use client'
import { useSlot, type Box } from '../runtime.js'
import { type CSSProperties } from 'react'

export function Skeleton({
  className,
  width,
  height,
  style,
  ...props
}: Box & Pick<CSSProperties, 'width' | 'height'>) {
  const slot = useSlot()

  return (
    <div
      aria-hidden="true"
      {...slot('skeleton', 'f1-skeleton', className)}
      style={{ width, height, ...style }}
      {...props}
    />
  )
}
