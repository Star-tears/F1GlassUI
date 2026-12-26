'use client'
import { useState, useRef, useEffect, type ReactNode, type ImgHTMLAttributes } from 'react'
import { useSlot, useF1, cx } from '../runtime.js'
import { ImageOff } from '../icons.js'

export interface ImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'alt' | 'src'> {
  src: string
  alt: string
  fallback?: ReactNode
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'
  cut?: boolean
}
export function Image({
  src,
  alt,
  className,
  fit = 'cover',
  fallback,
  cut = true,
  width,
  height,
  style,
  onError,
  onLoad,
  ...props
}: ImageProps) {
  const slot = useSlot()
  const { unstyled } = useF1()

  const [result, set] = useState<{ src: string; failed: boolean }>()
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (image.current?.complete) set({ src, failed: !image.current.naturalWidth })
  }, [src])
  const failed = result?.src === src && result.failed
  return (
    <span
      {...slot('image', cx('f1-image', cut && 'f1-cut'), className)}
      style={{ width, height, ...style }}
      data-error={failed || undefined}
    >
      {failed ? (
        <span role={alt ? 'img' : undefined} aria-label={alt || undefined}>
          {fallback ?? <ImageOff aria-hidden />}
        </span>
      ) : (
        <img
          ref={image}
          key={src}
          src={src}
          alt={alt}
          width={width}
          height={height}
          style={unstyled ? undefined : { objectFit: fit }}
          decoding="async"
          {...props}
          onLoad={(e) => {
            set({ src, failed: false })
            onLoad?.(e)
          }}
          onError={(e) => {
            set({ src, failed: true })
            onError?.(e)
          }}
        />
      )}
    </span>
  )
}
