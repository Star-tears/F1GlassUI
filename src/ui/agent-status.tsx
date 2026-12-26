'use client'
import { type HTMLAttributes } from 'react'
import { useSlot, useLabels } from '../runtime.js'
import { CheckCircle, Circle, AlertCircle, PauseCircle, StopCircle, SpinnerRing } from '../icons.js'

export type RunState = 'idle' | 'running' | 'waiting' | 'done' | 'error' | 'stopped'
const stateMap = {
  idle: [Circle, 'neutral', '待命', 'Idle'],
  running: [SpinnerRing, 'info', '运行中', 'Running'],
  waiting: [PauseCircle, 'warning', '等待确认', 'Needs input'],
  done: [CheckCircle, 'positive', '已完成', 'Complete'],
  error: [AlertCircle, 'negative', '出错', 'Failed'],
  stopped: [StopCircle, 'neutral', '已停止', 'Stopped'],
} as const
export interface AgentStatusProps extends HTMLAttributes<HTMLSpanElement> {
  state: RunState
  iconOnly?: boolean
}
export function AgentStatus({ state, iconOnly, children, className, ...props }: AgentStatusProps) {
  const slot = useSlot()

  const t = useLabels(),
    [Icon, tone, zh, en] = stateMap[state]
  return (
    <span
      {...slot('agent-status', 'f1-agent-status', className)}
      role="status"
      data-state={state}
      data-tone={tone}
      {...props}
    >
      <Icon aria-hidden />
      {iconOnly ? (
        <span {...slot('agent-status-label', 'f1-sr')}>{children ?? t(zh, en)}</span>
      ) : (
        (children ?? t(zh, en))
      )}
    </span>
  )
}
