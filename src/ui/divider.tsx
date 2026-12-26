'use client'
import { forwardRef } from 'react'
import { Slot, useSlot, type Box } from '../runtime.js'

export type DividerProps = Box & { asChild?: boolean; orientation?: 'horizontal' | 'vertical' }
export const Divider = forwardRef<HTMLDivElement, DividerProps>(function Divider(
  { className, orientation = 'horizontal', asChild, ...props },
  ref,
) {
  const slot = useSlot()
  const Root = asChild ? Slot : 'div'
  return (
    <Root
      role="separator"
      ref={ref}
      aria-orientation={orientation}
      {...slot('divider', 'f1-divider', className)}
      {...props}
    />
  )
})
