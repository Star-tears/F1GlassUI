'use client'
import { createContext, forwardRef, useContext, type HTMLAttributes } from 'react'
import { ProgressPrimitive as Primitive } from '../headless.js'
import { createPart, useSlot, useF1, clamp, percent, type Tone, type Box } from '../runtime.js'

const Completion = createContext<number | undefined>(undefined)
export interface ProgressProps extends Box {
  label: string
  value?: number
  max?: number
  showValue?: boolean
  tone?: Tone
}
export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { label, value, max = 100, showValue = false, tone = 'accent', className, children, ...props },
  ref,
) {
  const slot = useSlot()
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const amount = value == null ? undefined : clamp(value, 0, limit)
  return (
    <Completion.Provider value={amount == null ? undefined : percent(amount, limit)}>
      <Primitive.Root
        ref={ref}
        aria-label={label}
        value={amount ?? null}
        max={limit}
        data-tone={tone}
        {...slot('progress', 'f1-progress', className)}
        {...props}
      >
        {children === undefined ? (
          <>
            <ProgressTrack>
              <ProgressIndicator />
            </ProgressTrack>
            {showValue && <ProgressValue />}
          </>
        ) : (
          children
        )}
      </Primitive.Root>
    </Completion.Provider>
  )
})
export const ProgressTrack = /* @__PURE__ */ createPart('div', 'progress-track', 'f1-track')
export const ProgressIndicator = forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof Primitive.Indicator>
>(function ProgressIndicator({ className, style, ...props }, ref) {
  const completion = useContext(Completion)
  const slot = useSlot()
  const { unstyled } = useF1()
  return (
    <Primitive.Indicator
      ref={ref}
      {...slot('progress-indicator', 'f1-fill', className)}
      data-pending={completion == null || undefined}
      style={unstyled ? style : { width: completion == null ? '36%' : completion + '%', ...style }}
      {...props}
    />
  )
})
export const ProgressValue = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  function ProgressValue({ className, children, ...props }, ref) {
    const completion = useContext(Completion)
    const slot = useSlot()
    if (completion == null && children === undefined) return null
    return (
      <span ref={ref} {...slot('progress-value', 'f1-progress-value', className)} {...props}>
        {children ?? (
          <>
            {Math.round(completion ?? 0)}
            <small>%</small>
          </>
        )}
      </span>
    )
  },
)
