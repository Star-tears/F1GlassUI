'use client'
import { useSlot, useLabels } from '../runtime.js'
import { type ReactNode } from 'react'
import { ChevronDown, Wrench } from '../icons.js'
import { type RunState, AgentStatus } from './agent-status.js'

export interface ToolCallProps {
  name: string
  state: RunState
  input?: string
  output?: string
  duration?: string
  defaultOpen?: boolean
  children?: ReactNode
  className?: string
}
export function ToolCall({
  name,
  state,
  input,
  output,
  duration,
  defaultOpen,
  children,
  className,
}: ToolCallProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <details {...slot('tool-call', 'f1-trace f1-tool', className)} open={defaultOpen}>
      <summary>
        <Wrench aria-hidden size={16} />
        <code>{name}</code>
        {duration && <small>{duration}</small>}
        <AgentStatus state={state} />
        <ChevronDown size={16} aria-hidden />
      </summary>
      {input != null && (
        <div {...slot('tool-data', 'f1-tool-data')}>
          <strong>{t('参数', 'Input')}</strong>
          <pre>{input}</pre>
        </div>
      )}
      {output != null && (
        <div {...slot('tool-data', 'f1-tool-data')}>
          <strong>{t('结果', 'Output')}</strong>
          <pre>{output}</pre>
        </div>
      )}
      {children}
    </details>
  )
}
