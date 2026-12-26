'use client'
import {
  createContext,
  useContext,
  type ReactNode,
  type CSSProperties,
  type ForwardedRef,
  type HTMLAttributes,
} from 'react'
import { useComposedRefs } from '@radix-ui/react-compose-refs'
import { prepareFloatingLayer, useLayer, useMenuFocus, useSlot } from './core.js'
import { useLiquidGlass } from './liquid.js'

const Animation = createContext(true)
const Focus = createContext<ReturnType<typeof useMenuFocus> | null>(null)
export const FloatingProvider = Animation.Provider

/** Each menu owns its input modality, even when its content lives in a portal. */
export function MenuProvider({
  animated = true,
  children,
}: {
  animated?: boolean
  children?: ReactNode
}) {
  const focus = useMenuFocus()
  return (
    <FloatingProvider value={animated}>
      <Focus.Provider value={focus}>{children}</Focus.Provider>
    </FloatingProvider>
  )
}

export function useMenuTrigger({
  onPointerDownCapture,
  onKeyDownCapture,
}: HTMLAttributes<HTMLButtonElement>) {
  const focus = useContext(Focus)?.trigger
  return {
    onPointerDownCapture(event) {
      onPointerDownCapture?.(event)
      if (!event.defaultPrevented) focus?.onPointerDownCapture()
    },
    onKeyDownCapture(event) {
      onKeyDownCapture?.(event)
      if (!event.defaultPrevented) focus?.onKeyDownCapture(event)
    },
  } satisfies HTMLAttributes<HTMLButtonElement>
}

export function useMenuContent({
  onPointerMoveCapture,
  onKeyDownCapture,
}: HTMLAttributes<HTMLDivElement>) {
  const focus = useContext(Focus)?.content
  return {
    'data-f1-pointer': focus?.['data-f1-pointer'],
    onPointerMoveCapture(event) {
      onPointerMoveCapture?.(event)
      if (!event.defaultPrevented) focus?.onPointerMoveCapture?.()
    },
    onKeyDownCapture(event) {
      onKeyDownCapture?.(event)
      if (!event.defaultPrevented) focus?.onKeyDownCapture(event)
    },
  } satisfies HTMLAttributes<HTMLDivElement> & { 'data-f1-pointer'?: boolean }
}

export type FloatingProps = {
  animated?: boolean
  portalled?: boolean
  container?: Element | DocumentFragment | null
}

export function useFloating(
  ref: ForwardedRef<HTMLDivElement>,
  name: string,
  classes: string,
  { className, style, animated }: { className?: string; style?: CSSProperties; animated?: boolean },
) {
  const slot = useSlot()
  const layer = useLayer()
  const mergedStyle: CSSProperties = { ...layer.style, ...style }
  const motion = useContext(Animation)
  const composed = useComposedRefs(ref, prepareFloatingLayer)
  const optical = useLiquidGlass(composed, name === 'tooltip-content' ? 'off' : 'surface')
  return {
    ...layer,
    ...slot(name, classes, className),
    ref: optical,
    style: mergedStyle,
    'data-animated': animated ?? motion,
  }
}
