'use client'
import { useSlot, useLabels } from '../runtime.js'

export interface TokenUsageProps {
  input: number
  output: number
  className?: string
}
export function TokenUsage({ input, output, className }: TokenUsageProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <dl {...slot('token-usage', 'f1-usage', className)}>
      {[
        [t('输入', 'Input'), input],
        [t('输出', 'Output'), output],
        [t('总计', 'Total'), input + output],
      ].map(([label, n]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{n.toLocaleString('en-US')}</dd>
        </div>
      ))}
    </dl>
  )
}
