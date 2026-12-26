'use client'
import { forwardRef } from 'react'
import { useLabels, useValue, clamp, type Selection } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { Minus, Plus } from '../icons.js'
import { type InputProps, Input } from './input.js'

export interface NumberInputProps
  extends
    Omit<
      InputProps,
      'type' | 'prefix' | 'suffix' | 'value' | 'defaultValue' | 'onValueChange' | 'min' | 'max' | 'step'
    >,
    Selection<number | undefined> {
  min?: number
  max?: number
  step?: number
}
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    value,
    defaultValue,
    min = -Infinity,
    max = Infinity,
    step = 1,
    onValueChange,
    disabled,
    readOnly,
    onBlur,
    ...props
  },
  ref,
) {
  const [num, setNum] = useValue(value, defaultValue, onValueChange)
  const t = useLabels()
  const normalize = (v: number) => clamp(Number(v.toPrecision(14)), min, max)
  function bump(delta: number) {
    setNum(normalize((num ?? 0) + step * delta))
  }
  return (
    <Input
      ref={ref}
      data-slot="number-input"
      {...props}
      type="number"
      inputMode="decimal"
      min={Number.isFinite(min) ? min : undefined}
      max={Number.isFinite(max) ? max : undefined}
      step={step}
      value={num ?? ''}
      disabled={disabled}
      readOnly={readOnly}
      onValueChange={(s) => setNum(s === '' ? undefined : Number(s))}
      onBlur={(e) => {
        if (num !== undefined) setNum(normalize(num))
        onBlur?.(e)
      }}
      prefix={
        <IconButton
          disabled={disabled || readOnly || (num != null && num <= min)}
          label={t('减小', 'Decrease')}
          size="sm"
          variant="ghost"
          onClick={() => bump(-1)}
        >
          <Minus />
        </IconButton>
      }
      suffix={
        <IconButton
          disabled={disabled || readOnly || (num != null && num >= max)}
          label={t('增大', 'Increase')}
          size="sm"
          variant="ghost"
          onClick={() => bump(1)}
        >
          <Plus />
        </IconButton>
      }
    />
  )
})
