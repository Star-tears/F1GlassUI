'use client'
import {
  createContext,
  forwardRef,
  useContext,
  useRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
  type CSSProperties,
  type ReactElement,
  type RefObject,
} from 'react'
import { DialogPrimitive as Primitive } from '../headless.js'
import {
  createPart,
  cx,
  useLiquidGlass,
  useSlot,
  useLabels,
  useLayer,
  type AnimatedOverlay,
} from '../runtime.js'
import { X } from '../icons.js'
import { IconButton } from './icon-button.js'

type LayerSettings = Required<Pick<DialogProps, 'variant' | 'animated' | 'dismissOnOutside'>> &
  Pick<DialogProps, 'className' | 'style' | 'initialFocus'>
const Settings = createContext<LayerSettings>({
  variant: 'dialog',
  animated: true,
  dismissOnOutside: true,
})
export interface DialogProps extends AnimatedOverlay {
  modal?: boolean
  children?: ReactNode
  dismissOnOutside?: boolean
  variant?: 'dialog' | 'drawer'
  /** Pass a title to use the preset layout. Otherwise compose the parts as children. */
  title?: ReactNode
  trigger?: ReactElement
  description?: ReactNode
  code?: ReactNode
  footer?: ReactNode
  className?: string
  style?: CSSProperties
  closeLabel?: string
  initialFocus?: RefObject<HTMLElement | null>
}

export function Dialog({
  variant = 'dialog',
  trigger,
  title,
  description,
  code,
  footer,
  children,
  className,
  style,
  closeLabel,
  dismissOnOutside = true,
  animated = true,
  initialFocus,
  ...props
}: DialogProps) {
  const slot = useSlot()
  const t = useLabels()
  return (
    <Settings.Provider value={{ variant, animated, dismissOnOutside, className, style, initialFocus }}>
      <Primitive.Root {...props}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        {title === undefined ? (
          children
        ) : (
          <DialogContent {...(!description ? { 'aria-describedby': undefined } : {})}>
            <div {...slot(variant + '-heading', 'f1-modal-head')}>
              <div>
                {code && <div {...slot(variant + '-code', 'f1-code-label')}>{code}</div>}
                <DialogTitle>{title}</DialogTitle>
                {description && <DialogDescription>{description}</DialogDescription>}
              </div>
              <DialogClose asChild>
                <IconButton label={closeLabel ?? t('关闭', 'Close')} size="sm">
                  <X />
                </IconButton>
              </DialogClose>
            </div>
            <DialogBody>{children}</DialogBody>
            {footer && <DialogFooter>{footer}</DialogFooter>}
          </DialogContent>
        )}
      </Primitive.Root>
    </Settings.Provider>
  )
}

export const DialogTrigger = /* @__PURE__ */ createPart(Primitive.Trigger, 'dialog-trigger')
export const DialogClose = /* @__PURE__ */ createPart(Primitive.Close, 'dialog-close')
export const DialogHeader = /* @__PURE__ */ createPart('div', 'dialog-header', 'f1-dialog-header')
export const DialogTitle = /* @__PURE__ */ createPart(Primitive.Title, 'dialog-title', 'f1-title')
export const DialogDescription = /* @__PURE__ */ createPart(
  Primitive.Description,
  'dialog-description',
  'f1-modal-description',
)
export const DialogBody = /* @__PURE__ */ createPart('div', 'dialog-body', 'f1-modal-body')
export const DialogFooter = /* @__PURE__ */ createPart('div', 'dialog-footer', 'f1-modal-footer')
export const DialogPortal = Primitive.Portal

export type DialogOverlayProps = ComponentPropsWithoutRef<typeof Primitive.Overlay> & {
  animated?: boolean
}
export const DialogOverlay = forwardRef<HTMLDivElement, DialogOverlayProps>(function DialogOverlay(
  { className, style, animated, ...props },
  ref,
) {
  const settings = useContext(Settings)
  const layer = useLayer()
  const slot = useSlot()
  return (
    <Primitive.Overlay
      {...layer}
      {...slot(settings.variant + '-overlay', 'f1-backdrop', className)}
      data-kind={settings.variant}
      data-animated={animated ?? settings.animated}
      style={{ ...layer.style, ...style }}
      {...props}
      ref={ref}
    />
  )
})

export type DialogContentProps = ComponentPropsWithoutRef<typeof Primitive.Content> & {
  animated?: boolean
  initialFocus?: RefObject<HTMLElement | null>
  dismissOnOutside?: boolean
  /** Set false when providing your own portal and overlay. */
  portalled?: boolean
  container?: ComponentPropsWithoutRef<typeof Primitive.Portal>['container']
  overlay?: ReactNode
}
export const DialogContent = forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(
  {
    className,
    style,
    portalled = true,
    container,
    overlay,
    animated,
    initialFocus,
    dismissOnOutside,
    onInteractOutside,
    onOpenAutoFocus,
    onCloseAutoFocus,
    ...props
  },
  ref,
) {
  const settings = useContext(Settings)
  const kind = settings.variant
  const motion = animated ?? settings.animated
  const focusTarget = initialFocus ?? settings.initialFocus
  const layer = useLayer()
  const slot = useSlot()
  const restore = useRef<HTMLElement | null>(null)
  const content = (
    <Primitive.Content
      {...layer}
      {...slot(
        kind + '-content',
        kind === 'drawer' ? 'f1-modal f1-drawer' : 'f1-modal f1-dialog f1-cut',
        cx(settings.className, className) || undefined,
      )}
      data-animated={motion}
      style={{ ...layer.style, ...settings.style, ...style }}
      {...props}
      ref={useLiquidGlass(ref)}
      onInteractOutside={(event) => {
        onInteractOutside?.(event)
        if (!(dismissOnOutside ?? settings.dismissOnOutside)) event.preventDefault()
      }}
      onOpenAutoFocus={(event) => {
        const active = document.activeElement
        restore.current = active instanceof HTMLElement ? active : null
        onOpenAutoFocus?.(event)
        if (!event.defaultPrevented && focusTarget?.current) {
          event.preventDefault()
          focusTarget.current.focus({ preventScroll: true })
        }
      }}
      onCloseAutoFocus={(event) => {
        onCloseAutoFocus?.(event)
        if (event.defaultPrevented) return
        // A navigation destination or another layer may have taken focus during exit.
        if (document.activeElement && document.activeElement !== document.body) {
          event.preventDefault()
        } else if (restore.current?.isConnected && restore.current !== document.body) {
          event.preventDefault()
          restore.current.focus({ preventScroll: true })
        }
      }}
    />
  )
  if (!portalled) return content
  return (
    <DialogPortal container={container} forceMount={props.forceMount}>
      {overlay === undefined ? <DialogOverlay animated={motion} /> : overlay}
      {content}
    </DialogPortal>
  )
})
