'use client'
import { useSlot, type Box } from '../runtime.js'
import { Children } from 'react'

export function AvatarGroup({ children, limit = 4, className, ...props }: Box & { limit?: number }) {
  const slot = useSlot()

  const all = Children.toArray(children),
    visible = all.slice(0, Math.max(0, limit))
  return (
    <div {...slot('avatar-group', 'f1-avatars', className)} {...props}>
      {visible}
      {all.length > visible.length && (
        <span {...slot('avatar', 'f1-avatar')}>+{all.length - visible.length}</span>
      )}
    </div>
  )
}
