'use client'
import { useSlot, useF1, clamp } from '../runtime.js'
import { type ProgressProps } from './progress.js'

export interface CircularProgressProps extends ProgressProps {
  diameter?: number
  thickness?: number
}
export function CircularProgress({
  value,
  max = 100,
  label,
  showValue = false,
  tone = 'accent',
  className,
  diameter = 60,
  thickness = 6,
  style,
  ...props
}: CircularProgressProps) {
  const slot = useSlot()
  const { unstyled } = useF1()

  const limit = max > 0 ? max : 100,
    amount = value == null ? undefined : clamp(value, 0, limit)
  const stroke = clamp(thickness, 1, 24)
  const percent = amount == null ? 25 : (amount / limit) * 100
  return (
    <div
      {...props}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={amount}
      {...slot('circular-progress', 'f1-circle', className)}
      data-tone={tone}
      data-pending={amount == null || undefined}
      style={unstyled ? style : { width: diameter, height: diameter, ...style }}
    >
      <svg viewBox="0 0 100 100" aria-hidden fill="none" style={{ strokeWidth: stroke }}>
        <circle cx={50} cy={50} r={50 - stroke / 2} stroke={unstyled ? undefined : 'var(--f1-line)'} />
        <circle
          cx={50}
          cy={50}
          r={50 - stroke / 2}
          pathLength={100}
          stroke={unstyled ? 'currentColor' : 'var(--tone)'}
          strokeDasharray="100 100"
          strokeDashoffset={100 - percent}
          transform="rotate(-90 50 50)"
        />
      </svg>
      {amount != null && showValue && (
        <span style={unstyled ? undefined : { fontSize: diameter * 0.215 }}>{Math.round(percent)}%</span>
      )}
    </div>
  )
}
