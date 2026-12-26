'use client'
import { useSlot, useLabels } from '../runtime.js'
import { Popover } from './popover.js'
import { type Source, Sources } from './sources.js'

export interface CitationProps {
  index: number
  source: Source
  className?: string
}
export function Citation({ index, source, className }: CitationProps) {
  const slot = useSlot()

  const t = useLabels()
  const name = t('来源 ', 'Source ') + index + ' · ' + source.title
  return (
    <Popover
      label={name}
      trigger={
        <button type="button" {...slot('citation', 'f1-plain f1-citation', className)} aria-label={name}>
          {index}
        </button>
      }
    >
      <Sources items={[source]} startIndex={index} />
    </Popover>
  )
}
