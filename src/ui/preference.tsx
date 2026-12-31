'use client'
import { forwardRef, type ReactNode } from 'react'
import { createPart, useSlot, type Box, type ControlShape } from '../runtime.js'

export interface PreferenceProps extends Box {
  shape?: ControlShape
  icon?: ReactNode
  label?: ReactNode
  description?: ReactNode
}
export const PreferenceIcon = /* @__PURE__ */ createPart('div', 'preference-icon', 'f1-pref-icon')
export const PreferenceLabel = /* @__PURE__ */ createPart('div', 'preference-label', 'f1-pref-label')
export const PreferenceControl = /* @__PURE__ */ createPart(
  'div',
  'preference-control',
  'f1-pref-control',
)
export const PreferenceDescription = /* @__PURE__ */ createPart(
  'div',
  'preference-description',
  'f1-pref-note',
)
export const Preference = forwardRef<HTMLDivElement, PreferenceProps>(function Preference(
  { icon, label, description, shape, className, children, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <div {...slot('preference', 'f1-preference', className)} data-shape={shape} {...props} ref={ref}>
      {icon && <PreferenceIcon aria-hidden>{icon}</PreferenceIcon>}
      {label === undefined ? (
        children
      ) : (
        <>
          <PreferenceLabel>{label}</PreferenceLabel>
          <PreferenceControl>{children}</PreferenceControl>
        </>
      )}
      {description && <PreferenceDescription>{description}</PreferenceDescription>}
    </div>
  )
})
