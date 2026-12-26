'use client'
import { useSlot, useLabels } from '../runtime.js'
import { type ReactNode } from 'react'
import { type ToolApprovalProps, ToolApproval } from './tool-approval.js'

export interface PlanReviewProps extends Omit<ToolApprovalProps, 'children'> {
  steps: readonly ReactNode[]
}
export function PlanReview({ steps, ...props }: PlanReviewProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <ToolApproval allowLabel={t('同意计划', 'Approve plan')} {...props}>
      <ol {...slot('plan', 'f1-plan')}>
        {steps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
    </ToolApproval>
  )
}
