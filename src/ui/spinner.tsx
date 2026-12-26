'use client'
import { type HTMLAttributes } from 'react'
import { useSlot, useLabels } from '../runtime.js'

export function Spinner({
  label,
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { label?: string }) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <span role="status" {...slot('spinner', 'f1-spinner', className)} {...props}>
      <span {...slot('sr', 'f1-sr')}>{label ?? t('载入中', 'Loading')}</span>
    </span>
  )
}
