'use client'
import { useState, useRef, useEffect, type ReactNode, useId, type KeyboardEvent } from 'react'
import { Check } from '../icons.js'
import { useSlot, useValue, type Selection } from '../runtime.js'

export interface ListboxProps extends Selection<string> {
  label: string
  options: readonly {
    value: string
    label: string
    icon?: ReactNode
    disabled?: boolean
    description?: ReactNode
  }[]
  name?: string
  className?: string
  disabled?: boolean
}
export function Listbox({
  label,
  options,
  name,
  className,
  disabled,
  value,
  defaultValue = '',
  onValueChange,
}: ListboxProps) {
  const slot = useSlot()

  const [selected, set] = useValue(value, defaultValue, onValueChange)
  const [active, activate] = useState<string>()
  const query = useRef({ time: 0, value: '' }),
    id = useId()
  const enabled = options.filter((o) => !o.disabled)
  const find = (key?: string) => enabled.find((o) => o.value === key)
  const focused = find(active) ?? find(selected) ?? enabled[0]
  const focusId = focused ? id + '-' + options.indexOf(focused) : undefined
  const container = useRef<HTMLDivElement>(null)
  function revealCurrent() {
    if (focusId)
      container.current?.ownerDocument
        .getElementById(focusId)
        ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }
  useEffect(() => {
    if (document.activeElement === container.current) revealCurrent()
  }, [focusId])
  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (
      disabled ||
      e.defaultPrevented ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.nativeEvent.isComposing ||
      !focused
    )
      return
    const index = enabled.indexOf(focused)
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      set(focused.value)
      return
    }
    const target: Record<string, number> = {
      Home: 0,
      End: enabled.length - 1,
      ArrowDown: Math.min(index + 1, enabled.length - 1),
      ArrowUp: Math.max(index - 1, 0),
    }
    if (Object.hasOwn(target, e.key)) {
      e.preventDefault()
      activate(enabled[target[e.key]].value)
      return
    }
    if (e.key.length === 1) {
      const now = Date.now(),
        last = query.current
      const text = (now - last.time < 650 ? last.value : '') + e.key.toLowerCase()
      query.current = { time: now, value: text }
      const match = enabled.find((o) => o.label.toLowerCase().startsWith(text))
      if (match) activate(match.value)
    }
  }
  return (
    <div {...slot('listbox-container', 'f1-listbox-wrap', className)}>
      {name && selected && <input type="hidden" name={name} value={selected} disabled={disabled} />}
      <div
        id={id}
        ref={container}
        role="listbox"
        aria-label={label}
        aria-activedescendant={focusId}
        aria-disabled={disabled}
        tabIndex={disabled || !focused ? -1 : 0}
        onKeyDown={navigate}
        onFocus={(event) => {
          if (event.currentTarget.matches(':focus-visible')) revealCurrent()
        }}
        onBlur={() => activate(undefined)}
        {...slot('listbox', 'f1-listbox')}
      >
        {options.map((o, i) => (
          <div
            role="option"
            {...slot('listbox-option', 'f1-item')}
            id={id + '-' + i}
            key={o.value}
            aria-selected={o.value === selected}
            aria-disabled={o.disabled || disabled}
            data-current={focused === o || undefined}
            onClick={() => {
              if (disabled || o.disabled) return
              container.current?.focus({ preventScroll: true })
              activate(o.value)
              set(o.value)
            }}
          >
            {o.icon}
            <span>
              {o.label}
              {o.description && <small>{o.description}</small>}
            </span>
            {o.value === selected && <Check aria-hidden {...slot('item-end', 'f1-item-end')} />}
          </div>
        ))}
      </div>
    </div>
  )
}
