'use client'
import { useState, type ReactNode } from 'react'
import { Check, ShieldQuestion } from '../icons.js'
import { useSlot, useLabels } from '../runtime.js'
import { Button } from './button.js'
import { Card } from './card.js'
import { Badge } from './badge.js'

export type Decision = 'allow' | 'deny'
export interface ToolApprovalProps {
  title: ReactNode
  description?: ReactNode
  requestId: string
  onDecide: (decision: Decision, requestId: string) => void
  decision?: Decision
  disabled?: boolean
  allowLabel?: string
  denyLabel?: string
  children?: ReactNode
  className?: string
}
/** Approval is local UI only. Bind a new, unique requestId to each requested action. */
export function ToolApproval(props: ToolApprovalProps) {
  return <DecisionCard key={props.requestId} {...props} />
}
function DecisionCard({
  title,
  description,
  requestId,
  onDecide,
  decision,
  disabled,
  allowLabel,
  denyLabel,
  children,
  className,
}: ToolApprovalProps) {
  const slot = useSlot()

  const t = useLabels()
  const [internal, set] = useState<Decision>()
  const result = decision ?? internal
  function decide(next: Decision) {
    if (result || disabled) return
    set(next)
    onDecide(next, requestId)
  }
  return (
    <Card {...slot('tool-approval', 'f1-approval', className)}>
      <div {...slot('approval-title', 'f1-approval-title')}>
        <ShieldQuestion aria-hidden />
        <strong>{title}</strong>
      </div>
      {description && (
        <div {...slot('approval-description', 'f1-approval-description')}>{description}</div>
      )}
      {children}
      {result ? (
        <Badge tone={result === 'allow' ? 'positive' : 'neutral'} role="status">
          {result === 'allow' ? t('已允许', 'Approved') : t('已拒绝', 'Denied')}
        </Badge>
      ) : (
        <div {...slot('decisions', 'f1-decisions')}>
          <Button size="sm" variant="outline" disabled={disabled} onClick={() => decide('deny')}>
            {denyLabel ?? t('拒绝', 'Deny')}
          </Button>
          <Button size="sm" disabled={disabled} onClick={() => decide('allow')}>
            <Check aria-hidden />
            {allowLabel ?? t('允许一次', 'Allow once')}
          </Button>
        </div>
      )}
    </Card>
  )
}
