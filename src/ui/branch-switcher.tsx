'use client'
import { useSlot, useLabels, useValue, clamp, type Selection } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { ChevronLeft, ChevronRight } from '../icons.js'

export function BranchSwitcher({
  total,
  className,
  value,
  defaultValue = 1,
  onValueChange,
}: { total: number; className?: string } & Selection<number>) {
  const slot = useSlot()

  const [v, set] = useValue(value, defaultValue, onValueChange),
    t = useLabels()
  const count = Math.max(1, Math.trunc(total)),
    page = clamp(v, 1, count)
  return (
    <div {...slot('branch-switcher', 'f1-branch', className)}>
      <IconButton
        size="sm"
        variant="ghost"
        label={t('上一版本', 'Previous version')}
        disabled={page <= 1}
        onClick={() => set(page - 1)}
      >
        <ChevronLeft />
      </IconButton>
      <span aria-live="polite">
        {page} / {count}
      </span>
      <IconButton
        size="sm"
        variant="ghost"
        label={t('下一版本', 'Next version')}
        disabled={page >= count}
        onClick={() => set(page + 1)}
      >
        <ChevronRight />
      </IconButton>
    </div>
  )
}
