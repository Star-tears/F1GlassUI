'use client'
import { useSlot } from '../runtime.js'
import { type ReactNode } from 'react'
import { Card } from './card.js'
import { Assistant } from '../icons.js'
import { type RunState, AgentStatus } from './agent-status.js'

export interface AgentCardProps {
  name: string
  role?: ReactNode
  state: RunState
  icon?: ReactNode
  children?: ReactNode
  className?: string
}
export function AgentCard({ name, role, state, icon, children, className }: AgentCardProps) {
  const slot = useSlot()

  return (
    <Card {...slot('agent-card', 'f1-agent-card', className)}>
      <div {...slot('agent-heading', 'f1-agent-heading')}>
        <div {...slot('agent-icon', 'f1-agent-icon')}>{icon ?? <Assistant aria-hidden />}</div>
        <div>
          <strong>{name}</strong>
          {role && <small>{role}</small>}
        </div>
        <AgentStatus state={state} />
      </div>
      {children}
    </Card>
  )
}
