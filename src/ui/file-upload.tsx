'use client'
import { forwardRef, useState, type ReactNode } from 'react'
import { useSlot, type NativeInput } from '../runtime.js'
import { UploadCloud } from '../icons.js'

export interface FileUploadProps extends Omit<NativeInput, 'type' | 'value' | 'defaultValue'> {
  label: string
  hint?: ReactNode
  onFiles?: (files: File[]) => void
}
export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(
  { label, hint, className, onFiles, onChange, ...props },
  ref,
) {
  const slot = useSlot()

  const [names, setNames] = useState<string[]>([])
  return (
    <label {...slot('file-upload', 'f1-upload', className)} data-disabled={props.disabled || undefined}>
      <input
        {...props}
        type="file"
        ref={ref}
        aria-label={label}
        onChange={(e) => {
          const files = Array.from(e.currentTarget.files ?? [])
          setNames(files.map((f) => f.name))
          onChange?.(e)
          onFiles?.(files)
        }}
      />
      <UploadCloud aria-hidden />
      <strong>{label}</strong>
      <span aria-live="polite">{names.length ? names.join(', ') : hint}</span>
    </label>
  )
})
