'use client'
import { useState } from 'react'
import { useSlot, useLabels } from '../runtime.js'
import { ArrowUpRight } from '../icons.js'

export interface Source {
  title: string
  href: string
  excerpt?: string
}
export interface SourcesProps {
  items: readonly Source[]
  startIndex?: number
  limit?: number
  className?: string
}
export function Sources({ items, limit = 3, startIndex = 1, className }: SourcesProps) {
  const slot = useSlot()

  const t = useLabels(),
    [expanded, set] = useState(false)
  return (
    <div {...slot('sources', 'f1-sources', className)}>
      {items.slice(0, expanded ? items.length : limit).map((s, i) => {
        const safe = /^(https?:\/\/|\/(?!\/)|#|\.\.?\/)/i.test(s.href)
        const content = (
          <>
            <span {...slot('source-index', 'f1-source-index')}>{i + startIndex}</span>
            <div>
              <strong>{s.title}</strong>
              {s.excerpt && <small>{s.excerpt}</small>}
            </div>
          </>
        )
        return safe ? (
          <a
            key={i}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            {...slot('source', 'f1-source')}
          >
            {content}
            <ArrowUpRight aria-hidden />
          </a>
        ) : (
          <div key={i} {...slot('source', 'f1-source')}>
            {content}
          </div>
        )
      })}
      {items.length > limit && (
        <button
          type="button"
          {...slot('button', 'f1-plain')}
          aria-expanded={expanded}
          onClick={() => set(!expanded)}
        >
          {expanded ? t('收起', 'Show less') : t('全部来源', 'All sources') + ' (' + items.length + ')'}
        </button>
      )}
    </div>
  )
}
