'use client'
import { forwardRef } from 'react'
import { Button as ButtonPrimitive, type ButtonProps as PrimitiveProps } from '../headless.js'
import { useLiquidGlass, useSlot, cx, type Size } from '../runtime.js'

export interface ButtonProps extends PrimitiveProps {
  size?: Size
  variant?: 'primary' | 'glass' | 'outline' | 'ghost' | 'contrast'
  block?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', className, block, children, ...props },
  ref,
) {
  const slot = useSlot()
  const optical = useLiquidGlass(ref, variant === 'glass' ? 'action' : 'tint')
  return (
    <ButtonPrimitive
      {...slot('button', cx('f1-button', block && 'f1-block'), className)}
      data-variant={variant}
      data-size={size}
      {...props}
      ref={optical}
    >
      {props.loading && !props.asChild ? (
        <>
          <span aria-hidden {...slot('button-spinner', 'f1-spinner')} />
          {children}
        </>
      ) : (
        children
      )}
    </ButtonPrimitive>
  )
})
