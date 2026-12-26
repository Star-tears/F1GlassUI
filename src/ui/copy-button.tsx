'use client'
import { forwardRef, useState, useRef, useEffect } from 'react'
import { Check, Copy, X } from '../icons.js'
import { Slottable, useSlot, useLabels } from '../runtime.js'
import { type IconButtonProps, IconButton } from './icon-button.js'

export interface CopyButtonProps extends Omit<IconButtonProps, 'label' | 'onCopy'> {
  text: string
  label?: string
  onCopy?: (ok: boolean) => void
}
export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  { text, label, onClick, onCopy, children, ...props },
  ref,
) {
  const slot = useSlot()

  const t = useLabels()
  const [result, setResult] = useState<'idle' | 'copied' | 'error'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const caption =
    result === 'idle'
      ? label || t('复制', 'Copy')
      : result === 'copied'
        ? t('已复制', 'Copied')
        : t('复制失败，请手动选择文本', 'Copy failed. Select the text manually.')
  const Icon = result === 'idle' ? Copy : result === 'copied' ? Check : X
  return (
    <IconButton
      data-slot="copy-button"
      ref={ref}
      size="sm"
      variant="ghost"
      label={caption}
      title={caption}
      onClick={async (e) => {
        onClick?.(e)
        if (e.defaultPrevented) return
        let ok = false
        try {
          await navigator.clipboard.writeText(text)
          ok = true
        } catch {
          /* Clipboard permission denied */
        }
        setResult(ok ? 'copied' : 'error')
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setResult('idle'), 2200)
        onCopy?.(ok)
      }}
      {...props}
    >
      <Icon aria-hidden />
      <span role="status" {...slot('sr', 'f1-sr')}>
        {result === 'idle' ? '' : caption}
      </span>
      <Slottable>{children}</Slottable>
    </IconButton>
  )
})
