'use client'
import { forwardRef, type ReactNode } from 'react'
import { createPart, useSlot, type Box } from '../runtime.js'
import { Inbox } from '../icons.js'

export interface EmptyStateProps extends Omit<Box, 'title'> {
  title?: ReactNode
  icon?: ReactNode
  action?: ReactNode
}
export const EmptyStateTitle = /* @__PURE__ */ createPart('strong', 'empty-state-title')
export const EmptyStateDescription = /* @__PURE__ */ createPart('div', 'empty-state-description')
export const EmptyStateAction = /* @__PURE__ */ createPart('div', 'empty-state-action')
export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, icon, children, action, className, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <div ref={ref} {...slot('empty-state', 'f1-empty', className)} {...props}>
      {icon === undefined && title !== undefined ? <Inbox aria-hidden /> : icon}
      {title !== undefined ? (
        <>
          <EmptyStateTitle>{title}</EmptyStateTitle>
          {children && <EmptyStateDescription>{children}</EmptyStateDescription>}
        </>
      ) : (
        children
      )}
      {action}
    </div>
  )
})
