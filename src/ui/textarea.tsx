'use client'
import { Textarea as Primitive } from '../headless.js'
import { forwardRef, type TextareaHTMLAttributes } from 'react'
import { useSlot, cx, type FieldProps, useField } from '../runtime.js'

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {
  onValueChange?: (value: string) => void
}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(props, ref) {
  const slot = useSlot()

  const { attrs, wrap } = useField(props)
  const { label, hint, error, wrapperClassName, className, onChange, onValueChange, ...rest } = props
  return wrap(
    <Primitive
      ref={ref}
      rows={4}
      {...rest}
      {...attrs}
      aria-invalid={error ? true : props['aria-invalid']}
      {...slot('textarea', cx('f1-input', 'f1-textarea'), className)}
      onChange={onChange}
      onValueChange={onValueChange}
    />,
  )
})
