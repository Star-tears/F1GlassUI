'use client'
import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { createPart, useSlot, useLabels, Slot } from '../runtime.js'
import { Avatar } from './avatar.js'
import { Assistant, Profile } from '../icons.js'

export type MessageRole = 'user' | 'assistant' | 'system' | 'tool'
export interface MessageProps extends HTMLAttributes<HTMLElement> {
  from: MessageRole
  name?: string
  avatar?: ReactNode
  time?: string
  actions?: ReactNode
  /** Render your own complete message layout on a single element. */
  asChild?: boolean
}
export const MessageContent = /* @__PURE__ */ createPart('div', 'message-content', 'f1-message-main')
export const MessageHeader = /* @__PURE__ */ createPart('div', 'message-header', 'f1-byline')
export const MessageBody = /* @__PURE__ */ createPart('div', 'message-body', 'f1-message-body')
export const Message = forwardRef<HTMLElement, MessageProps>(function Message(
  { from, name, avatar, time, actions, className, children, asChild, ...props },
  ref,
) {
  const slot = useSlot()
  const t = useLabels()
  const who =
    name ??
    {
      user: t('你', 'You'),
      assistant: t('助手', 'Assistant'),
      system: t('系统', 'System'),
      tool: t('工具', 'Tool'),
    }[from]
  const Root = asChild ? Slot : 'article'
  return (
    <Root ref={ref} {...slot('message', 'f1-message', className)} data-from={from} {...props}>
      {asChild ? (
        children
      ) : (
        <>
          {avatar ?? (
            <Avatar
              size="sm"
              name={who}
              fallback={from === 'user' ? <Profile aria-hidden /> : <Assistant aria-hidden />}
            />
          )}
          <MessageContent>
            <MessageHeader>
              <strong>{who}</strong>
              {time && <span>{time}</span>}
            </MessageHeader>
            <MessageBody>{children}</MessageBody>
            {actions}
          </MessageContent>
        </>
      )}
    </Root>
  )
})
