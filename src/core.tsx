'use client'
import {
  createContext,
  forwardRef,
  createElement,
  type ElementType,
  type ComponentPropsWithoutRef,
  type ComponentRef,
  useContext,
  useState,
  useMemo,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

import { Slot } from '@radix-ui/react-slot'

export type Theme = 'light' | 'dark'
export type GlassMode = 'liquid' | 'frosted' | 'solid'
export type Locale = 'zh' | 'en'
export type Size = 'sm' | 'md' | 'lg'
/** Choose slanted outer edges or a continuous rectangular frame with angled details inside. */
export type ControlShape = 'skew' | 'rect'
export type Tone = 'neutral' | 'accent' | 'positive' | 'negative' | 'info' | 'warning'
export type Tokens = CSSProperties & { [K in `--f1-${string}`]?: string | number }
export type Choice = { value: string; label: ReactNode; disabled?: boolean; icon?: ReactNode }
export type Selection<T> = { value?: T; defaultValue?: T; onValueChange?: (value: T) => void }
type Preferences = {
  glass: GlassMode
  theme?: Theme
  locale: Locale
  tokens?: Tokens
  unstyled: boolean
}
const F1Context = createContext<Preferences>({ locale: 'en', glass: 'liquid', unstyled: false })
export const useF1 = () => useContext(F1Context)
/** Remove the F1 skin from a subtree, including portalled layers, without adding a DOM node. */
export function Headless({ children }: { children?: ReactNode }) {
  const base = useF1()
  const value = useMemo(() => (base.unstyled ? base : { ...base, unstyled: true }), [base])
  return <F1Context.Provider value={value}>{children}</F1Context.Provider>
}

export interface F1ProviderProps extends HTMLAttributes<HTMLDivElement> {
  unstyled?: boolean
  asChild?: boolean
  theme?: Theme
  glass?: GlassMode
  locale?: Locale
  tokens?: Tokens
}
/** Scope theme and text to one subtree, including its portalled content. */
export const F1Provider = forwardRef<HTMLDivElement, F1ProviderProps>(function F1Provider(
  { unstyled, asChild, theme, glass, locale, tokens, style, className, children, ...props },
  ref,
) {
  const Root = asChild ? Slot : 'div'
  const parent = useF1()
  const value = useMemo(
    () => ({
      unstyled: unstyled ?? parent.unstyled,
      theme: theme ?? parent.theme,
      glass: glass ?? parent.glass,
      locale: locale ?? parent.locale,
      tokens: { ...parent.tokens, ...tokens },
    }),
    [parent, theme, locale, tokens, glass, unstyled],
  )
  return (
    <F1Context.Provider value={value}>
      <Root
        ref={ref}
        data-slot="provider"
        className={value.unstyled ? className : cx('f1-scope', className)}
        data-f1-theme={value.unstyled ? undefined : value.theme}
        data-f1-glass={value.unstyled ? undefined : value.glass}
        lang={value.locale === 'zh' ? 'zh-CN' : 'en'}
        style={value.unstyled ? style : { ...value.tokens, ...style }}
        {...props}
      >
        {children}
      </Root>
    </F1Context.Provider>
  )
})
export function useLayer() {
  const { theme, locale, tokens, glass, unstyled } = useF1()
  return {
    'data-f1-theme': unstyled ? undefined : theme,
    'data-f1-glass': unstyled ? undefined : glass,
    lang: locale === 'zh' ? 'zh-CN' : 'en',
    style: unstyled ? undefined : tokens,
  }
}
// Popper may flip the requested side after measuring the hidden portal.
// Resolve the folded outline against that placement before starting to open.
export function prepareFloatingLayer(node: HTMLDivElement | null) {
  if (!node || !node.dataset.f1Glass || node.dataset.animated !== 'true' || node.dataset.f1Placed) return
  const win = node.ownerDocument.defaultView
  if (!win?.requestAnimationFrame || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  node.dataset.f1Placed = 'pending'
  win.requestAnimationFrame(() => {
    if (!node.isConnected) return
    void win.getComputedStyle(node).clipPath
    node.dataset.f1Placed = 'true'
  })
}
// Radix moves DOM focus as the pointer crosses an option. Track how this
// menu is being navigated so pointer highlights don't flash a keyboard ring.
export function useMenuFocus() {
  const [pointer, setPointer] = useState(false)
  const point = () => setPointer(true)
  const key = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' && event.key !== 'Tab') setPointer(false)
  }
  return {
    trigger: { onPointerDownCapture: point, onKeyDownCapture: key },
    content: {
      'data-f1-pointer': pointer || undefined,
      onPointerMoveCapture: pointer ? undefined : point,
      onKeyDownCapture: key,
    },
  }
}
export function useLabels() {
  const { locale } = useF1()
  return (zh: string, en: string) => (locale === 'zh' ? zh : en)
}
export const cx = (...parts: Array<string | undefined | null | false>) => parts.filter(Boolean).join(' ')
export function useValue<T>(value: T | undefined, fallback: T, onChange?: (next: T) => void) {
  const [internal, setInternal] = useState<T>(fallback)
  const current = value === undefined ? internal : value
  function update(next: T) {
    if (value === undefined) setInternal(next)
    if (!Object.is(current, next)) onChange?.(next)
  }
  return [current, update] as const
}
export const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(n) ? n : min))
export const percent = (value: number, max: number) => (max > 0 ? clamp((value / max) * 100, 0, 100) : 0)
export const pad = (n: number) => String(n).padStart(2, '0')

// Keep application classes even when the built-in skin is disabled.
function slot(name: string, defaults?: string, className?: string) {
  return { 'data-slot': name, className: cx(defaults, className) || undefined }
}
function bareSlot(name: string, _defaults?: string, className?: string) {
  return { 'data-slot': name, className }
}
export function useSlot() {
  return useF1().unstyled ? bareSlot : slot
}

/** Small DOM parts and Radix primitives share the same slot, class and ref contract. */
export function createPart<T extends ElementType>(base: T, name: string, classes?: string) {
  type Props = ComponentPropsWithoutRef<T> & { asChild?: boolean }
  const Part = forwardRef<ComponentRef<T>, Props>(function Part({ asChild, className, ...props }, ref) {
    const slot = useSlot()
    const native = typeof base === 'string'
    const Component = (native && asChild ? Slot : base) as ElementType
    return createElement(Component, {
      ...slot(name, classes, className),
      ...(!native && { asChild }),
      ...props,
      ref,
    })
  })
  Part.displayName = name
  return Part
}
