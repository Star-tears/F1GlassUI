'use client'
import { useState, type ReactNode } from 'react'
import { Check } from '../icons.js'
import { useSlot, type Choice } from '../runtime.js'
import { Button } from './button.js'

export interface AgentQuestionProps {
  question: ReactNode
  options: readonly Choice[]
  onAnswer: (value: string) => void
  disabled?: boolean
  className?: string
}
export function AgentQuestion({ question, options, onAnswer, disabled, className }: AgentQuestionProps) {
  const slot = useSlot()

  const [answer, set] = useState<string>()
  return (
    <div {...slot('agent-question', 'f1-question', className)}>
      <strong>{question}</strong>
      <div {...slot('prompts', 'f1-prompts')}>
        {options.map((o) => (
          <Button
            key={o.value}
            size="sm"
            variant={answer === o.value ? 'contrast' : 'outline'}
            disabled={disabled || o.disabled || (answer != null && answer !== o.value)}
            aria-pressed={answer === o.value}
            onClick={() => {
              if (answer == null) {
                set(o.value)
                onAnswer(o.value)
              }
            }}
          >
            {o.icon}
            {o.label}
            {answer === o.value && <Check aria-hidden />}
          </Button>
        ))}
      </div>
    </div>
  )
}
