'use client'
import { useSlot } from '../runtime.js'
import { CopyButton } from './copy-button.js'
import { Badge } from './badge.js'
import { CodeFile } from '../icons.js'

export interface DiffViewerProps {
  filename: string
  diff: string
  className?: string
}
export function DiffViewer({ filename, diff, className }: DiffViewerProps) {
  const slot = useSlot()

  const rows = diff.split('\n').map((line) => ({
    line,
    kind:
      line.startsWith('+') && !line.startsWith('+++')
        ? 'add'
        : line.startsWith('-') && !line.startsWith('---')
          ? 'remove'
          : 'same',
  }))
  return (
    <div {...slot('diff-viewer', 'f1-code-block', className)}>
      <div {...slot('code-head', 'f1-code-head')}>
        <CodeFile aria-hidden />
        {filename}
        <Badge tone="positive">+{rows.filter((r) => r.kind === 'add').length}</Badge>
        <Badge tone="negative">−{rows.filter((r) => r.kind === 'remove').length}</Badge>
        <CopyButton text={diff} />
      </div>
      <pre {...slot('diff', 'f1-diff')} tabIndex={0}>
        <code>
          {rows.map((r, i) => (
            <span key={i} data-change={r.kind}>
              {r.line}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
