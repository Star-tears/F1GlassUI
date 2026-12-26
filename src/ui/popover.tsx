'use client'
import { forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from 'react'
import { PopoverPrimitive as Primitive } from '../headless.js'
import {
  createPart,
  FloatingProvider,
  useFloating,
  useLabels,
  useSlot,
  type AnimatedOverlay,
  type FloatOptions,
  type FloatingProps,
} from '../runtime.js'
import { X } from '../icons.js'
import { IconButton } from './icon-button.js'

export type PopoverProps = AnimatedOverlay & { modal?: boolean; children: ReactNode } & (
    (FloatOptions & { trigger: ReactElement; label: string; showClose?: boolean }) | { trigger?: never }
  )
export function Popover(props: PopoverProps) {
  const { animated = true, children, modal, open, defaultOpen, onOpenChange } = props
  const t = useLabels()
  const slot = useSlot()
  return (
    <FloatingProvider value={animated}>
      <Primitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange} modal={modal}>
        {'label' in props ? (
          <>
            <PopoverTrigger asChild>{props.trigger}</PopoverTrigger>
            <PopoverContent
              aria-label={props.label}
              side={props.side}
              align={props.align}
              className={props.className}
            >
              {props.showClose && (
                <PopoverClose asChild>
                  <IconButton
                    size="sm"
                    label={t('关闭', 'Close')}
                    variant="ghost"
                    {...slot('popover-dismiss', 'f1-pop-close')}
                  >
                    <X />
                  </IconButton>
                </PopoverClose>
              )}
              {children}
            </PopoverContent>
          </>
        ) : (
          children
        )}
      </Primitive.Root>
    </FloatingProvider>
  )
}

export const PopoverTrigger = /* @__PURE__ */ createPart(Primitive.Trigger, 'popover-trigger')
export const PopoverAnchor = /* @__PURE__ */ createPart(Primitive.Anchor, 'popover-anchor')
export const PopoverClose = /* @__PURE__ */ createPart(Primitive.Close, 'popover-close')
export const PopoverTitle = /* @__PURE__ */ createPart(Primitive.Title, 'popover-title', 'f1-title')
export const PopoverDescription = /* @__PURE__ */ createPart(
  Primitive.Description,
  'popover-description',
  'f1-modal-description',
)
export const PopoverPortal = Primitive.Portal
export const PopoverArrow = Primitive.Arrow
export type PopoverContentProps = ComponentPropsWithoutRef<typeof Primitive.Content> & FloatingProps
export const PopoverContent = forwardRef<HTMLDivElement, PopoverContentProps>(function PopoverContent(
  { container, portalled = true, className, style, animated, ...props },
  ref,
) {
  const floating = useFloating(ref, 'popover-content', 'f1-menu f1-cut f1-popover', {
    className,
    style,
    animated,
  })
  const content = <Primitive.Content sideOffset={8} collisionPadding={12} {...floating} {...props} />
  return portalled ? (
    <PopoverPortal container={container} forceMount={props.forceMount}>
      {content}
    </PopoverPortal>
  ) : (
    content
  )
})
