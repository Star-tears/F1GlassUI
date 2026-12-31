'use client'
import {
  useLiquidGlass,
  useSlot,
  useLabels,
  clamp,
  pad,
  type Box,
  type ControlShape,
} from '../runtime.js'
import { IconButton } from './icon-button.js'
import { type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from '../icons.js'

export interface SceneIndexProps extends Omit<Box, 'title' | 'onChange'> {
  shape?: ControlShape
  index: number
  total: number
  title?: ReactNode
  subtitle?: ReactNode
  onIndexChange?: (index: number) => void
}
/** One-based index. Previous and next wrap at the ends. */
export function SceneIndex({
  index,
  total,
  title,
  subtitle,
  shape,
  onIndexChange,
  className,
  ...props
}: SceneIndexProps) {
  const slot = useSlot()

  const t = useLabels()
  const count = Math.max(1, Math.trunc(total)),
    current = clamp(Math.trunc(index), 1, count)
  return (
    <div
      ref={useLiquidGlass<HTMLDivElement>()}
      {...slot('scene-index', 'f1-scene-index', className)}
      data-shape={shape}
      {...props}
    >
      <div {...slot('scene-number', 'f1-scene-number')} aria-live="polite">
        <b>{pad(current)}</b>/{pad(count)}
      </div>
      {(title || subtitle) && (
        <div {...slot('scene-copy', 'f1-scene-copy')}>
          <small>{subtitle}</small>
          <strong>{title}</strong>
        </div>
      )}
      {onIndexChange && (
        <>
          <IconButton
            variant="ghost"
            label={t('上一项', 'Previous')}
            disabled={count === 1}
            onClick={() => onIndexChange(current === 1 ? count : current - 1)}
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            variant="ghost"
            label={t('下一项', 'Next')}
            disabled={count === 1}
            onClick={() => onIndexChange(current === count ? 1 : current + 1)}
          >
            <ChevronRight />
          </IconButton>
        </>
      )}
    </div>
  )
}
