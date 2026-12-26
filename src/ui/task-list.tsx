'use client'
import { useSlot, useLabels } from '../runtime.js'
import { type ReactNode } from 'react'
import { type RunState, AgentStatus } from './agent-status.js'

export interface TaskItem {
  label: ReactNode
  state: RunState
  detail?: ReactNode
  duration?: string
}
export interface TaskListProps {
  items: readonly TaskItem[]
  className?: string
  label?: string
}
export function TaskList({ items, className, label }: TaskListProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <ol {...slot('task-list', 'f1-task-list', className)} aria-label={label ?? t('任务', 'Tasks')}>
      {items.map((step, i) => (
        <li key={i}>
          <AgentStatus state={step.state} iconOnly />
          <div>
            {step.label}
            {step.detail && <small>{step.detail}</small>}
          </div>
          {step.duration && <time>{step.duration}</time>}
        </li>
      ))}
    </ol>
  )
}
