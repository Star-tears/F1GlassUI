'use client'
import { forwardRef, type HTMLAttributes } from 'react'
import { Slot, useLiquidGlass, useSlot } from '../runtime.js'

export interface ButtonGroupProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical'
  label?: string
  asChild?: boolean
}
export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation = 'horizontal', label, className, asChild, ...props },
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
      {...slot('button-group', 'f1-group', className)}
      {...props}
    />
  )
})
