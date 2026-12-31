'use client'
import {
  useLiquidGlass,
  useSlot,
  useLabels,
  prepareFloatingLayer,
  useLayer,
  useField,
} from '../runtime.js'
import { useState, useRef, useEffect, type ReactNode, useId } from 'react'
import { Check, Search, ChevronDown } from '../icons.js'
import { type SelectOptionsProps } from './select.js'
import { PopoverPrimitive as Pop } from '../headless.js'

export type SearchChoice = {
  value: string
  label: string
  disabled?: boolean
  icon?: ReactNode
  keywords?: string
}
export interface SearchProps extends Omit<SelectOptionsProps, 'options'> {
  options: readonly SearchChoice[]
  name?: string
  disabled?: boolean
  animated?: boolean
  empty?: ReactNode
}
export function SearchList(
  props: SearchProps & { selected: string[]; choose: (v: string) => void; multiple?: boolean },
) {
  const slot = useSlot()

  const { selected, choose, multiple, empty, options, placeholder, name, label, className, disabled } =
    props
  const { wrap, attrs } = useField(props)
  const [open, setOpen] = useState(false),
    [query, setQuery] = useState(''),
    [active, setActive] = useState(0)
  const ref = useRef<HTMLInputElement>(null),
    id = useId(),
    t = useLabels(),
    layer = useLayer()
  const filtered = options.filter((o) =>
    (o.label + ' ' + (o.keywords ?? '')).toLowerCase().includes(query.trim().toLowerCase()),
  )
  const available = filtered.filter((o) => !o.disabled)
  const item = available[active] ?? available[0]
  const names = selected
    .map((x) => options.find((o) => o.value === x)?.label)
    .filter(Boolean)
    .join(', ')
  const itemId = item ? id + '-' + filtered.indexOf(item) : undefined
  const change = (next: boolean) => {
    setOpen(next)
    // Keep the filtered list in place while the portal folds closed.
    if (next) {
      setQuery('')
      setActive(0)
    }
  }
  function pick(o: SearchChoice) {
    if (o.disabled) return
    choose(o.value)
    change(!!multiple)
    ref.current?.focus()
  }
  useEffect(() => {
    if (open && itemId) document.getElementById(itemId)?.scrollIntoView?.({ block: 'nearest' })
  }, [open, itemId])
  return wrap(
    <Pop.Root open={open} onOpenChange={change}>
      {name &&
        selected.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />)}
      <Pop.Anchor asChild>
        <div
          ref={useLiquidGlass<HTMLDivElement>(undefined, 'control')}
          {...slot(multiple ? 'multi-select' : 'combobox', 'f1-input-frame f1-skew', className)}
          data-shape={props.shape}
          data-disabled={disabled || undefined}
        >
          <Search aria-hidden />
          <input
            {...attrs}
            ref={ref}
            type="text"
            role="combobox"
            {...slot('input', 'f1-input')}
            aria-expanded={open}
            aria-autocomplete="list"
            aria-controls={open ? id : undefined}
            aria-activedescendant={open ? itemId : undefined}
            disabled={disabled}
            autoComplete="off"
            value={open ? query : names}
            placeholder={placeholder ?? t('输入关键词', 'Type to search')}
            onClick={() => {
              if (!open) change(true)
            }}
            onChange={(e) => {
              setQuery(e.currentTarget.value)
              setActive(0)
              setOpen(true)
            }}
            onFocus={() => change(true)}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault()
                if (!open) {
                  change(true)
                  return
                }
                if (available.length)
                  setActive(
                    (active + (e.key === 'ArrowDown' ? 1 : -1) + available.length) % available.length,
                  )
              } else if (e.key === 'Enter' && open) {
                e.preventDefault()
                if (item) pick(item)
              } else if (e.key === 'Escape' && open) {
                e.stopPropagation()
                change(false)
              } else if (e.key === 'Tab') change(false)
            }}
          />
          <ChevronDown aria-hidden />
        </div>
      </Pop.Anchor>
      <Pop.Portal>
        <Pop.Content
          ref={useLiquidGlass(prepareFloatingLayer)}
          {...layer}
          sideOffset={6}
          collisionPadding={12}
          align="start"
          role="listbox"
          id={id}
          aria-label={label}
          aria-multiselectable={multiple}
          {...slot('menu', 'f1-menu f1-combo-list f1-cut')}
          data-animated={props.animated ?? true}
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            if (e.target === ref.current) e.preventDefault()
          }}
        >
          {!filtered.length && (
            <div {...slot('hint', 'f1-hint')}>{empty ?? t('没有匹配项', 'No matches')}</div>
          )}
          {filtered.map((o, i) => (
            <div
              role="option"
              key={o.value}
              id={id + '-' + i}
              aria-disabled={o.disabled}
              aria-selected={selected.includes(o.value)}
              data-highlighted={item === o ? '' : undefined}
              onPointerMove={() => {
                if (!o.disabled) setActive(available.indexOf(o))
              }}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => pick(o)}
              {...slot('item', 'f1-item')}
            >
              {o.icon}
              {o.label}
              {selected.includes(o.value) && <Check {...slot('item-end', 'f1-item-end')} aria-hidden />}
            </div>
          ))}
        </Pop.Content>
      </Pop.Portal>
    </Pop.Root>,
  )
}
