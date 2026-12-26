'use client'
import { createContext, forwardRef, useContext, type ReactNode } from 'react'
import { useSlot, useValue, type Box, type Selection, type Choice } from '../runtime.js'
import { Checkbox, type CheckboxProps } from './checkbox.js'

type GroupState = {
  selected: string[]
  name?: string
  disabled?: boolean
  update: (value: string, checked: boolean) => void
}
const Group = createContext<GroupState | null>(null)
export type CheckboxGroupProps = Omit<Box, 'defaultValue'> &
  Selection<string[]> & {
    name?: string
    disabled?: boolean
  } & (
    | { label: string; options: readonly Choice[]; children?: never }
    | { label?: string; options?: never; children: ReactNode }
  )

export const CheckboxGroup = forwardRef<HTMLDivElement, CheckboxGroupProps>(function CheckboxGroup(
  {
    label,
    name,
    options,
    disabled,
    value,
    defaultValue = [],
    onValueChange,
    className,
    children,
    ...props
  },
  ref,
) {
  const slot = useSlot()
  const [selected, set] = useValue(value, defaultValue, onValueChange)
  function update(item: string, checked: boolean) {
    if (disabled || checked === selected.includes(item)) return
    set(checked ? [...selected, item] : selected.filter((value) => value !== item))
  }
  return (
    <Group.Provider value={{ name, disabled, selected, update }}>
      <div
        ref={ref}
        role="group"
        aria-label={label}
        aria-disabled={disabled}
        {...slot('checkbox-group', 'f1-check-list', className)}
        {...props}
      >
        {options
          ? options.map((item) => (
              <CheckboxGroupItem key={item.value} value={item.value} disabled={item.disabled}>
                {item.icon}
                {item.label}
              </CheckboxGroupItem>
            ))
          : children}
      </div>
    </Group.Provider>
  )
})

export type CheckboxGroupItemProps = Omit<
  CheckboxProps,
  'checked' | 'defaultChecked' | 'value' | 'name'
> & { value: string }
export const CheckboxGroupItem = forwardRef<HTMLInputElement, CheckboxGroupItemProps>(
  function CheckboxGroupItem({ value, children, label, disabled, onCheckedChange, ...props }, ref) {
    const group = useContext(Group)
    if (!group) throw new Error('CheckboxGroupItem requires <CheckboxGroup>.')
    return (
      <Checkbox
        ref={ref}
        {...props}
        label={label ?? children}
        value={value}
        name={group.name}
        disabled={group.disabled || disabled}
        checked={group.selected.includes(value)}
        onCheckedChange={(checked) => {
          group.update(value, checked)
          onCheckedChange?.(checked)
        }}
      />
    )
  },
)
