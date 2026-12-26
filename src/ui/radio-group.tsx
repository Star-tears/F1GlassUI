'use client'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { RadioGroupPrimitive as Primitive } from '../headless.js'
import { createPart, useSlot, type Selection, type Choice, moveRadio } from '../runtime.js'

export interface RadioOptionsProps extends Selection<string> {
  options: readonly Choice[]
  label: string
  disabled?: boolean
  required?: boolean
  name?: string
  className?: string
  orientation?: 'horizontal' | 'vertical'
}
export type RadioGroupProps = ComponentPropsWithoutRef<typeof Primitive.Root> &
  ((RadioOptionsProps & { children?: never }) | { options?: never; label?: string; children: ReactNode })

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { options, label, className, children, orientation = 'horizontal', onKeyDownCapture, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <Primitive.Root
      ref={ref}
      {...slot('radio-group', 'f1-check-list', className)}
      orientation={orientation}
      aria-label={label}
      {...props}
      onKeyDownCapture={(event) => {
        onKeyDownCapture?.(event)
        if (!event.defaultPrevented && props.dir !== 'rtl') moveRadio(event)
      }}
    >
      {options
        ? options.map((o) => (
            <RadioGroupItem key={o.value} value={o.value} disabled={o.disabled}>
              {o.icon}
              {o.label}
            </RadioGroupItem>
          ))
        : children}
    </Primitive.Root>
  )
})
export const RadioGroupIndicator = /* @__PURE__ */ createPart(
  Primitive.Indicator,
  'radio-group-indicator',
  'f1-sr',
)
export const RadioGroupItem = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof Primitive.Item>
>(function RadioGroupItem({ className, children, ...props }, ref) {
  const slot = useSlot()
  return (
    <Primitive.Item ref={ref} {...slot('radio-group-item', 'f1-radio f1-plain', className)} {...props}>
      {props.asChild ? (
        children
      ) : (
        <>
          <span aria-hidden />
          <RadioGroupIndicator />
          {children}
        </>
      )}
    </Primitive.Item>
  )
})
