'use client'
import { forwardRef, type HTMLAttributes } from 'react'
import { Slot, useLiquidGlass, useSlot, type ControlShape } from '../runtime.js'

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  shape?: ControlShape
  label?: string
  asChild?: boolean
}
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = 'horizontal', shape, label, className, asChild, ...props },
  ref,
) {
  const slot = useSlot()
  const Root = asChild ? Slot : 'div'
  return (
    <Root
      ref={useLiquidGlass(ref, 'action')}
      role="group"
      aria-label={label}
      data-orientation={orientation}
      data-shape={shape}
      {...slot('button-group', 'f1-group', className)}
      {...props}
    />
  )
})
