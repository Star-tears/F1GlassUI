// @vitest-environment-options {"url":"https://f1glass-ui.sky-crafting.com/"}
import { afterEach, describe, expect, it, vi } from 'vitest'
import { channelFor, trackPage, trackLink, onCopied, setAnalyticsEnabled } from '../web/analytics'
import { endpoint, siteOrigin } from '../web/metrics'
import { archive, installDialog } from '../web/catalog'

afterEach(() => {
  vi.unstubAllGlobals()
  setAnalyticsEnabled(false)
  setAnalyticsEnabled(true)
  history.replaceState(null, '', '/')
})

describe('website usage events', () => {
  it('allows only known channel labels and distinguishes the shared README from its host', () => {
    const readme = new URL('/?utm_source=readme', siteOrigin)
    expect(channelFor(readme, 'https://github.com/Star-tears/F1GlassUI').source).toBe('github')
    expect(channelFor(readme, 'https://www.npmjs.com/package/f1glass-ui').source).toBe('npm')
    expect(channelFor(readme, '').source).toBe('readme')
    const home = new URL(siteOrigin)
    expect(channelFor(home, 'https://www.google.com/search?q=foo')).toMatchObject({
      source: 'google',
      medium: 'organic',
    })
    expect(channelFor(home, 'https://notgithub.com')).toMatchObject({ source: 'other' })
    expect(channelFor(home, siteOrigin).source).toBe('direct')
    expect(
      channelFor(new URL('/?utm_source=private&utm_campaign=test%40example.org', home), ''),
    ).toMatchObject({ source: 'other', campaign: 'other' })
    expect(installDialog).toBe('npx shadcn@latest add ' + siteOrigin + '/r/dialog.json')
  })

  it('retains attribution after a committed route change, counts only successful copies and strips input', () => {
    const post = vi.fn().mockResolvedValue(new Response())
    vi.stubGlobal('fetch', post)
    history.replaceState(
      null,
      '',
      '/?utm_source=X&utm_medium=social&utm_campaign=launch&q=secret#private',
    )
    trackPage('/', 'en')
    trackPage('/', 'en')
    history.replaceState(null, '', '/zh/components/dialog/?view=code')
    trackPage('/components/dialog/', 'zh')
    onCopied('code_copy')(false)
    onCopied('code_copy')(true)
    trackPage('/not-a-route/', 'zh')
    expect(post).toHaveBeenCalledTimes(3)
    for (const [url, options] of post.mock.calls) {
      expect(url).toBe(endpoint)
      expect(options).toMatchObject({
        method: 'POST',
        keepalive: true,
        credentials: 'omit',
        referrerPolicy: 'origin',
      })
    }
    const channel = { source: 'x', medium: 'social', campaign: 'launch' }
    expect(post.mock.calls.map(([, o]) => JSON.parse(o.body))).toEqual([
      { ...channel, action: 'entry', page: '/' },
      { ...channel, action: 'page_view', page: '/zh/components/dialog/' },
      { ...channel, action: 'code_copy', page: '/zh/components/dialog/' },
    ])
  })

  it('classifies downloads without sending data URLs or filenames', () => {
    const post = vi.fn().mockResolvedValue(new Response())
    vi.stubGlobal('fetch', post)
    trackPage('/themes/', 'en')
    const a = document.createElement('a')
    a.innerHTML = '<span>Download</span>'
    a.addEventListener('click', (e) => {
      trackLink(e)
      e.preventDefault()
    })
    for (const name of ['f1glass-theme.css', 'DialogExample.tsx', 'Star.svg', archive]) {
      a.download = name
      a.href = 'data:text/plain,secret'
      a.firstElementChild!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }))
    }
    expect(post.mock.calls.map(([, o]) => JSON.parse(o.body).action)).toEqual([
      'entry',
      'theme_download',
      'example_download',
      'icon_download',
      'package_download',
    ])
    expect(JSON.stringify(post.mock.calls)).not.toContain('secret')
  })

  it('honors browser privacy signals, user preferences and automation, and tolerates network failures', () => {
    const post = vi.fn().mockRejectedValue(new Error('offline'))
    vi.stubGlobal('fetch', post)
    for (const signal of [{ globalPrivacyControl: true }, { doNotTrack: '1' }, { webdriver: true }]) {
      vi.stubGlobal('navigator', signal)
      trackPage('/', 'en')
    }
    vi.stubGlobal('navigator', {})
    setAnalyticsEnabled(false)
    trackPage('/', 'en')
    expect(post).not.toHaveBeenCalled()
    setAnalyticsEnabled(true)
    trackPage('/', 'en')
    setAnalyticsEnabled(false)
    onCopied('install_copy')(true)
    expect(post).toHaveBeenCalledTimes(1)
  })
})
