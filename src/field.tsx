'use client'
import { useSlot, cx, type Size } from './core.js'
import { type ReactNode, useId, type InputHTMLAttributes } from 'react'

export interface FieldProps {
  label?: ReactNode
  hint?: ReactNode
  error?: ReactNode
  wrapperClassName?: string
}
type FieldConfig = FieldProps & { id?: string; required?: boolean; 'aria-describedby'?: string }
export function useField({
  id,
  label,
  hint,
  error,
  wrapperClassName,
  required,
  'aria-describedby': describedBy,
}: FieldConfig) {
  const slot = useSlot()

  const uid = useId(),
    controlId = id ?? uid
  const note = error || hint
  const attrs = {
    id: controlId,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': cx(describedBy, note ? controlId + '-help' : null) || undefined,
  }
  const wrap = (control: ReactNode) => (
    <div {...slot('field', 'f1-field', wrapperClassName)} data-error={error ? true : undefined}>
      {label != null && (
        <label {...slot('field-label', 'f1-field-label')} htmlFor={controlId}>
          {label}
          {required && <span aria-hidden> *</span>}
        </label>
      )}
      {control}
      {note && (
        <div
          {...slot('field-description', 'f1-hint')}
          id={controlId + '-help'}
          role={error ? 'alert' : undefined}
        >
          {note}
        </div>
      )}
    </div>
  )
  return { attrs, wrap }
}
export type NativeInput = Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'>
export interface CheckProps extends Omit<NativeInput, 'type'> {
  label?: ReactNode
  onCheckedChange?: (checked: boolean) => void
  size?: Size
}
