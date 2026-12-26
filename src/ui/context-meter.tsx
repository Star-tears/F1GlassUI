'use client'
import { useSlot, useLabels, percent, type Tone } from '../runtime.js'
import { Progress } from './progress.js'

export interface ContextMeterProps {
  used: number
  limit: number
  label?: string
  className?: string
}
export function ContextMeter({ used, limit, label, className }: ContextMeterProps) {
  const slot = useSlot()

  const t = useLabels(),
    p = percent(used, limit)
  const title = label ?? t('上下文', 'Context')
  const tone: Tone = p >= 95 ? 'negative' : p >= 75 ? 'warning' : 'positive'
  return (
    <div {...slot('context-meter', 'f1-meter', className)}>
      <div>
        {title}
        <span>
          {used.toLocaleString('en-US')} / {limit.toLocaleString('en-US')}
        </span>
      </div>
      <Progress label={title} value={used} max={limit} tone={tone} />
    </div>
  )
}
