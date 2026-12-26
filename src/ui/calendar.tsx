'use client'
import { useState, useRef, useEffect, useId, type KeyboardEvent, useCallback } from 'react'
import { useSlot, useLabels, useValue, pad, type Selection } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { ChevronLeft, ChevronRight } from '../icons.js'

// Local calendar dates stay independent of the user's UTC offset.
function parseDay(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return
  const date = new Date(s + 'T12:00:00')
  if (!Number.isNaN(+date) && formatDay(date) === s) return date
}
const formatDay = (d: Date) =>
  String(d.getFullYear()).padStart(4, '0') + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
const shiftDay = (day: Date, n: number) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate() + n, 12)
function shiftMonth(day: Date, n: number) {
  const y = day.getFullYear(),
    m = day.getMonth() + n
  return new Date(y, m, Math.min(day.getDate(), new Date(y, m + 1, 0).getDate()), 12)
}
export interface CalendarProps extends Selection<string> {
  min?: string
  max?: string
  className?: string
  today?: string
}
export function Calendar({
  value,
  defaultValue = '',
  onValueChange,
  min,
  max,
  className,
  today = formatDay(new Date()),
}: CalendarProps) {
  const slot = useSlot()

  const [selected, set] = useValue(value, defaultValue, onValueChange),
    id = useId(),
    t = useLabels()
  const limit = useCallback(
    (date: Date) =>
      min && formatDay(date) < min
        ? (parseDay(min) ?? date)
        : max && formatDay(date) > max
          ? (parseDay(max) ?? date)
          : date,
    [min, max],
  )
  const [cursor, setCursor] = useState(() => limit(parseDay(selected) ?? parseDay(today) ?? new Date()))
  const grid = useRef<HTMLDivElement>(null)
  const focusAfterMove = useRef(false)
  useEffect(() => {
    setCursor((previous) => {
      const next = limit(parseDay(value ?? '') ?? previous)
      return formatDay(next) === formatDay(previous) ? previous : next
    })
  }, [value, limit])
  useEffect(() => {
    if (!focusAfterMove.current) return
    focusAfterMove.current = false
    grid.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
  }, [cursor])
  const y = cursor.getFullYear(),
    m = cursor.getMonth(),
    first = new Date(y, m, 1, 12)
  const start = shiftDay(first, -((first.getDay() + 6) % 7))
  const dayLabel = new Intl.DateTimeFormat(t('zh-CN', 'en-US'), { dateStyle: 'full' })
  const invalid = (date: string) => !!((min && date < min) || (max && date > max))
  function move(e: KeyboardEvent<HTMLDivElement>) {
    const offset = (cursor.getDay() + 6) % 7
    const steps: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
      Home: -offset,
      End: 6 - offset,
    }
    const next =
      e.key === 'PageUp'
        ? shiftMonth(cursor, -1)
        : e.key === 'PageDown'
          ? shiftMonth(cursor, 1)
          : e.key in steps
            ? shiftDay(cursor, steps[e.key])
            : undefined
    if (!next) return
    e.preventDefault()
    focusAfterMove.current = true
    setCursor(limit(next))
  }
  return (
    <div {...slot('calendar', 'f1-calendar', className)}>
      <div {...slot('month', 'f1-month')}>
        <IconButton
          size="sm"
          variant="ghost"
          label={t('上个月', 'Previous month')}
          disabled={invalid(formatDay(shiftDay(first, -1)))}
          onClick={() => setCursor(limit(shiftMonth(cursor, -1)))}
        >
          <ChevronLeft />
        </IconButton>
        <strong id={id} aria-live="polite">
          {new Intl.DateTimeFormat(t('zh-CN', 'en-US'), { year: 'numeric', month: 'long' }).format(
            cursor,
          )}
        </strong>
        <IconButton
          size="sm"
          variant="ghost"
          label={t('下个月', 'Next month')}
          disabled={invalid(formatDay(shiftMonth(first, 1)))}
          onClick={() => setCursor(limit(shiftMonth(cursor, 1)))}
        >
          <ChevronRight />
        </IconButton>
      </div>
      <div {...slot('week', 'f1-week')} aria-hidden>
        {t('一 二 三 四 五 六 日', 'Mo Tu We Th Fr Sa Su')
          .split(' ')
          .map((s) => (
            <span key={s}>{s}</span>
          ))}
      </div>
      <div {...slot('week', 'f1-week')} ref={grid} role="group" aria-labelledby={id} onKeyDown={move}>
        {Array.from({ length: 42 }, (_, i) => {
          const d = shiftDay(start, i),
            key = formatDay(d)
          return (
            <button
              type="button"
              {...slot('calendar-day', 'f1-plain')}
              key={key}
              aria-pressed={key === selected}
              aria-label={dayLabel.format(d)}
              data-date={key}
              tabIndex={formatDay(cursor) === key ? 0 : -1}
              data-outside={d.getMonth() !== m || undefined}
              disabled={invalid(key)}
              aria-current={key === today ? 'date' : undefined}
              onClick={() => {
                setCursor(d)
                set(key)
              }}
            >
              {d.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
