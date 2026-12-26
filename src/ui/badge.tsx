'use client'
import { forwardRef, type HTMLAttributes } from 'react'
import { Slot, Slottable, useSlot, type Tone } from '../runtime.js'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
  solid?: boolean
  dot?: boolean
  asChild?: boolean
}
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', className, solid, dot, children, asChild, ...props },
  ref,
) {
  const slot = useSlot()
  const Root = asChild ? Slot : 'span'
  return (
    <Root
      ref={ref}
      data-tone={tone}
      data-solid={solid || undefined}
      {...slot('badge', 'f1-badge', className)}
      {...props}
    >
      {dot && <span {...slot('badge-dot', 'f1-dot')} />}
      <Slottable>{children}</Slottable>
    </Root>
  )
})
