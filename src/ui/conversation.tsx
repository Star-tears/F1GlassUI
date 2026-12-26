'use client'
import { useRef, useEffect, type HTMLAttributes } from 'react'
import { useSlot, useLabels } from '../runtime.js'

export interface ConversationProps extends HTMLAttributes<HTMLDivElement> {
  label?: string
  follow?: boolean
}
export function Conversation({
  label,
  children,
  follow = true,
  className,
  onScroll,
  ...props
}: ConversationProps) {
  const slot = useSlot()

  const ref = useRef<HTMLDivElement>(null),
    nearEnd = useRef(true),
    t = useLabels()
  useEffect(() => {
    const node = ref.current
    if (!node || !follow) return
    const scroll = () => {
      if (nearEnd.current) node.scrollTop = node.scrollHeight
    }
    scroll()
    const observer = new MutationObserver(scroll)
    observer.observe(node, { childList: true, subtree: true, characterData: true })
    return () => observer.disconnect()
  }, [follow])
  return (
    <div
      ref={ref}
      role="log"
      aria-label={label ?? t('对话', 'Conversation')}
      aria-live="polite"
      tabIndex={0}
      {...slot('conversation', 'f1-conversation', className)}
      onScroll={(e) => {
        const n = e.currentTarget
        nearEnd.current = n.scrollHeight - n.clientHeight - n.scrollTop < 44
        onScroll?.(e)
      }}
      {...props}
    >
      {children}
    </div>
  )
}
