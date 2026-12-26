'use client'
import {
  forwardRef,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { Slot } from '@radix-ui/react-slot'
import { useComposedRefs } from '@radix-ui/react-compose-refs'
import { createPart, useValue } from './core.js'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean
  loading?: boolean
}

/** Preserve the child's element and handlers. A busy slotted link must not navigate. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { asChild, type = 'button', loading, disabled, ...props },
  ref,
) {
  const blocked = disabled || loading
  const shared = {
    'data-slot': 'button',
    ...props,
    'aria-busy': loading || props['aria-busy'],
    'data-disabled': blocked ? '' : undefined,
    ref,
  }
  if (!asChild) return <button {...shared} type={type} disabled={blocked} />
  return (
    <Slot
      draggable={false}
      {...shared}
      aria-disabled={blocked || props['aria-disabled']}
      tabIndex={blocked ? -1 : props.tabIndex}
      onClickCapture={
        blocked
          ? (event) => {
              event.preventDefault()
              event.stopPropagation()
            }
          : props.onClickCapture
      }
      onClick={blocked ? undefined : props.onClick}
    />
  )
})

export interface ToggleState {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}

export function useToggle({
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
}: ToggleState & Pick<ButtonProps, 'onClick'>) {
  const [active, set] = useValue(pressed, defaultPressed, onPressedChange)
  return {
    'aria-pressed': active,
    'data-state': active ? 'on' : 'off',
    onClick: ((event) => {
      onClick?.(event)
      if (!event.defaultPrevented) set(!active)
    }) satisfies ButtonProps['onClick'],
  }
}

export const Toggle = forwardRef<HTMLButtonElement, ButtonProps & ToggleState>(function Toggle(
  { pressed, defaultPressed, onPressedChange, onClick, ...props },
  ref,
) {
  const toggle = useToggle({ pressed, defaultPressed, onPressedChange, onClick })
  return <Button ref={ref} data-slot="toggle" {...props} {...toggle} />
})

type TextControl = { onValueChange?: (value: string) => void }
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & TextControl>(
  function Input({ onChange, onValueChange, ...props }, ref) {
    return (
      <input
        data-slot="input"
        {...props}
        ref={ref}
        onChange={(event) => {
          onChange?.(event)
          onValueChange?.(event.currentTarget.value)
        }}
      />
    )
  },
)
export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & TextControl
>(function Textarea({ onChange, onValueChange, ...props }, ref) {
  return (
    <textarea
      data-slot="textarea"
      {...props}
      ref={ref}
      onChange={(event) => {
        onChange?.(event)
        onValueChange?.(event.currentTarget.value)
      }}
    />
  )
})

type Check = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  onCheckedChange?: (checked: boolean) => void
}
export const Checkbox = forwardRef<HTMLInputElement, Check & { indeterminate?: boolean }>(
  function Checkbox({ indeterminate, onChange, onCheckedChange, ...props }, ref) {
    const input = useRef<HTMLInputElement>(null)
    const composed = useComposedRefs(ref, input)
    useEffect(() => {
      if (input.current) input.current.indeterminate = !!indeterminate
    })
    return (
      <input
        data-slot="checkbox"
        {...props}
        type="checkbox"
        ref={composed}
        aria-checked={indeterminate ? 'mixed' : props['aria-checked']}
        onChange={(event) => {
          onChange?.(event)
          onCheckedChange?.(event.currentTarget.checked)
        }}
      />
    )
  },
)
export const Switch = forwardRef<HTMLInputElement, Check>(function Switch(props, ref) {
  return <Checkbox data-slot="switch" {...props} ref={ref} role="switch" />
})
export const Slider = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { onValueChange?: (value: number) => void }
>(function Slider({ onChange, onValueChange, ...props }, ref) {
  return (
    <input
      data-slot="slider"
      {...props}
      type="range"
      ref={ref}
      onChange={(event) => {
        onChange?.(event)
        onValueChange?.(event.currentTarget.valueAsNumber)
      }}
    />
  )
})
export const Label = /* @__PURE__ */ createPart('label', 'label')
export const Card = /* @__PURE__ */ createPart('div', 'card')
export const CardHeader = /* @__PURE__ */ createPart('div', 'card-header')
export const CardTitle = /* @__PURE__ */ createPart('h3', 'card-title')
export const CardDescription = /* @__PURE__ */ createPart('p', 'card-description')
export const CardAction = /* @__PURE__ */ createPart('div', 'card-action')
export const CardContent = /* @__PURE__ */ createPart('div', 'card-content')
export const CardFooter = /* @__PURE__ */ createPart('div', 'card-footer')
