'use client'
import { forwardRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { AvatarPrimitive as Primitive } from '../headless.js'
import { createPart, useSlot, type Size } from '../runtime.js'

export type AvatarProps = ComponentPropsWithoutRef<typeof Primitive.Root> & { size?: Size } & (
    | { name: string; src?: string; fallback?: ReactNode; children?: never }
    | { name?: string; children: ReactNode; src?: never; fallback?: never }
  )

export const AvatarImage = /* @__PURE__ */ createPart(Primitive.Image, 'avatar-image')
export const AvatarFallback = /* @__PURE__ */ createPart(Primitive.Fallback, 'avatar-fallback')
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, name, size = 'md', fallback, className, children, ...props },
  ref,
) {
  const slot = useSlot()
  const [broken, setBroken] = useState<string>()
  const initials = name
    ?.trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0])
    .join('')
    .toUpperCase()
  // Keep a server-rendered img for the original src/name preset.
  return (
    <Primitive.Root
      role={name ? 'img' : undefined}
      aria-label={name}
      {...slot('avatar', 'f1-avatar', className)}
      data-size={size}
      {...props}
      ref={ref}
    >
      {children !== undefined ? (
        children
      ) : src && broken !== src ? (
        <img data-slot="avatar-image" src={src} alt="" onError={() => setBroken(src)} />
      ) : (
        <AvatarFallback>{fallback ?? (initials || '?')}</AvatarFallback>
      )}
    </Primitive.Root>
  )
})
