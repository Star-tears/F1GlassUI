'use client'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { AccordionPrimitive as Primitive } from '../headless.js'
import { ChevronDown } from '../icons.js'
import { createPart, useSlot, Slottable, type Selection } from '../runtime.js'

export type AccordionItem = { value: string; title: ReactNode; content: ReactNode; disabled?: boolean }
type Preset = { items: readonly AccordionItem[]; className?: string } & (
  ({ multiple: true } & Selection<string[]>) | ({ multiple?: false } & Selection<string>)
)
export type AccordionProps = Preset | ComponentPropsWithoutRef<typeof Primitive.Root>

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(props, ref) {
  const slot = useSlot()
  const root = { ref, ...slot('accordion', 'f1-accordion', props.className) }
  if (!('items' in props)) return <Primitive.Root {...props} {...root} />
  const children = props.items.map((item) => (
    <AccordionItem key={item.value} value={item.value} disabled={item.disabled}>
      <AccordionTrigger>{item.title}</AccordionTrigger>
      <AccordionContent>{item.content}</AccordionContent>
    </AccordionItem>
  ))
  if (props.multiple === true) {
    const { items, multiple, ...rest } = props
    return (
      <Primitive.Root {...rest} {...root} type="multiple">
        {children}
      </Primitive.Root>
    )
  }
  const { items, multiple, ...rest } = props
  return (
    <Primitive.Root {...rest} {...root} type="single" collapsible>
      {children}
    </Primitive.Root>
  )
})

export const AccordionItem = /* @__PURE__ */ createPart(
  Primitive.Item,
  'accordion-item',
  'f1-disclosure',
)
export const AccordionTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof Primitive.Trigger> & { icon?: ReactNode }
>(function AccordionTrigger({ className, children, icon = <ChevronDown aria-hidden />, ...props }, ref) {
  const slot = useSlot()
  return (
    <Primitive.Header {...slot('accordion-header', 'f1-summary')}>
      <Primitive.Trigger
        ref={ref}
        {...slot('accordion-trigger', 'f1-plain f1-expand', className)}
        {...props}
      >
        <Slottable>{children}</Slottable>
        {icon}
      </Primitive.Trigger>
    </Primitive.Header>
  )
})
export const AccordionContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof Primitive.Content>
>(function AccordionContent({ className, children, ...props }, ref) {
  const slot = useSlot()
  return (
    <Primitive.Content ref={ref} {...slot('accordion-content', 'f1-details', className)} {...props}>
      {props.asChild ? children : <div>{children}</div>}
    </Primitive.Content>
  )
})
