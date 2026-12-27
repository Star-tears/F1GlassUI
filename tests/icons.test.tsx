import { describe, it, expect, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as Icons from 'f1glass-ui/icons'
import { IconLibrary } from '../web/IconLibrary'
import { iconNames } from '../web/icon-list'
describe('the SVG set', () => {
  afterEach(() => {
    history.replaceState(null, '', '/')
  })
  it('keeps a unique shape for every named component and hides decorative icons', () => {
    const { container } = render(
      <>
        {iconNames.map((name) => {
          const Icon = Icons[name]
          return <Icon key={name} />
        })}
      </>,
    )
    const graphics = [...container.querySelectorAll('svg')]
    expect(graphics).toHaveLength(Object.keys(Icons).length)
    expect(new Set(graphics.map((item) => item.innerHTML)).size).toBe(graphics.length)
    expect(
      graphics.every(
        (el) => el.getAttribute('aria-hidden') === 'true' && el.getAttribute('viewBox') === '0 0 24 24',
      ),
    ).toBe(true)
  })
  it('names meaningful symbols and supports a monochrome version', () => {
    render(<Icons.Assistant title="Ask" depth={0} size={18} />)
    const icon = screen.getByRole('img', { name: 'Ask' })
    expect(icon).toHaveAttribute('width', '18')
    expect(icon.querySelector('[fill-opacity]')).toBeNull()
  })
  it('keeps link arrows crisp without a stylesheet and respects stroke overrides', () => {
    const { rerender } = render(<Icons.ArrowUpRight title="Open" />)
    const arrow = screen.getByRole('img', { name: 'Open' })
    expect(arrow).toHaveAttribute('stroke-linejoin', 'miter')
    expect(arrow).toHaveAttribute('stroke-linecap', 'square')
    expect(arrow).toHaveAttribute('stroke-width', '2.1')
    rerender(<Icons.ArrowUpRight title="Open" strokeWidth={1} strokeLinecap="butt" />)
    expect(arrow).toHaveAttribute('stroke-width', '1')
    expect(arrow).toHaveAttribute('stroke-linecap', 'butt')
  })
  it('finds a Chinese name and exports the selected size as SVG', async () => {
    const user = userEvent.setup()
    render(<IconLibrary />)
    await user.type(screen.getByRole('searchbox'), '水滴')
    await user.click(screen.getByRole('button', { name: 'Cobalt' }))
    await user.click(screen.getByRole('button', { name: 'Droplet' }))
    const download = screen.getByRole('link', { name: 'Download SVG' })
    expect(download).toHaveAttribute('download', 'Droplet.svg')
    const source = decodeURIComponent(download.getAttribute('href')!).split('utf-8,')[1]
    const root = new DOMParser().parseFromString(source, 'image/svg+xml')
    expect(root.querySelector('parsererror')).toBeNull()
    expect(root.documentElement.getAttribute('width')).toBe('24')
    expect(root.querySelector('path[stroke="#3464dc"]')).toBeTruthy()
    expect(screen.getByRole('dialog').textContent).toContain('accent="#3464dc"')
    expect(new URLSearchParams(location.search).get('icon')).toBe('Droplet')
    await user.keyboard('{Escape}')
    expect(new URLSearchParams(location.search).has('icon')).toBe(false)
    expect(screen.getByRole('searchbox')).toHaveValue('水滴')
  })
})
