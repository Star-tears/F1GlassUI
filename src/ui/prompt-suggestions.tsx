'use client'
import { useSlot } from '../runtime.js'
import { Button } from './button.js'

export interface PromptSuggestionsProps {
  items: readonly string[]
  onSelect: (text: string) => void
  disabled?: boolean
  className?: string
}
export function PromptSuggestions({ items, onSelect, disabled, className }: PromptSuggestionsProps) {
  const slot = useSlot()

  return (
    <div {...slot('prompt-suggestions', 'f1-prompts', className)}>
      {items.map((item, i) => (
        <Button key={i} variant="outline" size="sm" disabled={disabled} onClick={() => onSelect(item)}>
          {item}
        </Button>
      ))}
    </div>
  )
}
