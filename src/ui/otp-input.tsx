'use client'
import { forwardRef } from 'react'
import { useSlot, useValue, clamp, type Selection, type NativeInput } from '../runtime.js'

export interface OTPInputProps
  extends Omit<NativeInput, 'value' | 'defaultValue' | 'type'>, Selection<string> {
  length?: number
  label: string
  onComplete?: (code: string) => void
}
export const OTPInput = forwardRef<HTMLInputElement, OTPInputProps>(function OTPInput(
  {
    length = 6,
    label,
    value,
    defaultValue = '',
    onValueChange,
    onComplete,
    className,
    onChange,
    ...rest
  },
  ref,
) {
  const slot = useSlot()

  const [digits, set] = useValue(value, defaultValue, onValueChange)
  const count = clamp(Math.floor(length), 1, 16)
  return (
    <div {...slot('otp-input', 'f1-otp', className)}>
      <input
        ref={ref}
        aria-label={label}
        autoComplete="one-time-code"
        inputMode="numeric"
        pattern={'[0-9]{' + count + '}'}
        {...rest}
        value={digits}
        onChange={(e) => {
          const next = e.currentTarget.value.replace(/\D/g, '').slice(0, count)
          onChange?.(e)
          set(next)
          if (next !== digits && next.length === count) onComplete?.(next)
        }}
      />
      {Array.from({ length: count }, (_, i) => (
        <span key={i} aria-hidden data-cursor={i === Math.min(digits.length, count - 1) || undefined}>
          {digits[i]}
        </span>
      ))}
    </div>
  )
})
