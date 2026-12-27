import { describe, it, expect, vi, afterEach } from 'vitest'
import { createRoot } from 'react-dom/client'
import { act } from '@testing-library/react'
import { installNavigation, routeForLink, requestPage, preparePage } from '../web/navigation'
import { routes } from '../web/catalog'

afterEach(() => {
  vi.unstubAllGlobals()
  history.replaceState(null, '', '/')
})
describe('static routes and client navigation', () => {
  it('enhances every known URL without taking over downloads or new tabs', () => {
    const anchor = document.createElement('a')
    for (const route of routes) {
      anchor.href = route
      expect(routeForLink(anchor)?.pathname).toBe(route)
      anchor.href = '/zh' + route + '?view=code#preview'
      expect(routeForLink(anchor)?.hash).toBe('#preview')
    }
    for (const link of [
      'https://example.com/',
      '/downloads/f1glass-icons.zip',
      '/llms.txt',
      '/missing/',
      'mailto:owner@example.com',
      '/registry/card.json',
    ]) {
      anchor.href = link
      expect(routeForLink(anchor)).toBeNull()
    }
    anchor.href = '/components/'
    anchor.target = '_blank'
    expect(routeForLink(anchor)).toBeNull()
    anchor.target = '_self'
    anchor.download = 'page'
    expect(routeForLink(anchor)).toBeNull()
  })
  it('lets only the latest navigation commit and uses the same header; reduces motion on request', async () => {
    vi.stubGlobal('matchMedia', () => ({
      matches: true,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    history.replaceState(null, '', '/')
    const mount = document.createElement('div')
    document.body.append(mount)
    const root = createRoot(mount)
    await act(async () => {
      root.render(await preparePage(new URL(location.href)))
    })
    const original = mount.querySelector('header')
    const dispose = installNavigation(root)
    try {
      const path = '/icons/'
      await preparePage(new URL(path, location.href))
      await act(async () => {
        requestPage('/themes/')
        requestPage('/agents/')
        requestPage(path)
      })
      await vi.waitFor(() => expect(location.pathname).toBe(path))
      expect(mount.querySelector('header')).toBe(original)
      expect(mount.querySelectorAll('.symbol-tile').length).toBeGreaterThan(80)
      expect(document.documentElement.dataset.travel).toBeUndefined()
    } finally {
      dispose()
      await act(async () => root.unmount())
      mount.remove()
    }
  })
})

it('commits the destination even if the rendering timeline never delivers a last frame', async () => {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }))
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const mount = document.createElement('div')
  document.body.append(mount)
  const root = createRoot(mount)
  await act(async () => {
    root.render(<main id="main">Before</main>)
  })
  await preparePage(new URL('/icons/', location.href))
  const descriptor = Object.getOwnPropertyDescriptor(Element.prototype, 'animate')
  const cancel = vi.fn()
  const animate = vi.fn(() => ({ finished: new Promise<void>(() => {}), cancel, finish() {} }))
  Object.defineProperty(Element.prototype, 'animate', { configurable: true, value: animate })
  const dispose = installNavigation(root)
  try {
    await act(async () => {
      requestPage('/icons/')
      await vi.waitFor(() => expect(location.pathname).toBe('/icons/'), { timeout: 1600 })
      await vi.waitFor(() => expect(document.documentElement.dataset.travel).toBeUndefined(), {
        timeout: 1600,
      })
      expect(mount.querySelector('[data-f1-leaving]')).toBeNull()
    })
    expect(animate).toHaveBeenCalledTimes(2)
    expect(cancel).toHaveBeenCalledTimes(2)
    expect(mount.querySelector('h1')).toHaveTextContent('Icons')
  } finally {
    dispose()
    await act(async () => root.unmount())
    mount.remove()
    if (descriptor) Object.defineProperty(Element.prototype, 'animate', descriptor)
    else Reflect.deleteProperty(Element.prototype, 'animate')
  }
})

it('restores the catalog query even when the route component stays mounted', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const mount = document.createElement('div')
  document.body.append(mount)
  const root = createRoot(mount)
  history.replaceState(null, '', '/components/?q=Button&view=list')
  await act(async () => {
    root.render(await preparePage(new URL(location.href)))
  })
  const dispose = installNavigation(root)
  const query = () => mount.querySelector<HTMLInputElement>('.gallery-controls input')!.value
  try {
    expect(query()).toBe('Button')
    expect(mount.querySelector('.catalog-stage')).toBeNull()
    for (const link of [
      '/components/',
      '/components/?q=Switch&view=list',
      '/zh/components/?q=Switch&view=list',
    ]) {
      await act(async () => {
        requestPage(link)
      })
      expect(location.pathname + location.search).toBe(link)
      expect(query()).toBe(link.includes('Switch') ? 'Switch' : '')
      expect(!!mount.querySelector('.catalog-stage')).toBe(!link.includes('list'))
    }
  } finally {
    dispose()
    await act(async () => root.unmount())
    mount.remove()
  }
})
