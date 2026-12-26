'use client'
import { useSlot, useLabels } from '../runtime.js'

export interface ThinkingIndicatorProps {
  label?: string
  className?: string
}
export function ThinkingIndicator({ label, className }: ThinkingIndicatorProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <span role="status" {...slot('thinking-indicator', 'f1-thinking', className)}>
      <span aria-hidden>
        <i />
        <i />
        <i />
      </span>
      {label ?? t('正在处理', 'Working')}
    </span>
  )
}
