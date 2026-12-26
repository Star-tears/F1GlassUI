'use client'
import { forwardRef } from 'react'
import { createPart, Slot, useLiquidGlass, useSlot, cx, type Box } from '../runtime.js'

export interface CardProps extends Box {
  material?: 'glass' | 'solid' | 'outline'
  cut?: boolean
  asChild?: boolean
}
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { className, material = 'glass', cut = true, asChild, ...props },
  ref,
) {
  const slot = useSlot()
  const Root = asChild ? Slot : 'div'
  return (
    <Root
      ref={useLiquidGlass(ref, material === 'glass' ? 'surface' : 'off')}
      {...slot('card', cx('f1-card', cut && 'f1-cut'), className)}
      data-material={material}
      {...props}
    />
  )
})

export const CardHeader = /* @__PURE__ */ createPart('div', 'card-header', 'f1-card-header')
export const CardTitle = /* @__PURE__ */ createPart('h3', 'card-title', 'f1-card-title f1-title')
export const CardDescription = /* @__PURE__ */ createPart('p', 'card-description', 'f1-card-description')
export const CardAction = /* @__PURE__ */ createPart('div', 'card-action', 'f1-card-action')
export const CardContent = /* @__PURE__ */ createPart('div', 'card-content', 'f1-card-content')
export const CardFooter = /* @__PURE__ */ createPart('div', 'card-footer', 'f1-card-footer')
