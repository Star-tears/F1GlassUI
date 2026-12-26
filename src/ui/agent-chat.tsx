'use client'
import { forwardRef, Fragment, type ReactNode, type HTMLAttributes } from 'react'
import {
  AgentChatProvider,
  useAgentChatContext,
  useSlot,
  useLabels,
  type ChatTurn,
  type AgentTransport,
} from '../runtime.js'
import { Reset } from '../icons.js'
import { Button } from './button.js'
import { Alert } from './alert.js'
import { Conversation, type ConversationProps } from './conversation.js'
import { Message } from './message.js'
import { MessageActions } from './message-actions.js'
import { PromptInput, type PromptInputProps } from './prompt-input.js'
import { AgentStatus } from './agent-status.js'

export {
  AgentChatProvider,
  useAgentChatContext,
  useAgentChat,
  type AgentChatState,
  type AgentTransport,
  type ChatTurn,
} from '../runtime.js'

export interface AgentChatProps extends HTMLAttributes<HTMLDivElement> {
  transport: AgentTransport
  initial?: readonly ChatTurn[]
  name?: string
  placeholder?: string
  empty?: ReactNode
}
export const AgentChat = forwardRef<HTMLDivElement, AgentChatProps>(function AgentChat(
  { transport, initial, name, placeholder, className, empty, children, ...props },
  ref,
) {
  const slot = useSlot()
  return (
    <AgentChatProvider transport={transport} initial={initial}>
      <div {...slot('agent-chat', 'f1-chat', className)} {...props} ref={ref}>
        {children === undefined ? (
          <>
            <AgentChatMessages name={name} empty={empty} />
            <AgentChatStatus />
            <AgentChatPrompt placeholder={placeholder} />
          </>
        ) : (
          children
        )}
      </div>
    </AgentChatProvider>
  )
})

export interface AgentChatMessagesProps extends Omit<ConversationProps, 'children'> {
  name?: string
  empty?: ReactNode
  children?: (message: ChatTurn, index: number) => ReactNode
}
export function AgentChatMessages({ name, empty, children, ...props }: AgentChatMessagesProps) {
  const { messages, running } = useAgentChatContext()
  return (
    <Conversation data-slot="agent-chat-messages" {...props}>
      {!messages.length && empty}
      {messages.map((message, index) => (
        <Fragment key={message.id}>
          {children
            ? children(message, index)
            : message.text && (
                <Message
                  from={message.role}
                  name={message.role === 'assistant' ? name : undefined}
                  actions={
                    message.role === 'assistant' &&
                    (!running || index < messages.length - 1) && <MessageActions text={message.text} />
                  }
                >
                  {message.text}
                </Message>
              )}
        </Fragment>
      ))}
    </Conversation>
  )
}

export function AgentChatStatus({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  const { state, retry } = useAgentChatContext()
  const slot = useSlot()
  const t = useLabels()
  return (
    <>
      <div {...slot('agent-chat-status', 'f1-chat-state', className)} {...props}>
        <AgentStatus state={state} />
        {(state === 'error' || state === 'stopped') && (
          <Button variant="glass" size="sm" onClick={() => void retry()}>
            <Reset />
            {t('重试', 'Retry')}
          </Button>
        )}
      </div>
      {state === 'error' && (
        <Alert tone="negative">
          {t('回复中断，请重试。', 'Response interrupted. Please try again.')}
        </Alert>
      )}
    </>
  )
}

export type AgentChatPromptProps = Omit<PromptInputProps, 'running' | 'onStop' | 'onSend'>
export function AgentChatPrompt(props: AgentChatPromptProps) {
  const { running, stop, send } = useAgentChatContext()
  return <PromptInput {...props} running={running} onStop={stop} onSend={(text) => void send(text)} />
}
