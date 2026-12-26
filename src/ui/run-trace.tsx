'use client'
import { useSlot, useLabels } from '../runtime.js'
import { Badge } from './badge.js'
import { ChevronDown, Clock } from '../icons.js'
import { type TaskListProps, TaskList } from './task-list.js'

export interface RunTraceProps extends TaskListProps {
  defaultOpen?: boolean
}
export function RunTrace({ items, defaultOpen, label, className }: RunTraceProps) {
  const slot = useSlot()

  const t = useLabels()
  const count = items.filter((i) => i.state === 'done').length
  return (
    <details open={defaultOpen} {...slot('run-trace', 'f1-trace', className)}>
      <summary>
        <Clock aria-hidden size={16} />
        {label ?? t('执行记录', 'Run trace')}
        <Badge>
          {count}/{items.length}
        </Badge>
        <ChevronDown aria-hidden size={16} />
      </summary>
      <TaskList items={items} label={label} />
    </details>
  )
}
