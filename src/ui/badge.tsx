'use client'
import { forwardRef, type HTMLAttributes } from 'react'
import { Slot, Slottable, useSlot, type Tone, type ControlShape } from '../runtime.js'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
  shape?: ControlShape
  solid?: boolean
  dot?: boolean
  asChild?: boolean
}
export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone = 'neutral', shape, className, solid, dot, children, asChild, ...props },
  ref,
) {
  const slot = useSlot()
  const Root = asChild ? Slot : 'span'
  return (
    <Root
      ref={ref}
      data-tone={tone}
      data-shape={shape}
      data-solid={solid || undefined}
      {...slot('badge', 'f1-badge', className)}
      {...props}
    >
      {dot && <span {...slot('badge-dot', 'f1-dot')} />}
      <Slottable>{children}</Slottable>
    </Root>
  )
})
