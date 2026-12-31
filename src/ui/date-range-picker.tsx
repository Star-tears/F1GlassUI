'use client'
import { useSlot, useLabels, useValue, type Selection, type ControlShape } from '../runtime.js'
import { DatePicker } from './date-picker.js'

export type DateRange = { start: string; end: string }
export interface DateRangePickerProps extends Selection<DateRange> {
  label: string
  shape?: ControlShape
  startLabel?: string
  endLabel?: string
  name?: string
  min?: string
  max?: string
  required?: boolean
  disabled?: boolean
  className?: string
}
export function DateRangePicker({
  label,
  shape,
  startLabel,
  endLabel,
  name,
  value,
  defaultValue = { start: '', end: '' },
  onValueChange,
  min,
  max,
  required,
  disabled,
  className,
}: DateRangePickerProps) {
  const slot = useSlot()

  const [range, set] = useValue(value, defaultValue, onValueChange)
  const t = useLabels()
  const conflict = range.start && range.end && range.start > range.end
  return (
    <fieldset {...slot('date-range-picker', 'f1-date-range', className)} disabled={disabled}>
      <legend>{label}</legend>
      <div>
        <DatePicker
          shape={shape}
          label={startLabel ?? t('开始日期', 'Start date')}
          name={name ? name + '.start' : undefined}
          min={min}
          max={range.end && (!max || range.end < max) ? range.end : max}
          required={required}
          value={range.start}
          onValueChange={(start) => set({ ...range, start })}
        />
        <DatePicker
          shape={shape}
          label={endLabel ?? t('结束日期', 'End date')}
          name={name ? name + '.end' : undefined}
          min={range.start && (!min || range.start > min) ? range.start : min}
          max={max}
          required={required}
          value={range.end}
          onValueChange={(end) => set({ ...range, end })}
          error={conflict ? t('结束日期不能早于开始日期', 'End must follow the start date') : undefined}
        />
      </div>
    </fieldset>
  )
}
