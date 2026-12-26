import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToString } from 'react-dom/server'
import { Button, F1Provider, SceneIndex, Toggle, Progress, Avatar, Panel, CopyButton } from 'f1glass-ui'

describe('foundations', () => {
  it('never submits a form by accident and disables work in progress', async () => {
    const submit = vi.fn((e) => e.preventDefault())
    const action = vi.fn()
    render(
      <form onSubmit={submit}>
        <Button>Mode</Button>
        <Button type="submit" loading onClick={action}>
          Working
        </Button>
        <Button type="submit">Save</Button>
      </form>,
    )
    const user = userEvent.setup()
    await user.click(screen.getByText('Mode'))
    await user.click(screen.getByText('Working'))
    expect(submit).not.toHaveBeenCalled()
    expect(action).not.toHaveBeenCalled()
    await user.click(screen.getByText('Save'))
    expect(submit).toHaveBeenCalledOnce()
  })
  it('distinguishes internal and externally controlled toggle state', async () => {
    const onChange = vi.fn()
    render(
      <>
        <Toggle>Free</Toggle>
        <Toggle pressed={false} onPressedChange={onChange}>
          Locked
        </Toggle>
      </>,
    )
    const user = userEvent.setup()
    await user.tab()
    await user.keyboard(' ')
    expect(screen.getByText('Free')).toHaveAttribute('aria-pressed', 'true')
    await user.click(screen.getByText('Locked'))
    expect(screen.getByText('Locked')).toHaveAttribute('aria-pressed', 'false')
    expect(onChange).toHaveBeenCalledWith(true)
  })
  it('blocks activation on a disabled slotted link', async () => {
    const clicked = vi.fn()
    render(
      <Button asChild disabled>
        <a href="#other" onClick={clicked}>
          Project
        </a>
      </Button>,
    )
    const anchor = screen.getByRole('link')
    expect(anchor).toHaveAttribute('aria-disabled', 'true')
    await userEvent.setup().click(anchor)
    expect(clicked).not.toHaveBeenCalled()
  })
  it('wraps a scene index and respects local language', () => {
    const next = vi.fn()
    render(
      <F1Provider locale="zh">
        <SceneIndex index={1} total={3} onIndexChange={next} />
      </F1Provider>,
    )
    fireEvent.click(screen.getByRole('button', { name: '上一项' }))
    expect(next).toHaveBeenCalledWith(3)
  })
  it('bounds progress and omits the determinate value while pending', () => {
    const { rerender } = render(<Progress label="Asset" value={200} max={49} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '49')
    rerender(<Progress label="Asset" />)
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('aria-valuenow')
  })
  it('has a useful avatar without remote assets', () => {
    render(<Avatar name="Liu Li" src="/missing.png" />)
    fireEvent.error(document.querySelector('img')!)
    expect(screen.getByRole('img', { name: 'Liu Li' })).toHaveTextContent('LL')
  })
  it('has stable server-rendered names and values', () => {
    const html = renderToString(
      <F1Provider locale="zh">
        <Panel title="Demo">
          <CopyButton text="react" />
          <Progress label="Test" value={61} showValue />
        </Panel>
      </F1Provider>,
    )
    expect(html).toContain('复制')
    expect(html).toContain('61')
  })
})
