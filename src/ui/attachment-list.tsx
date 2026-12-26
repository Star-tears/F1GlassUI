'use client'
import { X, FileText } from '../icons.js'
import { useSlot, useLabels } from '../runtime.js'
import { IconButton } from './icon-button.js'

export interface Attachment {
  name: string
  size?: number
}
export interface AttachmentListProps {
  files: readonly Attachment[]
  onRemove?: (index: number) => void
  className?: string
}
export function AttachmentList({ files, onRemove, className }: AttachmentListProps) {
  const slot = useSlot()

  const t = useLabels()
  return (
    <ul {...slot('attachment-list', 'f1-files', className)}>
      {files.map((file, i) => (
        <li key={i}>
          <FileText aria-hidden size={16} />
          <span>{file.name}</span>
          {file.size != null && (
            <small>{file.size < 1024 ? file.size + ' B' : (file.size / 1024).toFixed(1) + ' KB'}</small>
          )}
          {onRemove && (
            <IconButton
              label={t('移除 ', 'Remove ') + file.name}
              size="sm"
              variant="ghost"
              onClick={() => onRemove(i)}
            >
              <X />
            </IconButton>
          )}
        </li>
      ))}
    </ul>
  )
}
