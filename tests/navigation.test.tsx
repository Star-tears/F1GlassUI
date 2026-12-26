import { it, expect, vi, describe } from 'vitest'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  F1Provider,
  Button,
  Tabs,
  Accordion,
  Drawer,
  Dialog,
  DialogClose,
  DropdownMenu,
  Popover,
  Tooltip,
  ToastProvider,
  useToast,
  CommandPalette,
  Calendar,
  Pagination,
  Table,
} from 'f1glass-ui'

describe('navigation and layers', () => {
  it('keeps the previous tab active until manual activation', async () => {
    const user = userEvent.setup()
    const items = [
      { value: 'a', label: 'Audio', content: 'Volume' },
      { value: 'b', label: 'Offline', content: 'Unavailable', disabled: true },
      { value: 'c', label: 'Video quality', content: 'Quality' },
    ]
    render(<Tabs label="View" items={items} variant="line" activationMode="manual" />)
    const [first, , last] = screen.getAllByRole('tab')
    await user.click(first)
    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(last).toHaveFocus())
    expect(first).toHaveAttribute('data-state', 'active')
    expect(last).toHaveAttribute('data-state', 'inactive')
    await user.keyboard('{Enter}')
    expect(first).toHaveAttribute('data-state', 'inactive')
    expect(last).toHaveAttribute('data-state', 'active')
  })
  it('updates each tab state for a controlled selection', () => {
    const items = [
      { value: 'a', label: 'Audio', content: 'Volume' },
      { value: 'b', label: 'Video', content: 'Quality' },
    ]
    const view = (value: string) => <Tabs label="View" items={items} value={value} />
    const { rerender } = render(view('a'))
    const [first, last] = screen.getAllByRole('tab')
    rerender(view('b'))
    expect(first).toHaveAttribute('aria-selected', 'false')
    expect(last).toHaveAttribute('aria-selected', 'true')
    rerender(view(''))
    expect(screen.queryByRole('tab', { selected: true })).toBeNull()
  })
  it('tabs and disclosures work with the keyboard', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Tabs
          label="View"
          items={[
            { value: 'a', label: 'Audio', content: 'Volume' },
            { value: 'b', label: 'Video', content: 'Quality' },
          ]}
        />
        <Accordion items={[{ value: 'help', title: 'Help', content: 'Use arrow keys' }]} />
      </>,
    )
    const strip = screen.getByRole('tablist')
    Object.defineProperties(strip, { clientWidth: { value: 100 }, scrollWidth: { value: 160 } })
    const reveal = vi.fn()
    screen.getByRole('tab', { name: 'Video' }).scrollIntoView = reveal
    await user.click(screen.getByText('Audio'))
    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(screen.getByRole('tabpanel')).toHaveTextContent('Quality'))
    expect(reveal).toHaveBeenCalledWith({ inline: 'nearest', block: 'nearest' })
    await user.click(screen.getByText('Help'))
    expect(screen.getByText('Use arrow keys')).toBeVisible()
  })
  it.each([Dialog, Drawer])(
    'borrows theme, traps focus and returns to its trigger (%s)',
    async (Component) => {
      const user = userEvent.setup()
      render(
        <F1Provider theme="light" locale="zh">
          <Component
            title="Test"
            trigger={<Button>Open</Button>}
            footer={
              <DialogClose asChild>
                <Button>OK</Button>
              </DialogClose>
            }
          >
            <input aria-label="test" />
          </Component>
        </F1Provider>,
      )
      const trigger = screen.getByRole('button', { name: 'Open' })
      await user.click(trigger)
      const dialog = screen.getByRole('dialog')
      expect(dialog).toHaveAttribute('data-f1-theme', 'light')
      expect(dialog).toHaveAttribute('data-animated', 'true')
      expect(document.querySelector('.f1-backdrop')).toHaveAttribute('data-animated', 'true')
      expect(within(dialog).getByRole('button', { name: '关闭' })).toBeInTheDocument()
      for (let i = 0; i < 5; i++) {
        await user.tab()
        expect(dialog).toContainElement(document.activeElement as HTMLElement)
      }
      await user.keyboard('{Escape}')
      await waitFor(() => expect(trigger).toHaveFocus())
      await user.click(trigger)
      await user.click(screen.getByText('OK'))
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    },
  )
  it.each([Dialog, Drawer])('disables motion on both layers of %s', async (Layer) => {
    const user = userEvent.setup()
    render(<Layer animated={false} title="Save" trigger={<Button>Open</Button>} />)
    const trigger = screen.getByText('Open')
    await user.click(trigger)
    expect(screen.getByRole('dialog')).toHaveAttribute('data-animated', 'false')
    expect(document.querySelector('.f1-backdrop')).toHaveAttribute('data-animated', 'false')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(document.querySelector('.f1-backdrop')).toBeNull()
  })
  it('resets a dismissed search and its active result on the next open', async () => {
    const user = userEvent.setup()
    const select = vi.fn()
    render(
      <CommandPalette
        animated={false}
        trigger={<Button>Find</Button>}
        items={[
          { label: 'First', value: 'a' },
          { label: 'Second', value: 'b' },
        ]}
        onSelect={select}
      />,
    )
    const trigger = screen.getByText('Find')
    await user.click(trigger)
    expect(screen.getByRole('dialog')).toHaveAttribute('data-animated', 'false')
    await user.keyboard('second')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
    await user.click(trigger)
    expect(screen.getByRole('combobox')).toHaveValue('')
    expect(screen.getByRole('option', { selected: true })).toHaveTextContent('First')
    expect(select).not.toHaveBeenCalled()
  })
  it('opens a bilingual command palette and selects the enabled result', async () => {
    const user = userEvent.setup(),
      select = vi.fn()
    render(
      <CommandPalette
        hotkey="k"
        items={[
          { label: '开始', value: 'start', disabled: true, keywords: 'get' },
          { label: '安装', value: 'install', keywords: 'get setup' },
          { label: 'Docs', value: 'docs' },
        ]}
        onSelect={select}
      />,
    )
    await user.keyboard('{Control>}k{/Control}')
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveFocus())
    await user.keyboard('get{Enter}')
    expect(select).toHaveBeenCalledWith('install')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
  it('returns to the previous control when a shortcut opened a palette without a trigger', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Button>Editor</Button>
        <CommandPalette hotkey="k" items={[]} onSelect={vi.fn()} />
      </>,
    )
    const editor = screen.getByText('Editor')
    editor.focus()
    await user.keyboard('{Control>}k{/Control}')
    expect(screen.getByRole('combobox')).toHaveFocus()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(editor).toHaveFocus())
  })
  it('keeps focus on a navigation destination reached during dialog exit', () => {
    function View({ open }: { open: boolean }) {
      return (
        <>
          <Dialog title="Search" trigger={<Button>Find</Button>} open={open} />
          <main tabIndex={-1}>Results</main>
        </>
      )
    }
    vi.useFakeTimers()
    try {
      const { rerender } = render(<View open />)
      rerender(<View open={false} />)
      const results = screen.getByRole('main')
      results.focus()
      act(() => vi.runAllTimers())
      expect(results).toHaveFocus()
    } finally {
      vi.useRealTimers()
    }
  })
  it('opens tools and fires a menu item once', async () => {
    const user = userEvent.setup(),
      select = vi.fn()
    render(
      <>
        <Popover animated={false} label="Help" trigger={<Button>Info</Button>}>
          Guide
        </Popover>
        <Tooltip animated={false} delay={0} content="Detail">
          <Button>Hover</Button>
        </Tooltip>
        <DropdownMenu
          animated={false}
          label="Actions"
          trigger={<Button>Choose</Button>}
          items={[{ value: 'edit', label: 'Edit' }]}
          onSelect={select}
        />
      </>,
    )
    await user.click(screen.getByText('Info'))
    expect(screen.getByText('Guide')).toBeVisible()
    expect(screen.getByRole('dialog')).toHaveAttribute('data-animated', 'false')
    await user.keyboard('{Escape}')
    await user.hover(screen.getByText('Hover'))
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Detail')
    expect(document.querySelector('.f1-tooltip')).toHaveAttribute('data-animated', 'false')
    await user.click(screen.getByText('Choose'))
    const menu = screen.getByRole('menu')
    expect(menu).toHaveAttribute('data-animated', 'false')
    expect(menu).toHaveAttribute('data-f1-pointer')
    await user.keyboard('{ArrowDown}')
    expect(menu).not.toHaveAttribute('data-f1-pointer')
    await user.hover(screen.getByRole('menuitem'))
    expect(menu).toHaveAttribute('data-f1-pointer')
    await user.click(screen.getByRole('menuitem'))
    expect(select).toHaveBeenCalledExactlyOnceWith('edit')
  })
  it('manages a bounded toast queue', async () => {
    const user = userEvent.setup()
    function Push() {
      const push = useToast()
      return (
        <Button
          onClick={() => {
            push({ title: 'First' })
            push({ title: 'Latest' })
          }}
        >
          Notify
        </Button>
      )
    }
    render(
      <ToastProvider limit={1}>
        <Push />
      </ToastProvider>,
    )
    await user.click(screen.getByText('Notify'))
    expect(screen.getByText('Latest')).toBeVisible()
    expect(screen.queryByText('First')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(screen.queryByText('Latest')).toBeNull()
  })
  it('selects local dates at a leap year boundary', async () => {
    const user = userEvent.setup(),
      fn = vi.fn()
    render(<Calendar defaultValue="2024-01-31" onValueChange={fn} max="2024-03-01" />)
    await user.click(screen.getByRole('button', { name: 'Next month' }))
    const leap = screen.getByRole('button', { name: /February 29, 2024/ })
    expect(leap.tabIndex).toBe(0)
    await user.click(leap)
    expect(fn).toHaveBeenCalledWith('2024-02-29')
    expect(screen.getByRole('button', { name: /March 2, 2024/ })).toBeDisabled()
  })
  it('follows an externally updated selection and date bounds', async () => {
    const { rerender } = render(<Calendar value="2025-10-01" />)
    rerender(<Calendar value="2026-05-06" />)
    const selected = screen.getByRole('button', { name: /May 6, 2026/ })
    expect(selected).toHaveAttribute('aria-pressed', 'true')
    expect(selected).toHaveAttribute('tabindex', '0')
    rerender(<Calendar value="2026-05-06" min="2026-11-10" />)
    expect(screen.getByRole('button', { name: /November 10, 2026/ })).toHaveAttribute('tabindex', '0')
  })
  it('sorts rows without mutating data, and bounds the pager', async () => {
    const user = userEvent.setup(),
      rows = [32, 5, 101]
    render(
      <>
        <Table
          label="Time"
          columns={[{ key: 'count', header: 'Count', cell: (n) => n, sortBy: (n) => n }]}
          rows={rows}
          rowKey={(n) => n}
        />
        <Pagination total={115} />
      </>,
    )
    await user.click(screen.getByText('Count'))
    expect(screen.getAllByRole('cell').map((x) => x.textContent)).toEqual(['5', '32', '101'])
    expect(rows).toEqual([32, 5, 101])
    await user.click(screen.getByRole('button', { name: 'Page 115' }))
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })
})
