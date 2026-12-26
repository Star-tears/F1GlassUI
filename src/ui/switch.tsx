'use client'
import { Switch as Primitive } from '../headless.js'
import { forwardRef } from 'react'
import { useSlot, cx, ControlLens, type CheckProps } from '../runtime.js'

export const Switch = forwardRef<HTMLInputElement, CheckProps & { labelSide?: 'left' | 'right' }>(
  function Switch(
    { label, children, onChange, onCheckedChange, className, size = 'md', labelSide = 'right', ...rest },
    ref,
  ) {
    const slot = useSlot()

    return (
      <label
        {...slot('switch', cx('f1-check', 'f1-switch'), className)}
        data-size={size}
        data-side={labelSide}
        data-disabled={rest.disabled || undefined}
      >
        <Primitive
          {...rest}
          ref={ref}
          data-slot="switch-input"
          onChange={onChange}
          onCheckedChange={onCheckedChange}
        />
        <span {...slot('switch-track', 'f1-check-box')} aria-hidden>
          <ControlLens kind="switch" />
        </span>
        {label ?? children}
      </label>
    )
  },
)
