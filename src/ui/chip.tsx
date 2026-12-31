'use client'
import { type HTMLAttributes, type ReactNode } from 'react'
import { X } from '../icons.js'
import { useSlot, useLabels, type Tone, type ControlShape } from '../runtime.js'

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  label: string
  tone?: Tone
  shape?: ControlShape
  icon?: ReactNode
  onRemove?: () => void
  removeLabel?: string
  disabled?: boolean
}
export function Chip({
  label,
  tone = 'neutral',
  shape,
  icon,
  onRemove,
  removeLabel,
  disabled,
  className,
  ...props
}: ChipProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <span {...props} {...slot('chip', 'f1-chip', className)} data-tone={tone} data-shape={shape}>
      {icon}
      <span>{label}</span>
      {onRemove && (
        <button
          type="button"
          {...slot('button', 'f1-plain')}
          aria-label={removeLabel ?? t('移除 ', 'Remove ') + label}
          disabled={disabled}
          onClick={onRemove}
        >
          <X aria-hidden />
        </button>
      )}
    </span>
  )
}
