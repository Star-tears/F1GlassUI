'use client'
import {
  forwardRef,
  type ComponentPropsWithoutRef,
  useState,
  useRef,
  type ReactNode,
  useCallback,
  createContext,
  useContext,
  type ReactElement,
} from 'react'
import { X } from '../icons.js'
import { createPart, useSlot, useLabels, type Tone, useLayer, type Openable } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { ToastPrimitive as Notice } from '../headless.js'

interface Preset extends Openable {
  title: ReactNode
  description?: ReactNode
  tone?: Tone
  duration?: number
  action?: ReactElement
  actionLabel?: string
}
export type ToastProps =
  | Preset
  | (Omit<ComponentPropsWithoutRef<typeof Notice.Root>, 'title'> & { tone?: Tone; children: ReactNode })

export const ToastTitle = /* @__PURE__ */ createPart(Notice.Title, 'toast-title', 'f1-toast-title')
export const ToastDescription = /* @__PURE__ */ createPart(
  Notice.Description,
  'toast-description',
  'f1-toast-note',
)
export const ToastAction = /* @__PURE__ */ createPart(Notice.Action, 'toast-action')
export const ToastClose = /* @__PURE__ */ createPart(Notice.Close, 'toast-close')
export const ToastViewport = /* @__PURE__ */ createPart(
  Notice.Viewport,
  'toast-viewport',
  'f1-toast-shelf',
)

export const Toast = forwardRef<HTMLLIElement, ToastProps>(function Toast(props, ref) {
  const layer = useLayer()
  const slot = useSlot()
  if ('title' in props) return <ToastContent {...props} rootRef={ref} />
  const { className, tone = 'neutral', style, ...rest } = props
  return (
    <Notice.Root
      {...layer}
      {...slot('toast', 'f1-toast f1-cut', className)}
      ref={ref}
      data-tone={tone}
      style={{ ...layer.style, ...style }}
      {...rest}
    />
  )
})
function ToastContent({
  title,
  description,
  tone = 'neutral',
  action,
  actionLabel,
  onOpenChange,
  onRemoved,
  rootRef,
  ...props
}: Preset & { onRemoved?: () => void; rootRef?: React.ForwardedRef<HTMLLIElement> }) {
  const t = useLabels()
  // Let Radix keep the toast mounted through its exit. In reduced motion the
  // body detaches immediately. Neither path needs a separate queue timer.
  const remove = useRef<(() => void) | undefined>(undefined)
  const bodyRef = useCallback((body: HTMLDivElement | null) => {
    if (!body) remove.current?.()
  }, [])
  return (
    <Toast
      {...props}
      ref={rootRef}
      tone={tone}
      onOpenChange={(open) => {
        remove.current = open ? undefined : onRemoved
        onOpenChange?.(open)
      }}
    >
      <div ref={bodyRef}>
        <ToastTitle>{title}</ToastTitle>
        {description && <ToastDescription>{description}</ToastDescription>}
      </div>
      {action && (
        <ToastAction altText={actionLabel ?? t('操作', 'Action')} asChild>
          {action}
        </ToastAction>
      )}
      <ToastClose asChild>
        <IconButton label={t('关闭', 'Dismiss')} variant="ghost" size="sm">
          <X />
        </IconButton>
      </ToastClose>
    </Toast>
  )
}
type ToastData = Omit<Preset, keyof Openable>
type PushToast = (data: ToastData) => void
const ToastContext = createContext<PushToast | null>(null)
export function useToast() {
  const fn = useContext(ToastContext)
  if (!fn) throw new Error('useToast requires <ToastProvider>.')
  return fn
}
export function ToastProvider({
  children,
  duration = 4500,
  limit = 4,
  viewport,
}: {
  children: ReactNode
  duration?: number
  limit?: number
  viewport?: ReactNode
}) {
  const [queue, setQueue] = useState<(ToastData & { id: number })[]>([])
  const counter = useRef(0)
  const push = useCallback(
    (toast: ToastData) => {
      const item = { ...toast, id: ++counter.current }
      setQueue((old) => [...old, item].slice(-Math.max(1, limit)))
    },
    [limit],
  )
  const t = useLabels()
  return (
    <Notice.Provider duration={duration} label={t('通知', 'Notification')}>
      <ToastContext.Provider value={push}>
        {children}
        {queue.map(({ id, ...item }) => (
          <ToastContent
            key={id}
            {...item}
            onRemoved={() => setQueue((old) => old.filter((n) => n.id !== id))}
          />
        ))}
        {viewport === undefined ? (
          <ToastViewport label={t('通知 ({hotkey})', 'Notifications ({hotkey})')} />
        ) : (
          viewport
        )}
      </ToastContext.Provider>
    </Notice.Provider>
  )
}
