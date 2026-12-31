'use client'
import { Input as Primitive } from '../headless.js'
import {
  createPart,
  type Box,
  useLiquidGlass,
  useSlot,
  type ControlShape,
  type Size,
  type FieldProps,
  useField,
  type NativeInput,
} from '../runtime.js'
import { forwardRef, type ReactNode } from 'react'

export interface InputProps extends NativeInput, FieldProps {
  size?: Size
  shape?: ControlShape
  prefix?: ReactNode
  suffix?: ReactNode
  onValueChange?: (value: string) => void
}
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const slot = useSlot()

  const { attrs, wrap } = useField(props)
  const {
    label,
    hint,
    error,
    wrapperClassName,
    prefix,
    suffix,
    size = 'md',
    shape,
    className,
    onChange,
    onValueChange,
    ...rest
  } = props
  return wrap(
    <div
      ref={useLiquidGlass<HTMLDivElement>(undefined, 'control')}
      {...slot('input-frame', 'f1-input-frame f1-skew')}
      data-size={size}
      data-shape={shape}
      data-disabled={rest.disabled || undefined}
    >
      {prefix}
      <Primitive
        ref={ref}
        {...slot('input', 'f1-input', className)}
        {...rest}
        {...attrs}
        aria-invalid={error ? true : props['aria-invalid']}
        onChange={onChange}
        onValueChange={onValueChange}
      />
      {suffix}
    </div>,
  )
})

// Explicit htmlFor/id and aria-describedby also work with controls from other libraries.
export const Field = /* @__PURE__ */ createPart('div', 'field', 'f1-field')
export const FieldLabel = /* @__PURE__ */ createPart('label', 'field-label', 'f1-field-label')
export const FieldDescription = /* @__PURE__ */ createPart('div', 'field-description', 'f1-hint')
export const FieldError = forwardRef<HTMLDivElement, Box>(function FieldError(
  { className, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <div
      role="alert"
      ref={ref}
      {...slot('field-error', 'f1-hint f1-field-error', className)}
      {...props}
    />
  )
})
