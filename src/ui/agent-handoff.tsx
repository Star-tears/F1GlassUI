'use client'
import { useSlot, useLabels } from '../runtime.js'
import { type ReactNode } from 'react'
import { Avatar } from './avatar.js'
import { type RunState, AgentStatus } from './agent-status.js'
import { ArrowRight } from '../icons.js'

export interface AgentHandoffProps {
  from: string
  to: string
  state: RunState
  children?: ReactNode
  className?: string
}
export function AgentHandoff({ from, to, state, children, className }: AgentHandoffProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <div {...slot('agent-handoff', 'f1-handoff', className)}>
      <div {...slot('handoff-route', 'f1-handoff-route')}>
        <Avatar name={from} size="sm" aria-hidden />
        {from}
        <ArrowRight aria-label={t('移交给', 'hands off to')} role="img" />
        <Avatar name={to} size="sm" aria-hidden />
        {to}
        <AgentStatus state={state} />
      </div>
      {children && <div>{children}</div>}
    </div>
  )
}
