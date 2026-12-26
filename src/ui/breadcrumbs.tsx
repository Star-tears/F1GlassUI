'use client'
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { createPart, useSlot, useLabels } from '../runtime.js'
import { ChevronRight } from '../icons.js'

export interface BreadcrumbsProps extends HTMLAttributes<HTMLElement> {
  items?: readonly { label: ReactNode; href?: string }[]
}
export const BreadcrumbList = /* @__PURE__ */ createPart('ol', 'breadcrumb-list')
export const BreadcrumbItem = /* @__PURE__ */ createPart('li', 'breadcrumb-item')
export const BreadcrumbLink = /* @__PURE__ */ createPart('a', 'breadcrumb-link')
export const BreadcrumbPage = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  function BreadcrumbPage(props, ref) {
    return <span ref={ref} aria-current="page" data-slot="breadcrumb-page" {...props} />
  },
)
export const BreadcrumbSeparator = forwardRef<HTMLLIElement, HTMLAttributes<HTMLLIElement>>(
  function BreadcrumbSeparator({ children = <ChevronRight aria-hidden />, ...props }, ref) {
    return (
      <li ref={ref} aria-hidden role="presentation" data-slot="breadcrumb-separator" {...props}>
        {children}
      </li>
    )
  },
)
export const Breadcrumbs = forwardRef<HTMLElement, BreadcrumbsProps>(function Breadcrumbs(
  { items, children, className, ...props },
  ref,
) {
  const slot = useSlot()
  const t = useLabels()
  return (
    <nav
      ref={ref}
      aria-label={t('页面路径', 'Breadcrumbs')}
      {...slot('breadcrumbs', 'f1-breadcrumbs', className)}
      {...props}
    >
      {items ? (
        <BreadcrumbList>
          {items.map((item, i) => (
            <BreadcrumbItem key={i}>
              {i > 0 && <ChevronRight aria-hidden />}
              {i === items.length - 1 ? (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              ) : item.href ? (
                <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
              ) : (
                item.label
              )}
            </BreadcrumbItem>
          ))}
        </BreadcrumbList>
      ) : (
        children
      )}
    </nav>
  )
})
