'use client'
import { forwardRef, isValidElement, type ReactNode } from 'react'
import { Button as ButtonPrimitive, type ButtonProps as PrimitiveProps } from '../headless.js'
import { useLiquidGlass, useSlot, cx, type ControlShape, type Size } from '../runtime.js'

export interface ButtonProps extends PrimitiveProps {
  size?: Size
  /** Choose the backing plate independently of the color and interaction state. */
  shape?: ControlShape | 'cut'
  variant?: 'primary' | 'glass' | 'outline' | 'ghost' | 'contrast'
  block?: boolean
}

// CSS treats a single SVG as both first and last child, ignoring text nodes.
// Preserve the order of an icon/label pair without wrapping slotted content.
function iconSide(children: ReactNode) {
  if (!Array.isArray(children) || children.length !== 2) return
  if (isValidElement(children[0]) && !isValidElement(children[1])) return 'start'
  if (isValidElement(children[1]) && !isValidElement(children[0])) return 'end'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', shape = 'skew', className, block, children, ...props },
  ref,
) {
  const slot = useSlot()
  const optical = useLiquidGlass(ref, variant === 'glass' ? 'action' : 'tint')
  const content =
    props.asChild && isValidElement<{ children?: ReactNode }>(children)
      ? children.props.children
      : children
  return (
    <ButtonPrimitive
      {...slot('button', cx('f1-button', block && 'f1-block'), className)}
      data-variant={variant}
      data-size={size}
      data-shape={shape}
      data-icon-side={shape === 'rect' && !block && !props.loading ? iconSide(content) : undefined}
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
