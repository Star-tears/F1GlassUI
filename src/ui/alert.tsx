'use client'
import { Check, X, Info, WarningTriangle, CrossCircle, CheckCircle } from '../icons.js'
import { createPart, useSlot, useLabels, type Tone, type Box } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { type ReactNode } from 'react'

export interface AlertProps extends Omit<Box, 'title'> {
  title?: ReactNode
  tone?: Tone
  icon?: ReactNode
  onDismiss?: () => void
}
export function Alert({
  className,
  title,
  tone = 'info',
  icon,
  onDismiss,
  children,
  ...props
}: AlertProps) {
  const slot = useSlot()

  const t = useLabels()
  const Icon = {
    positive: CheckCircle,
    negative: CrossCircle,
    warning: WarningTriangle,
    neutral: Info,
    info: Info,
    accent: Check,
  }[tone]
  return (
    <div
      {...slot('alert', 'f1-alert', className)}
      role={tone === 'negative' ? 'alert' : 'status'}
      data-tone={tone}
      {...props}
    >
      {icon === undefined ? <Icon aria-hidden /> : icon}
      <div>
        {title && <AlertTitle>{title}</AlertTitle>}
        {children}
      </div>
      {onDismiss && (
        <IconButton label={t('关闭', 'Dismiss')} size="sm" variant="ghost" onClick={onDismiss}>
          <X />
        </IconButton>
      )}
    </div>
  )
}

export const AlertTitle = /* @__PURE__ */ createPart('strong', 'alert-title')
export const AlertDescription = /* @__PURE__ */ createPart('div', 'alert-description')
