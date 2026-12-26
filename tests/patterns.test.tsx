import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, vi, expect } from 'vitest'
import {
  Button,
  Chip,
  DateRangePicker,
  Form,
  Image,
  Input,
  Listbox,
  Navbar,
  ScrollShadow,
  CircularProgress,
} from 'f1glass-ui'

describe('composed controls', () => {
  it('validates fields, captures submitter and blocks duplicate submissions until settled', async () => {
    const user = userEvent.setup()
    let done!: () => void
    const values = vi.fn(
      (_data: FormData) =>
        new Promise<void>((r) => {
          done = r
        }),
    )
    render(
      <Form onValues={values} aria-label="Project">
        <Input label="Project" name="title" required />
        <Button type="submit" name="action" value="create">
          Create
        </Button>
      </Form>,
    )
    const submit = screen.getByRole('button')
    await user.click(submit)
    expect(values).not.toHaveBeenCalled()
    await user.type(screen.getByRole('textbox'), 'Studio')
    await user.click(submit)
    expect(submit).toBeDisabled()
    fireEvent.submit(screen.getByRole('form'))
    expect(values).toHaveBeenCalledTimes(1)
    const data = values.mock.calls[0][0]
    expect(data.get('title')).toBe('Studio')
    expect(data.get('action')).toBe('create')
    await act(async () => done())
    expect(submit).toBeEnabled()
  })
  it('keeps user input when submitting fails', async () => {
    const user = userEvent.setup()
    const problem = vi.fn()
    render(
      <Form onValues={() => Promise.reject('offline')} onSubmitError={problem}>
        <Input defaultValue="draft" label="Name" />
        <Button type="submit">Save</Button>
      </Form>,
    )
    await user.click(screen.getByText('Save'))
    expect(problem).toHaveBeenCalledWith('offline')
    expect(screen.getByRole('alert')).toBeVisible()
    expect(screen.getByLabelText('Name')).toHaveValue('draft')
  })
  it('bounds dates without shifting the day and submits two named values', () => {
    render(
      <form aria-label="Report">
        <DateRangePicker
          label="Range"
          name="trip"
          defaultValue={{ start: '2026-01-10', end: '2026-01-20' }}
        />
      </form>,
    )
    const start = screen.getByLabelText('Start date'),
      end = screen.getByLabelText('End date')
    expect(end).toHaveAttribute('min', '2026-01-10')
    fireEvent.change(start, { target: { value: '2026-01-23' } })
    expect(end).toBeInvalid()
    fireEvent.change(end, { target: { value: '2026-01-25' } })
    expect(end).toBeValid()
    expect(start).toHaveAttribute('max', '2026-01-25')
    const fd = new FormData(screen.getByRole('form') as HTMLFormElement)
    expect(Object.fromEntries(fd)).toEqual({ 'trip.start': '2026-01-23', 'trip.end': '2026-01-25' })
  })
  it('moves focus independently of committed choices and supports typeahead', async () => {
    const user = userEvent.setup(),
      change = vi.fn()
    render(
      <Listbox
        label="Action"
        options={[
          { label: 'Open', value: 'a' },
          { label: 'Save', value: 'b', disabled: true },
          { label: 'Create', value: 'c' },
        ]}
        defaultValue="a"
        onValueChange={change}
      />,
    )
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(change).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toHaveAttribute(
      'aria-activedescendant',
      screen.getByText('Create').parentElement!.id,
    )
    await user.keyboard('{Enter}')
    expect(change).toHaveBeenCalledWith('c')
    await user.keyboard('op ')
    expect(change).toHaveBeenLastCalledWith('a')
    await user.click(screen.getByText('Save'))
    expect(change).toHaveBeenCalledTimes(2)
  })
  it('shows the selected row again when tabbing back into a scrolled list', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Listbox
          label="Action"
          options={[
            { label: 'Open', value: 'a' },
            { label: 'Save', value: 'b' },
          ]}
          defaultValue="a"
        />
        <button>Next</button>
      </>,
    )
    const row = screen.getByRole('option', { name: 'Open' })
    // jsdom does not track keyboard modality for synthetic Tab events.
    // Limit the focus-visible simulation to this list and its actual focus.
    const list = screen.getByRole('listbox')
    const matches = list.matches.bind(list)
    vi.spyOn(list, 'matches').mockImplementation((selector) =>
      selector === ':focus-visible' ? document.activeElement === list : matches(selector),
    )
    const reveal = vi.fn()
    row.scrollIntoView = reveal
    await user.tab()
    await user.keyboard('{End}')
    await user.tab()
    reveal.mockClear()
    await user.tab({ shift: true })
    expect(list).toHaveFocus()
    expect(list).toHaveAttribute('aria-activedescendant', row.id)
    expect(reveal).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' })
  })
  it('keeps image failures local to one src and labels the fallback', async () => {
    const { rerender } = render(<Image src="/bad.png" alt="Plan" fallback="Not found" />)
    fireEvent.error(screen.getByRole('img'))
    expect(screen.getByRole('img', { name: 'Plan' })).toHaveTextContent('Not found')
    rerender(<Image src="/other.png" alt="Plan" />)
    expect(screen.getByRole('img')).toHaveAttribute('src', '/other.png')
  })
  it('only invokes removal for an enabled chip', async () => {
    const user = userEvent.setup(),
      remove = vi.fn()
    render(
      <>
        <Chip label="CSS" onRemove={remove} />
        <Chip label="React" onRemove={remove} disabled />
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Remove CSS' }))
    await user.click(screen.getByRole('button', { name: 'Remove React' }))
    expect(remove).toHaveBeenCalledOnce()
  })
  it('collapses an expanded navbar on Escape and restores focus', async () => {
    const user = userEvent.setup()
    render(<Navbar label="Site" links={[{ label: 'Home', href: '/' }]} current="/" />)
    const toggle = screen.getByRole('button')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user.tab()
    expect(screen.getByRole('link')).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(toggle).toHaveFocus()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })
  it('updates the overflow mask and normalizes circular progress', async () => {
    render(
      <ScrollShadow label="Feed">
        <CircularProgress label="Tasks" max={7} value={9} showValue />
      </ScrollShadow>,
    )
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '7')
    expect(screen.getByRole('progressbar')).toHaveTextContent('100%')
    const region = screen.getByRole('region')
    Object.defineProperties(region, { scrollHeight: { value: 300 }, clientHeight: { value: 100 } })
    fireEvent.scroll(region, { target: { scrollTop: 80 } })
    await waitFor(() => expect(region.style.maskImage).toMatch(/transparent,\s*black 24px/))
    fireEvent.scroll(region, { target: { scrollTop: 200 } })
    expect(region.style.maskImage).not.toContain('100% - 24px')
  })
})
