import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  AgentChat,
  AgentHandoff,
  FileTree,
  TaskQueue,
  ThinkingIndicator,
  McpServers,
  Citation,
  SkillPicker,
  type AgentTransport,
} from 'f1glass-ui/agent'
import { F1Provider } from 'f1glass-ui'

describe('agent tools', () => {
  it('retries a partial response using the original context without duplicating the prompt', async () => {
    const user = userEvent.setup()
    const transport = vi.fn<AgentTransport>(async function* (_prompt, { history }) {
      expect(history).toHaveLength(1)
      if (transport.mock.calls.length === 1) {
        yield 'partial'
        throw new Error('Offline')
      }
      yield 'complete'
    })
    render(
      <AgentChat
        transport={transport}
        initial={[{ role: 'assistant', id: 'first', text: 'Welcome' }]}
      />,
    )
    await user.type(screen.getByRole('textbox'), 'Question{Enter}')
    await screen.findByRole('alert')
    expect(transport).toHaveBeenCalledOnce()
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    await waitFor(() => expect(screen.getByRole('log')).toHaveTextContent('complete'))
    expect(screen.queryByText('partial')).toBeNull()
    expect(screen.getAllByText('Question')).toHaveLength(1)
    expect(transport.mock.calls.map((x) => x[0])).toEqual(['Question', 'Question'])
    expect(transport.mock.calls[1][1].history).toEqual(transport.mock.calls[0][1].history)
    expect(transport.mock.calls[1][1].signal).not.toBe(transport.mock.calls[0][1].signal)
  })
  it('filters skills and reports a selection without running it', async () => {
    const user = userEvent.setup(),
      choose = vi.fn()
    render(
      <SkillPicker
        skills={[
          { id: 'layout', name: 'UI', description: 'forms' },
          { id: 'chat', name: 'Chat', description: 'conversation' },
        ]}
        onValueChange={choose}
      />,
    )
    await user.type(screen.getByRole('searchbox'), 'conv')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.click(screen.getByRole('option'))
    expect(choose).toHaveBeenCalledExactlyOnceWith('chat')
    await user.type(screen.getByRole('searchbox'), 'bad')
    expect(screen.getByRole('status')).toHaveTextContent('No matching skills')
  })
  it('reports the requested server state and preserves the controlled UI', async () => {
    const user = userEvent.setup(),
      toggle = vi.fn()
    render(
      <McpServers
        servers={[{ id: 'design', name: 'Design', enabled: false, state: 'offline', tools: 4 }]}
        onToggle={toggle}
      />,
    )
    const button = screen.getByRole('switch')
    await user.click(button)
    expect(toggle).toHaveBeenCalledExactlyOnceWith('design', true)
    expect(button).not.toBeChecked()
  })
  it('only offers task actions that apply to the current state', async () => {
    const user = userEvent.setup(),
      retry = vi.fn(),
      stop = vi.fn()
    render(
      <TaskQueue
        tasks={[
          { id: 'run', label: 'A', state: 'running' },
          { id: 'fail', label: 'B', state: 'error' },
          { id: 'done', label: 'C', state: 'done' },
        ]}
        onRetry={retry}
        onStop={stop}
      />,
    )
    expect(screen.getAllByRole('button')).toHaveLength(2)
    await user.click(screen.getByRole('button', { name: 'Stop A' }))
    await user.click(screen.getByRole('button', { name: 'Retry B' }))
    expect(stop).toHaveBeenCalledExactlyOnceWith('run')
    expect(retry).toHaveBeenCalledExactlyOnceWith('fail')
  })
  it('reveals nested files and selects by stable ID', async () => {
    const user = userEvent.setup(),
      select = vi.fn()
    render(
      <FileTree
        label="Project"
        items={[{ id: 'folder', name: 'Source', children: [{ id: '1', name: 'Doc' }] }]}
        onValueChange={select}
      />,
    )
    expect(screen.queryByText('Doc')).toBeNull()
    await user.tab()
    await user.keyboard('{Enter}{Tab}{Enter}')
    expect(select).toHaveBeenCalledExactlyOnceWith('1')
    expect(screen.getByRole('button', { name: 'Doc' })).toHaveAttribute('aria-pressed', 'true')
  })
  it('opens a source with its number and supports keyboard dismissal', async () => {
    const user = userEvent.setup()
    render(<Citation index={4} source={{ title: 'Guide', href: '/guide/' }} />)
    await user.tab()
    await user.keyboard('{Enter}')
    const popup = screen.getByRole('dialog')
    expect(within(popup).getByRole('link')).toHaveAttribute('href', '/guide/')
    expect(within(popup).getByText('4')).toBeVisible()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('localizes pending and handoff status', () => {
    render(
      <F1Provider locale="zh">
        <ThinkingIndicator />
        <AgentHandoff from="A" to="B" state="done" />
      </F1Provider>,
    )
    expect(screen.getByText('正在处理')).toBeVisible()
    expect(screen.getByText('已完成')).toBeVisible()
  })
})
