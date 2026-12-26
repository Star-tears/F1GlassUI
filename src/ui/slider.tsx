'use client'
import { Slider as Primitive } from '../headless.js'
import { forwardRef, type ReactNode, type CSSProperties } from 'react'
import {
  useSlot,
  useF1,
  useValue,
  clamp,
  percent,
  type Selection,
  ControlLens,
  type NativeInput,
} from '../runtime.js'

export interface SliderProps
  extends Omit<NativeInput, 'value' | 'min' | 'max' | 'defaultValue' | 'type'>, Selection<number> {
  label?: ReactNode
  min?: number
  max?: number
  showValue?: boolean
  formatValue?: (value: number) => string
}
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label,
    min = 0,
    max = 100,
    value,
    defaultValue = min,
    onValueChange,
    onChange,
    showValue = true,
    formatValue = String,
    className,
    style,
    ...rest
  },
  ref,
) {
  const slot = useSlot()
  const { unstyled } = useF1()

  const [v, set] = useValue(value, defaultValue, onValueChange),
    num = clamp(v, min, max)
  // Size the whole field. The native rail and the optical canvas must both
  // span the same surface, including before the first WebGL frame.
  const vars = { '--position': percent(num - min, max - min) + '%' } as CSSProperties
  return (
    <label {...slot('slider', 'f1-slider', className)} style={style}>
      {label}
      {showValue && <span aria-hidden>{formatValue(num)}</span>}
      <span {...slot('slider-track', 'f1-range-surface')} style={unstyled ? undefined : vars}>
        <Primitive
          {...rest}
          ref={ref}
          data-slot="slider-input"
          min={min}
          max={max}
          value={num}
          aria-valuetext={formatValue(num)}
          onChange={onChange}
          onValueChange={set}
        />
        <ControlLens kind="range" />
      </span>
    </label>
  )
})
