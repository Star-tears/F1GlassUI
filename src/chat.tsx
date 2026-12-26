'use client'
import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useId,
  useCallback,
  type ReactNode,
} from 'react'

export interface ChatTurn {
  id: string
  role: 'user' | 'assistant'
  text: string
}
export type AgentTransport = (
  prompt: string,
  context: { signal: AbortSignal; history: readonly ChatTurn[] },
) => string | AsyncIterable<string> | Promise<string | AsyncIterable<string>>
/** Stream plain text deltas from a host-owned transport. A stopped request cannot write to a later turn. */
export function useAgentChat(transport: AgentTransport, initial: readonly ChatTurn[] = []) {
  const [messages, setMessages] = useState<readonly ChatTurn[]>(initial)
  const [state, setState] = useState<'idle' | 'running' | 'done' | 'stopped' | 'error'>('idle')
  const [error, setError] = useState<unknown>()
  const history = useRef(initial)
  const current = useRef<AbortController | null>(null)
  const attempted = useRef<{ prompt: string; prior: readonly ChatTurn[] } | null>(null)
  const counter = useRef(0),
    id = useId()
  const running = state === 'running'
  const stop = useCallback(() => {
    const active = current.current
    if (!active) return
    current.current = null
    active.abort()
    setState('stopped')
  }, [])
  useEffect(
    () => () => {
      current.current?.abort()
      current.current = null
    },
    [],
  )

  const run = useCallback(
    async (prompt: string, prior: readonly ChatTurn[]) => {
      if (current.current || !prompt.trim()) return
      const controller = new AbortController()
      current.current = controller
      const turn = id + '-' + ++counter.current
      attempted.current = { prompt, prior }
      const user: ChatTurn = { id: turn + '-user', role: 'user', text: prompt.trim() }
      const withUser = [...prior, user]
      history.current = withUser
      setMessages(withUser)
      setState('running')
      setError(undefined)
      try {
        const output = await transport(user.text, { signal: controller.signal, history: prior })
        if (controller.signal.aborted) return
        let text = ''
        for await (const delta of typeof output === 'string' ? [output] : output) {
          if (controller.signal.aborted) return
          if (!delta) continue
          text += delta
          const next: ChatTurn = { id: turn, role: 'assistant', text }
          history.current = [...withUser, next]
          setMessages(history.current)
        }
        if (!controller.signal.aborted) {
          setState('done')
          attempted.current = null
        }
      } catch (reason) {
        if (!controller.signal.aborted) {
          setState('error')
          setError(() => reason)
        }
      } finally {
        if (current.current === controller) current.current = null
      }
    },
    [transport, id],
  )
  const send = useCallback((prompt: string) => run(prompt, history.current), [run])
  // Retry is explicit and replaces that attempt instead of sending the prompt twice.
  const retry = useCallback(async () => {
    const attempt = attempted.current
    if (attempt) await run(attempt.prompt, attempt.prior)
  }, [run])
  return { messages, send, stop, retry, running, state, error }
}

export type AgentChatState = ReturnType<typeof useAgentChat>
const ChatContext = createContext<AgentChatState | null>(null)
export function AgentChatProvider({
  transport,
  initial,
  children,
}: {
  transport: AgentTransport
  initial?: readonly ChatTurn[]
  children: ReactNode
}) {
  const chat = useAgentChat(transport, initial)
  return <ChatContext.Provider value={chat}>{children}</ChatContext.Provider>
}
export function useAgentChatContext() {
  const chat = useContext(ChatContext)
  if (!chat) throw new Error('Chat parts require <AgentChat> or <AgentChatProvider>.')
  return chat
}
