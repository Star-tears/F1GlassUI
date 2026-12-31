'use client'
import { forwardRef, type ComponentPropsWithoutRef, type ReactNode, type ReactElement } from 'react'
import { SelectPrimitive as Primitive } from '../headless.js'
import {
  createPart,
  MenuProvider,
  useFloating,
  useMenuContent,
  useMenuTrigger,
  useLiquidGlass,
  useSlot,
  useLabels,
  useValue,
  useField,
  type FloatingProps,
  type FieldProps,
  type ControlShape,
  type Choice,
} from '../runtime.js'
import { Check, ChevronDown } from '../icons.js'

export interface SelectOptionsProps extends FieldProps {
  label: string
  shape?: ControlShape
  options: readonly Choice[]
  placeholder?: string
  id?: string
  className?: string
}
export type SelectProps = ComponentPropsWithoutRef<typeof Primitive.Root> & { animated?: boolean } & (
    (SelectOptionsProps & { children?: never }) | { children: ReactNode }
  )
export function Select(props: SelectProps) {
  if ('options' in props) return <OptionsSelect {...props} />
  const { animated, ...rest } = props
  return (
    <MenuProvider animated={animated}>
      <Primitive.Root {...rest} />
    </MenuProvider>
  )
}

function OptionsSelect(
  props: SelectOptionsProps & ComponentPropsWithoutRef<typeof Primitive.Root> & { animated?: boolean },
) {
  const { wrap, attrs } = useField(props)
  const {
    options,
    placeholder,
    label,
    id,
    hint,
    error,
    wrapperClassName,
    shape,
    className,
    value,
    defaultValue,
    onValueChange,
    ...rest
  } = props
  // Supply the selected label on the server, before the list is portalled.
  const [current, set] = useValue(value, defaultValue ?? '', onValueChange)
  const t = useLabels()
  return wrap(
    <Select {...rest} value={current} onValueChange={set}>
      <SelectTrigger {...attrs} shape={shape} className={className}>
        <SelectValue placeholder={placeholder ?? t('选择一项', 'Select an option')}>
          {options.find((item) => item.value === current)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((item) => (
          <SelectItem key={item.value} value={item.value} disabled={item.disabled} icon={item.icon}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>,
  )
}

export const SelectValue = /* @__PURE__ */ createPart(Primitive.Value, 'select-value')
export const SelectGroup = /* @__PURE__ */ createPart(Primitive.Group, 'select-group')
export const SelectLabel = /* @__PURE__ */ createPart(Primitive.Label, 'select-label', 'f1-menu-label')
export const SelectSeparator = /* @__PURE__ */ createPart(
  Primitive.Separator,
  'select-separator',
  'f1-rule',
)
export const SelectPortal = Primitive.Portal
export const SelectViewport = /* @__PURE__ */ createPart(Primitive.Viewport, 'select-viewport')
export const SelectItemText = /* @__PURE__ */ createPart(Primitive.ItemText, 'select-item-text')
export const SelectItemIndicator = /* @__PURE__ */ createPart(
  Primitive.ItemIndicator,
  'select-item-indicator',
  'f1-item-end',
)
export const SelectScrollUpButton = Primitive.ScrollUpButton
export const SelectScrollDownButton = Primitive.ScrollDownButton

export type SelectTriggerProps = ComponentPropsWithoutRef<typeof Primitive.Trigger> & {
  icon?: ReactElement | null
  shape?: ControlShape
}
export const SelectTrigger = forwardRef<HTMLButtonElement, SelectTriggerProps>(function SelectTrigger(
  { className, children, shape, icon = <ChevronDown aria-hidden />, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <Primitive.Trigger
      ref={useLiquidGlass(ref, 'control')}
      {...slot('select-trigger', 'f1-plain f1-input-frame f1-select f1-skew', className)}
      data-shape={shape}
      {...props}
      {...useMenuTrigger(props)}
    >
      {props.asChild ? (
        children
      ) : (
        <>
          {children}
          {icon && <Primitive.Icon asChild>{icon}</Primitive.Icon>}
        </>
      )}
    </Primitive.Trigger>
  )
})
export type SelectContentProps = ComponentPropsWithoutRef<typeof Primitive.Content> & FloatingProps
export const SelectContent = forwardRef<HTMLDivElement, SelectContentProps>(function SelectContent(
  { container, portalled = true, animated, className, style, children, ...props },
  ref,
) {
  const floating = useFloating(ref, 'select-content', 'f1-menu f1-select-menu f1-cut', {
    className,
    style,
    animated,
  })
  const content = (
    <Primitive.Content
      position="popper"
      sideOffset={6}
      collisionPadding={12}
      {...floating}
      {...props}
      {...useMenuContent(props)}
    >
      {props.asChild ? children : <SelectViewport>{children}</SelectViewport>}
    </Primitive.Content>
  )
  return portalled ? (
    <SelectPortal container={container} forceMount={props.forceMount}>
      {content}
    </SelectPortal>
  ) : (
    content
  )
})
export type SelectItemProps = ComponentPropsWithoutRef<typeof Primitive.Item> & {
  icon?: ReactNode
  indicator?: ReactNode
}
export const SelectItem = forwardRef<HTMLDivElement, SelectItemProps>(function SelectItem(
  { children, className, icon, indicator = <Check aria-hidden />, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <Primitive.Item {...slot('select-item', 'f1-item', className)} ref={ref} {...props}>
      {props.asChild ? (
        children
      ) : (
        <>
          {icon}
          <SelectItemText>{children}</SelectItemText>
          {indicator && <SelectItemIndicator>{indicator}</SelectItemIndicator>}
        </>
      )}
    </Primitive.Item>
  )
})
