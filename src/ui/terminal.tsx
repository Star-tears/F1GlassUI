'use client'
import { useSlot } from '../runtime.js'
import { CopyButton } from './copy-button.js'
import { Badge } from './badge.js'
import { TerminalPanel } from '../icons.js'

export interface TerminalProps {
  command: string
  output?: string
  exitCode?: number
  className?: string
}
export function Terminal({ command, output, exitCode, className }: TerminalProps) {
  const slot = useSlot()

  return (
    <div {...slot('terminal', 'f1-code-block', className)}>
      <div {...slot('code-head', 'f1-code-head')}>
        <TerminalPanel aria-hidden />
        Terminal
        {exitCode != null && (
          <Badge tone={exitCode === 0 ? 'positive' : 'negative'}>exit {exitCode}</Badge>
        )}
        <CopyButton text={command} />
      </div>
      <pre tabIndex={0}>
        <code>
          <strong>$ {command}</strong>
          {output ? '\n' + output : ''}
        </code>
      </pre>
    </div>
  )
}
