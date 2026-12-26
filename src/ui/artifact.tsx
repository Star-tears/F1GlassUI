'use client'
import { useSlot, useLabels } from '../runtime.js'
import { CopyButton } from './copy-button.js'
import { type ReactNode } from 'react'
import { Card } from './card.js'
import { Tabs } from './tabs.js'
import { CodeFile } from '../icons.js'
import { CodeBlock } from './code-block.js'

export interface ArtifactProps {
  title: string
  code: string
  children: ReactNode
  language?: string
  className?: string
}
export function Artifact({ title, code, children, language, className }: ArtifactProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <Card {...slot('artifact', 'f1-artifact', className)}>
      <div {...slot('code-head', 'f1-code-head')}>
        <CodeFile aria-hidden />
        {title}
        <CopyButton text={code} />
      </div>
      <Tabs
        label={title}
        variant="line"
        items={[
          { value: 'preview', label: t('预览', 'Preview'), content: children },
          {
            value: 'code',
            label: t('代码', 'Code'),
            content: <CodeBlock code={code} language={language} />,
          },
        ]}
      />
    </Card>
  )
}
