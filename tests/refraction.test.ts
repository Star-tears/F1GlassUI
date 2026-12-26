import { afterEach, expect, it, vi } from 'vitest'
import { refract } from '../src/optics/refraction'

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

function renderer() {
  const visibility: ((entries: { isIntersecting: boolean }[]) => void)[] = []
  const resizes: (() => void)[] = []
  vi.stubGlobal('CSS', { supports: () => true })
  vi.stubGlobal('SVGFEImageElement', class {})
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(update: () => void) {
        resizes.push(update)
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(update: (typeof visibility)[number]) {
        visibility.push(update)
      }
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    putImageData: () => {},
  } as unknown as CanvasRenderingContext2D)
  const serialize = vi
    .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockReturnValue('data:image/png;base64,AA==')
  const cleanups: (() => void)[] = []
  const mount = (size: number) => {
    const host = document.createElement('div')
    let width = size
    Object.defineProperties(host, { offsetWidth: { get: () => width }, offsetHeight: { value: 200 } })
    document.body.append(host)
    const dispose = refract(host)
    const index = visibility.length - 1
    const view = (...values: boolean[]) =>
      visibility[index](values.map((isIntersecting) => ({ isIntersecting })))
    view(true)
    cleanups.push(() => {
      dispose()
      host.remove()
    })
    return {
      host,
      view,
      dispose,
      resize: (w: number) => {
        width = w
        resizes[index]()
      },
    }
  }
  return { mount, serialize, cleanup: () => cleanups.forEach((fn) => fn()) }
}
const maps = () => Array.from(document.querySelectorAll<SVGFilterElement>('filter[id^="f1-optics-"]'))

it('sizes the backdrop to the actual plate and pools by rendered bounds rather than texture size', () => {
  const { mount, serialize, cleanup } = renderer()
  try {
    const a = mount(480),
      b = mount(480)
    expect(serialize).toHaveBeenCalledOnce()
    expect(maps()).toHaveLength(1)
    const [map] = maps()
    expect(map).toHaveAttribute('filterUnits', 'userSpaceOnUse')
    for (const node of [map, map.firstElementChild]) {
      expect(node).toHaveAttribute('width', '480')
      expect(node).toHaveAttribute('height', '200')
    }
    a.resize(720)
    expect(maps().map((f) => f.getAttribute('width'))).toEqual(['480', '720'])
    b.view(true, false)
    expect(maps()).toHaveLength(1)
    expect(b.host.style.getPropertyValue('--f1-lens-map')).toBe('')
    a.dispose()
    a.view(true)
    expect(maps()).toHaveLength(0)
  } finally {
    cleanup()
  }
})

it('leaves a usable CSS surface if canvas extraction is restricted', () => {
  const { mount, serialize, cleanup } = renderer()
  serialize.mockImplementation(() => {
    throw new DOMException('Canvas unavailable', 'SecurityError')
  })
  try {
    const { host } = mount(132)
    expect(host.style.getPropertyValue('--f1-lens-map')).toBe('')
    expect(maps()).toHaveLength(0)
  } finally {
    cleanup()
  }
})
