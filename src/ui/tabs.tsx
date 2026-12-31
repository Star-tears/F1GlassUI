'use client'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { TabsPrimitive as Primitive } from '../headless.js'
import { createPart, useLiquidGlass, useSlot, type Choice, type ControlShape } from '../runtime.js'

export type TabsProps = ComponentPropsWithoutRef<typeof Primitive.Root> & {
  variant?: 'plate' | 'line'
  shape?: ControlShape
} & (
    | { label: string; items: readonly (Choice & { content: ReactNode })[]; children?: never }
    | { label?: never; items?: never; children: ReactNode }
  )
export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { label, items, children, variant = 'plate', shape, className, defaultValue, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <Primitive.Root
      ref={ref}
      {...slot('tabs', 'f1-tabs', className)}
      data-variant={variant}
      data-shape={shape}
      defaultValue={defaultValue ?? items?.find((item) => !item.disabled)?.value}
      {...props}
    >
      {items ? (
        <>
          <TabsList aria-label={label}>
            {items.map((item) => (
              <TabsTrigger key={item.value} value={item.value} disabled={item.disabled}>
                {item.icon}
                {item.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {items.map((item) => (
            <TabsContent key={item.value} value={item.value}>
              {item.content}
            </TabsContent>
          ))}
        </>
      ) : (
        children
      )}
    </Primitive.Root>
  )
})

export const TabsList = /* @__PURE__ */ createPart(Primitive.List, 'tabs-list', 'f1-tab-list')
export const TabsContent = /* @__PURE__ */ createPart(
  Primitive.Content,
  'tabs-content',
  'f1-tab-content',
)
export const TabsTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof Primitive.Trigger>
>(function TabsTrigger({ className, onFocus, ...props }, ref) {
  const slot = useSlot()
  return (
    <Primitive.Trigger
      ref={useLiquidGlass(ref, 'tint')}
      {...slot('tabs-trigger', 'f1-plain f1-tab f1-skew', className)}
      {...props}
      onFocus={(event) => {
        onFocus?.(event)
        if (event.defaultPrevented) return
        const tab = event.currentTarget
        const strip = tab.parentElement
        // Include the skewed edge when focus moves across an overflowing list.
        if (strip && strip.scrollWidth > strip.clientWidth)
          tab.scrollIntoView?.({ inline: 'nearest', block: 'nearest' })
      }}
    />
  )
})
