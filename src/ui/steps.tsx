'use client'
import { type HTMLAttributes, type ReactNode } from 'react'
import { Check } from '../icons.js'
import { useSlot, pad } from '../runtime.js'

export interface StepsProps extends HTMLAttributes<HTMLOListElement> {
  items: readonly ReactNode[]
  current: number
  onStepChange?: (index: number) => void
}
export function Steps({ items, current, className, onStepChange, ...props }: StepsProps) {
  const slot = useSlot()

  return (
    <ol {...slot('steps', 'f1-steps', className)} {...props}>
      {items.map((item, i) => {
        const content = (
          <>
            <span {...slot('step-num', 'f1-step-num')}>
              {current > i ? <Check aria-hidden /> : pad(i + 1)}
            </span>
            {item}
          </>
        )
        return (
          <li
            key={i}
            data-done={i < current || undefined}
            aria-current={current === i ? 'step' : undefined}
          >
            {onStepChange ? (
              <button type="button" {...slot('button', 'f1-plain')} onClick={() => onStepChange(i)}>
                {content}
              </button>
            ) : (
              content
            )}
          </li>
        )
      })}
    </ol>
  )
}
