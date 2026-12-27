import { it, expect, describe, vi } from 'vitest'
import { render, screen, waitFor, act, fireEvent, renderHook } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  AgentChat,
  PromptInput,
  ToolApproval,
  ToolCall,
  Artifact,
  Message,
  PlanReview,
  Sources,
  useAgentChat,
} from 'f1glass-ui/agent'
import { F1Provider } from 'f1glass-ui'

describe('agent interactions', () => {
  it('keeps the same cut plate when the send action becomes stop', async () => {
    const user = userEvent.setup()
    const stop = vi.fn()
    const send = vi.fn()
    const { rerender } = render(<PromptInput onSend={send} onStop={stop} />)
    const submit = screen.getByRole('button', { name: 'Send' })
    expect(submit).toHaveAttribute('data-shape', 'cut')
    expect(submit).toHaveAttribute('type', 'submit')
    expect(submit).toBeDisabled()
    const size = submit.getAttribute('data-size')
    await user.type(screen.getByRole('textbox'), 'Draft')
    expect(submit).toBeEnabled()
    rerender(<PromptInput onSend={send} onStop={stop} running />)
    const cancel = screen.getByRole('button', { name: 'Stop generation' })
    expect(cancel).toHaveAttribute('data-shape', 'cut')
    expect(cancel).toHaveAttribute('data-size', size)
    expect(cancel).toHaveAttribute('type', 'button')
    await user.click(cancel)
    expect(stop).toHaveBeenCalledTimes(1)
    expect(send).not.toHaveBeenCalled()
    rerender(<PromptInput onSend={send} onStop={stop} />)
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(send).toHaveBeenCalledExactlyOnceWith('Draft')
  })
  it('sends with Enter, preserving newlines and IME composition', async () => {
    const user = userEvent.setup(),
      send = vi.fn()
    render(
      <F1Provider locale="zh">
        <PromptInput onSend={send} />
      </F1Provider>,
    )
    const box = screen.getByRole('textbox', { name: '消息' })
    await user.type(box, '你好')
    fireEvent.keyDown(box, { key: 'Enter', isComposing: true, keyCode: 229 })
    expect(send).not.toHaveBeenCalled()
    await user.keyboard('{Shift>}{Enter}{/Shift}世界{Enter}')
    expect(send).toHaveBeenCalledExactlyOnceWith('你好\n世界')
    expect(box).toHaveValue('')
  })
  it('retains drafts on failure and can retry', async () => {
    const send = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined)
    const user = userEvent.setup()
    render(<PromptInput defaultValue="draft" onSend={send} />)
    await user.click(screen.getByText('', { selector: 'button' }))
    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveValue('draft')
    await user.click(screen.getByRole('button', { name: 'Send' }))
    expect(screen.getByRole('textbox')).toHaveValue('')
    expect(send).toHaveBeenCalledTimes(2)
  })
  it('discards late responses after stop, even if the transport ignores cancellation', async () => {
    let release!: (value: string) => void
    let signal: AbortSignal | undefined
    const delayed = new Promise<string>((resolve) => {
      release = resolve
    })
    const { result } = renderHook(() =>
      useAgentChat((prompt, ctx) => {
        if (prompt === 'old') {
          signal = ctx.signal
          return delayed
        }
        return 'fresh response'
      }),
    )
    let first!: Promise<void>
    act(() => {
      first = result.current.send('old')
      void result.current.send('duplicate')
    })
    expect(result.current.state).toBe('running')
    act(() => result.current.stop())
    expect(signal?.aborted).toBe(true)
    expect(result.current.state).toBe('stopped')
    await act(() => result.current.send('new'))
    await act(async () => {
      release('obsolete')
      await first
    })
    expect(result.current.messages.map((m) => m.text)).toEqual(['old', 'new', 'fresh response'])
    expect(result.current.state).toBe('done')
  })
  it('appends streamed deltas once and renders untrusted text as text', async () => {
    const user = userEvent.setup()
    render(
      <AgentChat
        transport={async function* () {
          yield '<em>'
          yield 'Hello'
          yield '</em>'
        }}
      />,
    )
    await user.type(screen.getByRole('textbox'), 'Test{Enter}')
    await waitFor(() => expect(screen.getByRole('log')).toHaveTextContent('<em>Hello</em>'))
    expect(document.querySelector('em')).toBeNull()
  })
  it('signals abort on unmount and reports stream failure', async () => {
    let signal: AbortSignal | undefined
    const { result, unmount } = renderHook(() =>
      useAgentChat(async (text, ctx) => {
        if (text === 'bad') throw new Error('network')
        signal = ctx.signal
        await new Promise<void>((r) => ctx.signal.addEventListener('abort', () => r(), { once: true }))
        return 'late'
      }),
    )
    await act(() => result.current.send('bad'))
    expect(result.current.state).toBe('error')
    act(() => {
      void result.current.send('pending')
    })
    unmount()
    expect(signal?.aborted).toBe(true)
  })
  it('requires an explicit decision for every distinct tool request', async () => {
    const user = userEvent.setup(),
      decide = vi.fn()
    const item = (id: string) => <ToolApproval title="Use file" requestId={id} onDecide={decide} />
    const { rerender } = render(item('job1'))
    expect(decide).not.toHaveBeenCalled()
    await user.dblClick(screen.getByText('Deny'))
    expect(decide).toHaveBeenCalledExactlyOnceWith('deny', 'job1')
    rerender(item('job2'))
    await user.click(screen.getByText('Allow once'))
    expect(decide).toHaveBeenNthCalledWith(2, 'allow', 'job2')
  })
  it('keeps snippets, tool output and active content inert', async () => {
    const user = userEvent.setup()
    const payload = '<script>alert(1)</script>'
    render(
      <>
        <ToolCall name="read" input={payload} output={payload} defaultOpen state="done" />
        <Message from="tool">{payload}</Message>
        <Artifact title="Sample" code={payload}>
          Local preview
        </Artifact>
        <PlanReview title="Preview" requestId="1" steps={['Draft']} onDecide={vi.fn()} />
        <Sources
          items={[
            { href: 'javascript:alert(1)', title: 'Invalid' },
            { href: 'https://example.com', title: 'Example' },
          ]}
        />
      </>,
    )
    await user.click(screen.getByRole('tab', { name: 'Code' }))
    expect(screen.getAllByText(payload)).toHaveLength(4)
    expect(document.querySelector('script')).toBeNull()
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })
})
