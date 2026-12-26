'use client'
import { forwardRef, type ReactNode } from 'react'
import { createPart, useSlot } from '../runtime.js'
import { type CardProps, Card } from './card.js'

export interface PanelProps extends Omit<CardProps, 'title' | 'asChild'> {
  title?: ReactNode
  code?: ReactNode
  action?: ReactNode
  footer?: ReactNode
}

export const PanelHeader = /* @__PURE__ */ createPart('div', 'panel-header', 'f1-panel-head')
export const PanelCode = /* @__PURE__ */ createPart('div', 'panel-code', 'f1-code-label')
export const PanelTitle = /* @__PURE__ */ createPart('div', 'panel-title', 'f1-title')
export const PanelContent = /* @__PURE__ */ createPart('div', 'panel-content')
export const PanelFooter = /* @__PURE__ */ createPart('div', 'panel-footer', 'f1-panel-footer')
export const Panel = forwardRef<HTMLDivElement, PanelProps>(function Panel(
  { title, code, action, footer, children, className, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <Card {...slot('panel', 'f1-panel', className)} ref={ref} {...props}>
      {(title !== undefined || code || action) && (
        <PanelHeader>
          <div>
            {code && <PanelCode>{code}</PanelCode>}
            <PanelTitle>{title}</PanelTitle>
          </div>
          {action}
        </PanelHeader>
      )}
      {children}
      {footer && <PanelFooter>{footer}</PanelFooter>}
    </Card>
  )
})
