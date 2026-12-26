'use client'
import { useSlot, useLabels, useValue, clamp, type Selection } from '../runtime.js'
import { useId } from 'react'
import { Star } from '../icons.js'

export interface RatingProps extends Selection<number> {
  label: string
  max?: number
  disabled?: boolean
  name?: string
  className?: string
}
export function Rating({
  label,
  max = 5,
  value,
  defaultValue = 0,
  onValueChange,
  disabled,
  name,
  className,
}: RatingProps) {
  const slot = useSlot()

  const [rating, set] = useValue(value, defaultValue, onValueChange)
  const uid = useId(),
    t = useLabels()
  return (
    <div {...slot('rating', 'f1-rating', className)} role="radiogroup" aria-label={label}>
      {Array.from({ length: clamp(max, 1, 10) }, (_, i) => (
        <label key={i} data-filled={i < rating || undefined}>
          <input
            type="radio"
            name={name ?? uid}
            checked={rating === i + 1}
            aria-label={t(i + 1 + ' 星', i === 0 ? '1 star' : i + 1 + ' stars')}
            disabled={disabled}
            value={i + 1}
            onChange={() => set(i + 1)}
          />
          <Star aria-hidden />
        </label>
      ))}
    </div>
  )
}
