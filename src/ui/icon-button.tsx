'use client'
import { forwardRef } from 'react'
import { useSlot } from '../runtime.js'
import { type ButtonProps, Button } from './button.js'

export interface IconButtonProps extends ButtonProps {
  label: string
}
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, className, variant = 'glass', shape = 'cut', ...props },
  ref,
) {
  const slot = useSlot()

  return (
    <Button
      ref={ref}
      aria-label={label}
      variant={variant}
      shape={shape}
      {...slot('icon-button', 'f1-icon-button', className)}
      {...props}
    />
  )
})
