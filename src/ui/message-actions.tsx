'use client'
import { useState } from 'react'
import { useSlot, useLabels } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { Toggle } from './toggle.js'
import { CopyButton } from './copy-button.js'
import { Reset, ThumbsDown, ThumbsUp } from '../icons.js'

export interface MessageActionsProps {
  text: string
  onRetry?: () => void
  onFeedback?: (rating: 'up' | 'down' | null) => void
  className?: string
}
export function MessageActions({ text, onRetry, onFeedback, className }: MessageActionsProps) {
  const slot = useSlot()

  const [rating, set] = useState<'up' | 'down' | null>(null),
    t = useLabels()
  function vote(next: 'up' | 'down' | null) {
    set(next)
    onFeedback?.(next)
  }
  return (
    <div {...slot('message-actions', 'f1-message-actions', className)}>
      <CopyButton text={text} />
      {onRetry && (
        <IconButton size="sm" variant="ghost" label={t('重新生成', 'Retry')} onClick={onRetry}>
          <Reset />
        </IconButton>
      )}
      {onFeedback && (
        <>
          <Toggle
            variant="ghost"
            shape="cut"
            size="sm"
            {...slot('icon-button', 'f1-icon-button')}
            aria-label={t('有帮助', 'Helpful')}
            pressed={rating === 'up'}
            onPressedChange={(v) => vote(v ? 'up' : null)}
          >
            <ThumbsUp />
          </Toggle>
          <Toggle
            variant="ghost"
            shape="cut"
            size="sm"
            {...slot('icon-button', 'f1-icon-button')}
            aria-label={t('没有帮助', 'Not helpful')}
            pressed={rating === 'down'}
            onPressedChange={(v) => vote(v ? 'down' : null)}
          >
            <ThumbsDown />
          </Toggle>
        </>
      )}
    </div>
  )
}
