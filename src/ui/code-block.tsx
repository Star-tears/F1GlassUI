'use client'
import { useSlot, useLabels } from '../runtime.js'
import { CopyButton } from './copy-button.js'
import { type ReactNode } from 'react'
import { CodeBrackets } from '../icons.js'

export interface CodeBlockProps {
  code: string
  language?: string
  filename?: string
  className?: string
  children?: ReactNode
}
export function CodeBlock({ code, language, filename, className, children }: CodeBlockProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <div {...slot('code-block', 'f1-code-block', className)}>
      <div {...slot('code-head', 'f1-code-head')}>
        <CodeBrackets aria-hidden />
        {filename ?? language ?? t('代码', 'Code')}
        <CopyButton text={code} />
      </div>
      <pre tabIndex={0}>
        <code>{children ?? code}</code>
      </pre>
    </div>
  )
}
