'use client'
import { Checkbox as Primitive } from '../headless.js'
import { forwardRef } from 'react'
import { Check, Minus } from '../icons.js'
import { useSlot, type CheckProps } from '../runtime.js'

export interface CheckboxProps extends CheckProps {
  indeterminate?: boolean
}
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, children, onChange, onCheckedChange, className, indeterminate, size = 'md', ...rest },
  ref,
) {
  const slot = useSlot()

  return (
    <label
      {...slot('checkbox', 'f1-check', className)}
      data-size={size}
      data-disabled={rest.disabled || undefined}
    >
      <Primitive
        {...rest}
        ref={ref}
        indeterminate={indeterminate}
        data-slot="checkbox-input"
        onChange={onChange}
        onCheckedChange={onCheckedChange}
      />
      <span {...slot('checkbox-indicator', 'f1-check-box')} aria-hidden>
        {indeterminate ? <Minus /> : <Check />}
      </span>
      {label ?? children}
    </label>
  )
})
