'use client'
import { useSlot, useLabels } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { type ReactNode } from 'react'
import { Stop, Reset } from '../icons.js'
import { type RunState, AgentStatus } from './agent-status.js'

export interface QueuedTask {
  id: string
  label: string
  state: RunState
  detail?: ReactNode
}
export interface TaskQueueProps {
  tasks: readonly QueuedTask[]
  onStop?: (id: string) => void
  onRetry?: (id: string) => void
  className?: string
}
export function TaskQueue({ tasks, onStop, onRetry, className }: TaskQueueProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <ol {...slot('task-queue', 'f1-queue', className)}>
      {tasks.map((task) => (
        <li key={task.id}>
          <div>
            <strong>{task.label}</strong>
            {task.detail && <small>{task.detail}</small>}
          </div>
          <AgentStatus state={task.state} />
          {onStop && (task.state === 'running' || task.state === 'waiting') && (
            <IconButton
              size="sm"
              label={t('停止 ', 'Stop ') + task.label}
              variant="ghost"
              onClick={() => onStop(task.id)}
            >
              <Stop />
            </IconButton>
          )}
          {onRetry && (task.state === 'error' || task.state === 'stopped') && (
            <IconButton
              size="sm"
              label={t('重试 ', 'Retry ') + task.label}
              variant="ghost"
              onClick={() => onRetry(task.id)}
            >
              <Reset />
            </IconButton>
          )}
        </li>
      ))}
    </ol>
  )
}
