import { describe, it, vi, expect } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { F1Provider } from 'f1glass-ui'
import { useConfiguration, Configure } from '../web/configure'
import { Workflow } from '../web/Workflow'
import { Shell } from '../web/shell'
import { Hero } from '../web/Landing'
import { Home } from '../web/Home'
import { Guide } from '../web/guides'
import { paletteKey } from '../web/recipes'
import { pageMeta } from '../web/meta'
import { ThemeEditor } from '../web/ThemeEditor'
import { basics, agents, catalog, href, parseURL, routes } from '../web/catalog'
import { demoFor } from '../web/demos'
import { renderToString } from 'react-dom/server'

describe('documentation as a consumer', () => {
  it.each(['en', 'zh'] as const)('toggles both favorite controls in %s', async (locale) => {
    const user = userEvent.setup()
    const { container } = render(
      <Shell path="/" locale={locale}>
        <Home />
      </Shell>,
    )
    for (const selector of ['.btn-demo', '.agent-live']) {
      const group = within(container.querySelector<HTMLElement>(selector)!)
      const button = group.getByRole('button', { name: locale === 'zh' ? '收藏' : 'Favorite' })
      for (const pressed of [true, false]) {
        await user.click(button)
        expect(button).toHaveAttribute('aria-pressed', String(pressed))
        expect(button.querySelector('svg')).toHaveAttribute('fill', pressed ? 'currentColor' : 'none')
        const action =
          locale === 'zh'
            ? pressed
              ? '取消收藏'
              : '添加收藏'
            : pressed
              ? 'Remove from favorites'
              : 'Add to favorites'
        expect(button).toHaveAttribute('title', action)
      }
    }
  })
  it('keeps the initial Button demo interactive and loads another demo on request', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Shell path="/" locale="en">
        <Home />
      </Shell>,
    )
    const preview = within(container.querySelector<HTMLElement>('.agent-live')!)
    await user.click(preview.getByRole('button', { name: 'Save changes' }))
    expect(preview.getByRole('button', { name: 'Saved' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'How do I use Switch?' }))
    const autosave = await screen.findByRole('switch', { name: 'Autosave' })
    expect(autosave.closest('.agent-live')).not.toBeNull()
    expect(autosave).toBeChecked()
    await user.click(autosave)
    expect(autosave).not.toBeChecked()
  })
  it.each(['zh', 'en'] as const)('keeps the %s search toolbar aligned across sizes', async (locale) => {
    const user = userEvent.setup()
    render(
      <Shell path="/docs/design/" locale={locale}>
        <Guide />
      </Shell>,
    )
    const form = screen.getByRole('search')
    const toolbar = within(form)
    const input = toolbar.getByRole('searchbox')
    expect(form.querySelectorAll('[data-shape="rect"]')).toHaveLength(3)
    await user.type(input, 'Button')
    for (const size of ['md', 'sm', 'lg']) {
      const option = toolbar.getByRole('radio', { name: size })
      if (size !== 'md') await user.click(option)
      expect(option).toBeChecked()
      expect(toolbar.getByRole('radiogroup')).toHaveAttribute('data-size', size)
      expect(input.closest('[data-slot="input-frame"]')).toHaveAttribute('data-size', size)
      expect(toolbar.getByRole('button')).toHaveAttribute('data-size', size)
    }
    expect(new FormData(form as HTMLFormElement).get('q')).toBe('Button')
    expect(form).toHaveAttribute('action', href('/components/', locale))
  })
  it('keeps the chosen volume when the popover is reopened', async () => {
    const user = userEvent.setup()
    const Demo = demoFor('Popover')
    render(<Demo />)
    const trigger = screen.getByRole('button', { name: 'Audio' })
    await user.click(trigger)
    const volume = await screen.findByRole('slider', { name: 'Volume' })
    expect(volume).toHaveValue('60')
    fireEvent.change(volume, { target: { value: '87' } })
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('slider')).toBeNull()
    await user.click(trigger)
    expect(await screen.findByRole('slider')).toHaveValue('87')
  })
  it.each(['zh', 'en'] as const)('starts with a stable Preference in %s', async (locale) => {
    const user = userEvent.setup()
    const { container } = render(
      <Shell path="/docs/" locale={locale}>
        <Guide />
      </Shell>,
    )
    const row = container.querySelector<HTMLElement>('.quick-preview .f1-preference')!
    const toggle = within(row).getByRole('switch', {
      name: locale === 'zh' ? '桌面通知' : 'Notifications',
    })
    expect(toggle).toBeChecked()
    await user.click(toggle)
    expect(toggle).not.toBeChecked()
    await user.keyboard(' ')
    expect(toggle).toBeChecked()
    expect(within(row).getByRole('switch')).toBe(toggle)
    expect(container.querySelector('pre[aria-label="App.tsx"]')).toHaveTextContent('<Preference')
  })
  it.each(['zh', 'en'] as const)('saves and copies colors in the %s quick start', async (locale) => {
    const user = userEvent.setup()
    const zh = locale === 'zh'
    function open() {
      const { container, unmount } = render(
        <Shell path="/docs/" locale={locale}>
          <Guide />
        </Shell>,
      )
      fireEvent.click(container.querySelector('.type-details summary')!)
      return { controls: within(container.querySelector<HTMLElement>('.quick-palette')!), unmount }
    }
    const favorite = zh ? '收藏钴蓝' : 'Save Cobalt'
    const copy = zh ? '复制色值 #2762D8' : 'Copy #2762D8'
    const { controls, unmount } = open()
    const star = controls.getByRole('button', { name: favorite })
    const button = controls.getByRole('button', { name: copy })
    await user.click(star)
    expect(star).toHaveAttribute('aria-pressed', 'true')
    expect(controls.getByText(zh ? '已收藏 1' : '1 saved')).toBeVisible()
    expect(controls.getByRole('button', { name: copy })).toBe(button)
    await user.click(button)
    expect(await navigator.clipboard.readText()).toBe('#2762D8')
    expect(button).toHaveAccessibleName(zh ? '已复制' : 'Copied')
    expect(localStorage.getItem(paletteKey)).toBe('#2762D8')
    unmount()
    const restored = open().controls.getByRole('button', { name: favorite })
    expect(restored).toHaveAttribute('aria-pressed', 'true')
    await user.click(restored)
    expect(restored).toHaveAttribute('aria-pressed', 'false')
    expect(localStorage.getItem(paletteKey)).toBe('')
  })
  it('keeps the hex value selectable when storage and clipboard access are restricted', async () => {
    const user = userEvent.setup()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Private session')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Private session')
    })
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValueOnce(new Error('Denied'))
    const { container } = render(
      <Shell path="/docs/" locale="en">
        <Guide />
      </Shell>,
    )
    await user.click(container.querySelector('.type-details summary')!)
    const controls = within(container.querySelector<HTMLElement>('.quick-palette')!)
    const star = controls.getByRole('button', { name: 'Save Racing red' })
    await user.click(star)
    expect(star).toHaveAttribute('aria-pressed', 'true')
    const button = controls.getByRole('button', { name: 'Copy #ED2423' })
    await user.click(button)
    expect(button).toHaveAccessibleName('Copy failed. Select the text manually.')
    expect(controls.getByText('#ED2423')).toBeVisible()
  })
  it.each(['zh', 'en'] as const)('uses the same F1 and Liquid Glass title in %s', (locale) => {
    render(
      <Shell path="/" locale={locale}>
        <Hero />
      </Shell>,
    )
    const headline = screen.getByRole('heading', { level: 1 })
    expect(headline).toHaveAttribute('lang', 'en')
    expect(headline.textContent).toBe('F1-inspired Liquid Glass Components')
    expect(headline.firstElementChild?.textContent).toBe('F1-inspired')
    expect(pageMeta('/', locale).title).toBe('F1GlassUI · ' + headline.textContent)
    const hero = within(screen.getByRole('region', { name: headline.textContent! }))
    expect(hero.getByRole('paragraph').textContent).toBe(
      locale === 'zh'
        ? `${basics.length} 个基础组件 · ${agents.length} 个 Agent 组件 · 90 枚 SVG 图标`
        : `${basics.length} core components · ${agents.length} agent components · 90 SVG icons`,
    )
  })
  it.each(['zh', 'en'] as const)(
    'provides the %s notices link and a scroll-aware return button',
    async (locale) => {
      const user = userEvent.setup()
      const name = locale === 'zh' ? '返回顶部' : 'Back to top'
      vi.stubGlobal('scrollY', 0)
      vi.stubGlobal('matchMedia', () => ({
        matches: locale === 'zh',
        addEventListener() {},
        removeEventListener() {},
      }))
      try {
        render(
          <Shell path="/docs/" locale={locale}>
            <main id="main" />
          </Shell>,
        )
        const main = screen.getByRole('main')
        const scroll = vi.spyOn(main, 'scrollIntoView')
        const footer = within(screen.getByRole('contentinfo'))
        const notices = footer.getByRole('link', {
          name: locale === 'zh' ? '第三方许可' : 'Third-party notices',
        })
        expect(notices).toHaveAttribute('href', '/notices.txt')
        expect(notices).toHaveAttribute('target', '_blank')
        expect(screen.queryByRole('button', { name })).toBeNull()
        vi.stubGlobal('scrollY', 640)
        fireEvent.scroll(window)
        const button = screen.getByRole('button', { name })
        await user.click(button)
        expect(main).toHaveFocus()
        expect(scroll).toHaveBeenCalledWith({
          block: 'start',
          behavior: locale === 'zh' ? 'instant' : 'smooth',
        })
        vi.stubGlobal('scrollY', 0)
        fireEvent.scroll(window)
        expect(button).not.toBeInTheDocument()
      } finally {
        vi.unstubAllGlobals()
      }
    },
  )
  it('round trips both languages for every page', () => {
    expect(href('/', 'en')).toBe('/')
    expect(href('/', 'zh')).toBe('/zh/')
    expect(parseURL('/')).toEqual({ locale: 'en', path: '/' })
    expect(parseURL('/zh')).toEqual({ locale: 'zh', path: '/' })
    expect(new Set(routes).size).toBe(routes.length)
    expect(basics.length + agents.length).toBe(catalog.length)
    for (const path of routes) {
      expect(parseURL('/en' + path)).toEqual({ locale: 'en', path })
      for (const locale of ['zh', 'en'] as const) {
        expect(parseURL(href(path, locale) + 'index.html')).toEqual({ path, locale })
      }
    }
  })
  it('keeps the configured example and URL context across locales', async () => {
    const user = userEvent.setup()
    history.replaceState(null, '', '/zh/components/button/?view=code#variants')
    function Page() {
      const model = useConfiguration('Button')!
      return <Configure name="Button" model={model} />
    }
    render(
      <Shell path="/components/button/" locale="zh">
        <Page />
      </Shell>,
    )
    await user.click(screen.getByRole('switch', { name: 'loading' }))
    await user.click(screen.getByRole('link', { name: /切换到英文/ }))
    expect(location.pathname + location.search + location.hash).toBe(
      '/components/button/?view=code#variants',
    )
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
    history.replaceState(null, '', '/')
  })
  it('renders every public preview on a server', () => {
    for (const entry of catalog) {
      const Demo = demoFor(entry.key)
      expect(
        renderToString(
          <F1Provider locale="zh">
            <Demo />
          </F1Provider>,
        ),
      ).toContain('f1-')
    }
  })
  it('synchronizes the props editor with the displayed source', async () => {
    const user = userEvent.setup()
    function Preview() {
      const model = useConfiguration('Button')!
      return <Configure name="Button" model={model} />
    }
    const { container } = render(<Preview />)
    expect(screen.getByRole('button', { name: 'Save changes' })).toHaveAttribute('data-shape', 'rect')
    await user.click(screen.getByRole('combobox', { name: /shape/ }))
    await user.click(await screen.findByRole('option', { name: 'cut' }))
    expect(screen.getByRole('button', { name: 'Save changes' })).toHaveAttribute('data-shape', 'cut')
    expect(container.querySelector('pre')?.textContent).toContain('shape="cut"')
    await user.click(screen.getByRole('combobox', { name: /shape/ }))
    await user.click(await screen.findByRole('option', { name: 'skew' }))
    expect(screen.getByRole('button', { name: 'Save changes' })).toHaveAttribute('data-shape', 'skew')
    expect(container.querySelector('pre')?.textContent).toContain('shape="skew"')
    await user.click(screen.getByRole('switch', { name: 'disabled' }))
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeDisabled()
    expect(container.querySelector('pre')?.textContent).toContain('disabled={true}')
    await user.click(screen.getByRole('button', { name: 'Reset props' }))
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Save changes' })).toHaveAttribute('data-shape', 'rect')
    expect(container.querySelector('pre')?.textContent).toContain('shape="rect"')
    expect(container.querySelector('pre')?.textContent).toContain('disabled={false}')
  })
  it('keeps a theme preview isolated and exports the same tokens', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <F1Provider locale="en" theme="dark">
        <ThemeEditor />
      </F1Provider>,
    )
    const preview = container.querySelector('.theme-demo') as HTMLElement
    await user.click(screen.getByRole('button', { name: /Preset 4/ }))
    await user.click(screen.getByRole('radio', { name: 'Light' }))
    fireEvent.change(screen.getByRole('slider', { name: 'Blur' }), { target: { value: 36 } })
    const caps = screen.getByRole('switch', { name: 'Rectangular frame' })
    const width = screen.getByRole('slider', { name: 'Facet width' })
    expect(width).toHaveValue('4')
    expect(screen.getByRole('slider', { name: 'Seam width' })).toHaveValue('4')
    fireEvent.change(width, { target: { value: 0 } })
    fireEvent.change(screen.getByRole('slider', { name: 'Seam width' }), { target: { value: 3 } })
    expect(preview.querySelectorAll('[data-shape="rect"]')).toHaveLength(3)
    expect(preview.style.getPropertyValue('--f1-cap-width')).toBe('0px')
    expect(width).toHaveAttribute('aria-valuetext', 'Triangle')
    expect(preview.style.getPropertyValue('--f1-accent')).toBe('#2762d8')
    expect(preview.getAttribute('data-f1-theme')).toBe('light')
    expect(preview.style.getPropertyValue('--f1-blur')).toBe('36px')
    expect(container.firstElementChild?.getAttribute('data-f1-theme')).toBe('dark')
    const css = decodeURIComponent(
      screen.getByRole('link', { name: 'Download CSS' }).getAttribute('href')!,
    )
    expect(css).toContain('--f1-accent: #2762d8')
    expect(css).toContain('--f1-blur: 36px')
    expect(css).toContain('--f1-cap-gap: 3px')
    expect(css).toContain('--f1-cap-width: 0px')
    expect(container.querySelector('pre[aria-label="Example.tsx"]')).toHaveTextContent('shape="rect"')
    await user.click(caps)
    expect(width).toBeDisabled()
    expect(preview.querySelector('[data-shape="rect"]')).toBeNull()
    expect(preview.style.getPropertyValue('--f1-cap-width')).toBe('')
    expect(container.querySelector('pre[aria-label="Example.tsx"]')).toHaveTextContent('shape="skew"')
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(caps).toBeChecked()
    expect(width).toHaveValue('4')
    expect(preview.style.getPropertyValue('--f1-cap-gap')).toBe('4px')
    expect(preview.style.getPropertyValue('--f1-blur')).toBe('24px')
  })
  it('never generates a download until an approved workflow completes', () => {
    vi.useFakeTimers()
    try {
      const { container } = render(<Workflow />)
      const root = within(container)
      const click = (name: string) => fireEvent.click(root.getByRole('button', { name }))
      click('Deny')
      act(() => vi.advanceTimersByTime(2000))
      expect(root.queryByRole('link')).toBeNull()
      click('Try again')
      click('Allow once')
      click('Stop')
      act(() => vi.advanceTimersByTime(2000))
      expect(root.queryByRole('link')).toBeNull()
      click('Try again')
      click('Allow once')
      act(() => vi.advanceTimersByTime(2000))
      const link = root.getByRole('link', { name: 'Download CSV' })
      expect(link).toHaveAttribute('download', 'tasks.csv')
      expect(decodeURIComponent(link.getAttribute('href')!)).toContain('Studio,9,12')
    } finally {
      vi.useRealTimers()
    }
  })
})
