import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button, ButtonGroup, Card, Dialog, F1Provider, Input, Panel, Slider, Switch } from 'f1glass-ui'
import { displacement } from '../src/optics/refraction'
import { pressedLens, stepSpring, sliderOptics, startPress, stepPress } from '../src/optics/physics'

describe('liquid glass', () => {
  it('bends the edges in opposite directions, preserving the central surface', () => {
    const map = displacement(91, 61)
    const rg = (x: number, y: number) => Array.from(map.slice((y * 91 + x) * 4, (y * 91 + x) * 4 + 2))
    expect(rg(45, 30)).toEqual([128, 128])
    expect(rg(0, 30)[0]).toBeGreaterThan(235)
    expect(rg(90, 30)[0]).toBeLessThan(20)
    expect(rg(45, 0)[1]).toBeGreaterThan(235)
    expect(rg(45, 60)[1]).toBeLessThan(20)
  })
  it('reaches a clear optical state on press and settles after release', () => {
    const lens = (pressure: number) =>
      pressedLens(pressure, { w: 78, h: 51 }, { w: 95, h: 77 }, 0.9, sliderOptics)
    expect(lens(1).frost).toBe(0)
    expect(lens(1).refract).toBeGreaterThan(lens(0).refract)
    expect(lens(1).hx).toBeGreaterThan(lens(0).hx)
    const pos = { x: 1, v: 0 }
    let overshoot = false
    for (let i = 0; i < 144; i++) {
      stepSpring(pos, 0, 20, 0.62, 1 / 60)
      if (pos.x < 0) overshoot = true
    }
    expect(overshoot).toBe(true)
    expect(pos).toEqual({ x: 0, v: 0 })
  })
  it.each([30, 60, 120])('keeps a short tap visible and the rebound bounded at %i Hz', (hz) => {
    const pressure = { x: 0, v: 0 }
    startPress(pressure)
    // The pointer has already lifted by the first frame.
    stepPress(pressure, false, 1 / hz)
    expect(pressure.x).toBeGreaterThan(0.1)
    for (let frame = 0; frame < hz; frame++) stepPress(pressure, false, 1 / hz)
    expect(pressure).toEqual({ x: 0, v: 0 })
    startPress(pressure)
    let minimum = 0,
      maximum = 0
    for (let frame = 0; frame < hz * 2; frame++) {
      stepPress(pressure, frame < hz, 1 / hz)
      minimum = Math.min(minimum, pressure.x)
      maximum = Math.max(maximum, pressure.x)
    }
    expect(minimum).toBeLessThan(0)
    expect(minimum).toBeGreaterThan(-0.1)
    expect(maximum).toBeGreaterThan(1)
    expect(maximum).toBeLessThan(1.05)
    expect(pressure).toEqual({ x: 0, v: 0 })
  })
  it('swells without lighting on hover and tracks only the pressed pointer until cancellation', () => {
    let reduced = false
    vi.stubGlobal('matchMedia', (query: string) => ({
      get matches() {
        return reduced && query.includes('reduced-motion')
      },
      addEventListener() {},
    }))
    vi.useFakeTimers()
    try {
      const { container, unmount } = render(
        <Card>
          <Button>Save</Button>
          <Button disabled>Unavailable</Button>
        </Card>,
      )
      const button = screen.getByText('Save')
      const other = screen.getByText('Unavailable')
      const card = container.querySelector<HTMLElement>('.f1-card')!
      const light = (el: HTMLElement) => Number(el.style.getPropertyValue('--f1-light'))
      const pointer = (el: HTMLElement, type: string, id = 1, x = 20) => {
        const event = new MouseEvent(type, { bubbles: true, clientX: x, clientY: 10 })
        Object.defineProperties(event, { pointerId: { value: id }, pointerType: { value: 'mouse' } })
        fireEvent(el, event)
      }
      Object.defineProperties(button, { offsetWidth: { value: 120 }, offsetHeight: { value: 40 } })
      vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 120, 40))
      const scale = () => button.style.getPropertyValue('--f1-swell').split(' ').map(Number)
      pointer(button, 'pointerenter')
      pointer(button, 'pointermove')
      pointer(other, 'pointerdown')
      vi.advanceTimersByTime(100)
      expect(light(button)).toBe(0)
      expect(scale()[0]).toBeGreaterThan(scale()[1])
      expect(scale()[1]).toBeGreaterThan(1)
      vi.advanceTimersByTime(2500)
      expect(scale()).toEqual([1.04, 1.04])
      expect(light(other)).toBe(0)
      expect(light(card)).toBe(0)
      pointer(button, 'pointerdown')
      pointer(button, 'pointerup', 2)
      vi.advanceTimersByTime(600)
      expect(light(button)).toBe(1)
      expect(light(card)).toBe(0)
      expect(button.style.getPropertyValue('--f1-hit-x')).toBe('20px')
      expect(scale()).toEqual([1.08, 1.08])
      pointer(document.body, 'pointermove', 1, 90)
      pointer(document.body, 'pointermove', 2, 35)
      vi.advanceTimersByTime(200)
      expect(button.style.getPropertyValue('--f1-hit-x')).toBe('90px')
      expect(scale()[0]).toBeGreaterThan(scale()[1])
      pointer(document.body, 'pointermove', 1, 880)
      vi.advanceTimersByTime(300)
      expect(button.style.getPropertyValue('--f1-hit-x')).toBe('120px')
      expect(parseFloat(button.style.getPropertyValue('--f1-pull'))).toBeLessThanOrEqual(7)
      pointer(document.body, 'pointercancel')
      vi.advanceTimersByTime(2500)
      expect(light(button)).toBe(0)
      expect(button.style.getPropertyValue('--f1-swell')).toBe('')
      expect(button.style.getPropertyValue('--f1-pull')).toBe('')
      expect(button.style.getPropertyValue('--f1-hit-x')).toBe('')
      fireEvent.keyDown(button, { key: ' ' })
      vi.advanceTimersByTime(100)
      expect(light(button)).toBeGreaterThan(0)
      expect(button.style.getPropertyValue('--f1-hit-x')).toBe('50%')
      fireEvent.keyUp(button, { key: ' ' })
      vi.advanceTimersByTime(1000)
      reduced = true
      pointer(button, 'pointerenter')
      pointer(button, 'pointerdown')
      fireEvent.keyDown(button, { key: 'Enter' })
      vi.advanceTimersByTime(100)
      expect(light(button)).toBe(0)
      expect(button.style.getPropertyValue('--f1-swell')).toBe('')
      unmount()
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })
  it('leaves content surfaces still and limits the response of wide controls', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }))
    vi.useFakeTimers()
    try {
      const { container, unmount } = render(
        <Panel title="Reading">
          <Card>
            <p>Selectable content</p>
            <Button block>Wide</Button>
            <Input label="Search" />
          </Card>
        </Panel>,
      )
      const press = (node: Element) => {
        fireEvent(node, new MouseEvent('pointerdown', { bubbles: true, clientX: 12, clientY: 8 }))
        vi.advanceTimersByTime(700)
      }
      const release = () => {
        fireEvent(document.body, new MouseEvent('pointerup', { bubbles: true }))
        vi.advanceTimersByTime(1300)
      }
      const surfaces = container.querySelectorAll<HTMLElement>('.f1-card')
      expect(surfaces).toHaveLength(2)
      for (const node of surfaces) {
        fireEvent(node, Object.assign(new MouseEvent('pointerenter'), { pointerType: 'mouse' }))
      }
      press(screen.getByText('Selectable content'))
      for (const node of surfaces) {
        for (const prop of ['--f1-hit-x', '--f1-light', '--f1-swell', '--f1-pull'])
          expect(node.style.getPropertyValue(prop)).toBe('')
      }
      release()
      const button = screen.getByText('Wide')
      Object.defineProperties(button, { offsetWidth: { value: 600 }, offsetHeight: { value: 42 } })
      press(button)
      const light = Number(button.style.getPropertyValue('--f1-light'))
      expect(light).toBeGreaterThan(0)
      expect(light).toBeLessThan(0.5)
      expect(parseFloat(button.style.getPropertyValue('--f1-swell'))).toBeLessThan(1.01)
      fireEvent(document.body, new MouseEvent('pointermove', { bubbles: true, clientX: 590 }))
      vi.advanceTimersByTime(300)
      expect(parseFloat(button.style.getPropertyValue('--f1-pull'))).toBeLessThan(2)
      release()
      const input = screen.getByRole('textbox')
      press(input)
      expect(input.parentElement?.style.getPropertyValue('--f1-hit-x')).toBe('12px')
      expect(surfaces[0].style.getPropertyValue('--f1-light')).toBe('')
      unmount()
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })
  it('moves a toolbar as one body and releases tracking on unmount', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {} }))
    vi.useFakeTimers()
    try {
      const { unmount } = render(
        <ButtonGroup label="Edit">
          <Button variant="glass">One</Button>
          <Button variant="glass">Two</Button>
        </ButtonGroup>,
      )
      const group = screen.getByRole('group')
      const button = screen.getByText('One')
      fireEvent(button, new MouseEvent('pointerdown', { bubbles: true, clientX: 20 }))
      vi.advanceTimersByTime(120)
      expect(group.style.getPropertyValue('--f1-swell')).not.toBe('')
      expect(button.style.getPropertyValue('--f1-swell')).toBe('')
      fireEvent(document.body, new MouseEvent('pointermove', { bubbles: true, clientX: 52 }))
      vi.advanceTimersByTime(100)
      expect(group.style.getPropertyValue('--f1-hit-x')).toBe('52px')
      unmount()
      fireEvent(document.body, new MouseEvent('pointermove', { bubbles: true, clientX: 77 }))
      vi.advanceTimersByTime(100)
      expect(group.style.getPropertyValue('--f1-hit-x')).toBe('')
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })
  it('preserves real form controls when no graphics API is present', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <F1Provider glass="liquid">
        <Switch label="Sync" />
        <Slider label="Value" defaultValue={5} />
      </F1Provider>,
    )
    expect(container.querySelectorAll('.f1-optic[data-drawn]')).toHaveLength(0)
    await user.click(screen.getByRole('switch'))
    expect(screen.getByRole('switch')).toBeChecked()
    fireEvent.change(screen.getByRole('slider'), { target: { value: 23 } })
    expect(screen.getByRole('slider')).toHaveValue('23')
  })
  it('passes the explicit material mode through portals', async () => {
    const user = userEvent.setup()
    render(
      <F1Provider glass="solid">
        <F1Provider locale="zh">
          <Dialog trigger={<Button>Open</Button>} title="Info">
            Help
          </Dialog>
        </F1Provider>
      </F1Provider>,
    )
    await user.click(screen.getByText('Open'))
    expect(screen.getByRole('dialog')).toHaveAttribute('data-f1-glass', 'solid')
  })
})
