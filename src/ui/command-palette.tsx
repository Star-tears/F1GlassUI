'use client'
import {
  useLiquidGlass,
  useSlot,
  useLabels,
  useValue,
  type Choice,
  type AnimatedOverlay,
} from '../runtime.js'
import { useState, useRef, useEffect, type ReactNode, useId, type ReactElement, type Ref } from 'react'
import { Kbd } from './kbd.js'
import { Search, ReturnKey } from '../icons.js'
import { Dialog } from './dialog.js'
import { ScrollShadow } from './scroll-shadow.js'

export interface CommandItem extends Omit<Choice, 'label'> {
  label: string
  keywords?: string
  group?: string
  shortcut?: string
}
export interface CommandPaletteProps extends AnimatedOverlay {
  items: readonly CommandItem[]
  trigger?: ReactElement
  title?: string
  placeholder?: string
  empty?: ReactNode
  onSelect: (value: string) => void
  hotkey?: string | false
  className?: string
}
export function CommandPalette({
  items,
  trigger,
  title,
  placeholder,
  empty,
  onSelect,
  hotkey = false,
  animated,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: CommandPaletteProps) {
  const slot = useSlot()

  const t = useLabels()
  const [visible, setVisible] = useValue(open, defaultOpen, onOpenChange)
  const input = useRef<HTMLInputElement>(null)
  const heading = title ?? t('搜索命令', 'Search commands')
  useEffect(() => {
    if (!hotkey) return
    function listen(e: KeyboardEvent) {
      if (
        hotkey &&
        e.key.toLowerCase() === hotkey.toLowerCase() &&
        (e.metaKey || e.ctrlKey) &&
        !e.isComposing
      ) {
        e.preventDefault()
        if (!e.repeat) setVisible(!visible)
      }
    }
    document.addEventListener('keydown', listen)
    return () => document.removeEventListener('keydown', listen)
  }, [hotkey, visible, setVisible])
  return (
    <Dialog
      initialFocus={input}
      animated={animated}
      open={visible}
      onOpenChange={setVisible}
      trigger={trigger}
      title={heading}
      {...slot('command-palette', 'f1-command', className)}
      footer={
        <>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          {t('选择', 'Navigate')}
          <Kbd>Enter</Kbd>
          {t('确认', 'Choose')}
          <Kbd>Esc</Kbd>
          {t('退出', 'Close')}
        </>
      }
    >
      <CommandResults
        input={input}
        visible={visible}
        heading={heading}
        placeholder={placeholder}
        empty={empty}
        items={items}
        onSelect={(value) => {
          setVisible(false)
          onSelect(value)
        }}
      />
    </Dialog>
  )
}
// Keep the query and results intact during exit. A fresh mount resets them.
function CommandResults({
  input,
  visible,
  heading,
  placeholder,
  empty,
  items,
  onSelect,
}: Pick<CommandPaletteProps, 'placeholder' | 'empty' | 'items' | 'onSelect'> & {
  input: Ref<HTMLInputElement>
  visible: boolean
  heading: string
}) {
  const slot = useSlot()

  const t = useLabels()
  const id = useId()
  const followKey = useRef(false)
  const [query, setQuery] = useState(''),
    [cursor, setCursor] = useState(0)
  const words = query.toLocaleLowerCase().trim().split(/\s+/)
  const found = items.filter((i) => {
    const text = [i.label, i.value, i.keywords, i.group].join(' ').toLocaleLowerCase()
    return words.every((q) => text.includes(q))
  })
  const available = found.filter((i) => !i.disabled),
    active = available[cursor] ?? available[0]
  const activeId = active ? id + '-' + found.indexOf(active) : undefined
  useEffect(() => {
    if (visible && activeId && followKey.current)
      document.getElementById(activeId)?.scrollIntoView?.({ block: 'nearest' })
  }, [visible, activeId])
  function choose(item: CommandItem) {
    if (visible && !item.disabled) onSelect(item.value)
  }
  return (
    <>
      <div
        ref={useLiquidGlass<HTMLDivElement>(undefined, 'control')}
        {...slot('input-frame', 'f1-input-frame f1-skew')}
      >
        <Search aria-hidden />
        <input
          ref={input}
          {...slot('input', 'f1-input')}
          type="search"
          role="combobox"
          aria-expanded={visible}
          aria-controls={id}
          aria-activedescendant={activeId}
          aria-autocomplete="list"
          aria-label={heading}
          autoComplete="off"
          placeholder={placeholder ?? heading}
          value={query}
          onChange={(e) => {
            followKey.current = false
            const list = document.getElementById(id)
            if (list) list.scrollTop = 0
            setQuery(e.currentTarget.value)
            setCursor(0)
          }}
          onKeyDown={(e) => {
            if (!visible || e.nativeEvent.isComposing || !available.length) return
            if (e.key === 'Enter') {
              e.preventDefault()
              choose(active)
            }
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              followKey.current = true
              setCursor(
                (cursor + (e.key === 'ArrowDown' ? 1 : -1) + available.length) % available.length,
              )
            }
          }}
        />
      </div>
      <ScrollShadow
        {...slot('command-list', 'f1-command-list')}
        role="listbox"
        id={id}
        label={heading}
        tabIndex={-1}
        fade={14}
        maxHeight="none"
        hidden={!found.length}
      >
        {found.map((item, i) => (
          <div
            key={item.value}
            {...slot('item', 'f1-item')}
            id={id + '-' + i}
            role="option"
            data-highlighted={item === active ? '' : undefined}
            aria-selected={item === active}
            aria-disabled={item.disabled}
            onPointerMove={(e) => {
              if (!item.disabled && e.pointerType === 'mouse' && item !== active) {
                followKey.current = false
                setCursor(available.indexOf(item))
              }
            }}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse') e.preventDefault()
            }}
            onClick={() => choose(item)}
          >
            {item.icon}
            <span>{item.label}</span>
            <span {...slot('item-end', 'f1-item-end')}>
              {item.group}
              {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
              {item === active && <ReturnKey aria-hidden />}
            </span>
          </div>
        ))}
      </ScrollShadow>
      {!found.length && (
        <p {...slot('hint', 'f1-hint')} role="status">
          {empty ?? t('没有匹配项', 'No matches')}
        </p>
      )}
    </>
  )
}
