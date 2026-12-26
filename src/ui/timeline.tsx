'use client'
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { createPart, useSlot } from '../runtime.js'

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  items?: readonly { title: ReactNode; description?: ReactNode; time?: ReactNode }[]
}

export const TimelineItem = /* @__PURE__ */ createPart('li', 'timeline-item')
export const TimelineTime = /* @__PURE__ */ createPart('small', 'timeline-time')
export const TimelineTitle = /* @__PURE__ */ createPart('strong', 'timeline-title')
export const TimelineDescription = /* @__PURE__ */ createPart('div', 'timeline-description')
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { items, children, className, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <ol ref={ref} {...slot('timeline', 'f1-timeline', className)} {...props}>
      {items
        ? items.map((item, index) => (
            <TimelineItem key={index}>
              <TimelineTime>{item.time}</TimelineTime>
              <TimelineTitle>{item.title}</TimelineTitle>
              {item.description}
            </TimelineItem>
          ))
        : children}
    </ol>
  )
})
