'use client'
import {
  createContext,
  useContext,
  forwardRef,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
} from 'react'
import { TooltipPrimitive as Primitive } from '../headless.js'
import {
  createPart,
  FloatingProvider,
  useFloating,
  type AnimatedOverlay,
  type FloatOptions,
  type FloatingProps,
} from '../runtime.js'

const InProvider = createContext(false)
export function TooltipProvider({
  children,
  delayDuration = 320,
  ...props
}: ComponentPropsWithoutRef<typeof Primitive.Provider>) {
  return (
    <InProvider.Provider value>
      <Primitive.Provider delayDuration={delayDuration} {...props}>
        {children}
      </Primitive.Provider>
    </InProvider.Provider>
  )
}
export type TooltipProps = AnimatedOverlay &
  FloatOptions & {
    delay?: number
    delayDuration?: number
    disableHoverableContent?: boolean
  } & ({ content: ReactNode; children: ReactElement } | { content?: never; children: ReactNode })
export function Tooltip({
  children,
  content,
  delay,
  delayDuration,
  animated = true,
  side,
  align,
  className,
  ...props
}: TooltipProps) {
  const provided = useContext(InProvider)
  const root = (
    <FloatingProvider value={animated}>
      <Primitive.Root delayDuration={delayDuration ?? delay} {...props}>
        {content === undefined ? (
          children
        ) : (
          <>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent side={side} align={align} className={className}>
              {content}
            </TooltipContent>
          </>
        )}
      </Primitive.Root>
    </FloatingProvider>
  )
  return provided ? root : <TooltipProvider>{root}</TooltipProvider>
}

export const TooltipTrigger = /* @__PURE__ */ createPart(Primitive.Trigger, 'tooltip-trigger')
export const TooltipPortal = Primitive.Portal
export const TooltipArrow = Primitive.Arrow
export type TooltipContentProps = ComponentPropsWithoutRef<typeof Primitive.Content> & FloatingProps
export const TooltipContent = forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent(
  { container, portalled = true, animated, className, style, ...props },
  ref,
) {
  const floating = useFloating(ref, 'tooltip-content', 'f1-tooltip', { className, style, animated })
  const content = <Primitive.Content sideOffset={8} collisionPadding={10} {...floating} {...props} />
  return portalled ? (
    <TooltipPortal container={container} forceMount={props.forceMount}>
      {content}
    </TooltipPortal>
  ) : (
    content
  )
})
