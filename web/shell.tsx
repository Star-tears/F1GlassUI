import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from 'react'
import {
  BookOpen,
  ArrowUpRight,
  ArrowUp,
  Boxes,
  ChevronRight,
  Command,
  Translate,
  Menu,
  Moon,
  Search,
  Sun,
  Terminal,
  Workflow,
} from 'f1glass-ui/icons'
import {
  CommandPalette,
  Drawer,
  F1Provider,
  IconButton,
  Kbd,
  Tooltip,
  useLiquidGlass,
  type Locale,
  type Theme,
} from 'f1glass-ui'
import { navigate, requestPage, revealAnchor, updateMetadata } from './navigation'
import { catalog, nav, guides, github, href, groups, version } from './catalog'
import { useText } from './i18n'
import { trackLink, trackPage } from './analytics'
import { AnalyticsSettings } from './AnalyticsSettings'

type Location = { locale: Locale; path: string }
const LocationContext = createContext<Location & { theme: Theme }>({
  locale: 'en',
  path: '/',
  theme: 'light',
})
export const useLocation = () => useContext(LocationContext)
export function usePath() {
  const { locale } = useLocation()
  return (path: string) => href(path, locale)
}
export function Brand() {
  const url = usePath()
  return (
    <a href={url('/')} className="brand" aria-label="F1GlassUI">
      <img src="/mark.svg" alt="" width="34" height="34" />
      <span>
        F1Glass<span className="brand-end">UI</span>
      </span>
    </a>
  )
}
export function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" aria-hidden="true">
      <path d="M12 .65a11.65 11.65 0 0 0-3.68 22.7c.58.1.8-.25.8-.56l-.02-2.18c-3.24.72-3.92-1.36-3.92-1.36-.53-1.35-1.3-1.7-1.3-1.7-1.06-.73.08-.72.08-.72 1.17.08 1.79 1.2 1.79 1.2 1.04 1.79 2.74 1.27 3.4.97.11-.75.41-1.27.75-1.56-2.59-.28-5.31-1.29-5.31-5.75 0-1.27.46-2.31 1.2-3.13-.11-.3-.51-1.49.12-3.09 0 0 .98-.31 3.22 1.19a11.08 11.08 0 0 1 5.86 0c2.24-1.5 3.22-1.19 3.22-1.19.63 1.6.23 2.79.12 3.09.75.82 1.2 1.86 1.2 3.13 0 4.48-2.72 5.46-5.33 5.75.43.37.8 1.08.8 2.19l-.02 3.16c0 .31.22.67.81.56A11.65 11.65 0 0 0 12 .65z" />
    </svg>
  )
}
function Header({
  theme,
  onTheme,
  onLocale,
}: {
  theme: Theme
  onTheme: () => void
  onLocale: (next: Locale) => void
}) {
  const { locale, path } = useLocation(),
    t = useText(),
    url = usePath()
  const [menuOpen, showMenu] = useState(false)
  useEffect(() => {
    showMenu(false)
  }, [path])
  const closeMenu = (e: React.MouseEvent<HTMLElement>) => {
    if ((e.target as Element).closest('a[href]')) showMenu(false)
  }
  const items = useMemo(() => {
    const all = [...nav, ...guides].filter(
      ([route], i, arr) => arr.findIndex(([r]) => r === route) === i,
    )
    return [
      ...all.map(([route, zh, en]) => ({
        label: locale === 'zh' ? zh : en,
        value: href(route, locale),
        keywords: zh + ' ' + en,
        icon: route === '/skills/' ? <Terminal /> : <BookOpen />,
        group: 'F1GlassUI',
      })),
      ...catalog.map((c) => ({
        value: href(c.path, locale),
        label: locale === 'zh' ? c.key + ' · ' + c.name : c.key,
        keywords: c.name + ' ' + groups[c.group].join(' ') + ' ' + c.description[locale],
        group: groups[c.group][locale === 'zh' ? 0 : 1],
        icon: c.agent ? <Workflow /> : <Boxes />,
      })),
    ]
  }, [locale])
  const toggle = locale === 'zh' ? 'en' : 'zh'
  const links = nav.map(([route, zh, en]) => (
    <a key={route} href={url(route)} aria-current={path.startsWith(route) ? 'page' : undefined}>
      {t(zh, en)}
    </a>
  ))
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <Brand />
        <nav className="desktop-navigation" aria-label={t('主导航', 'Main')}>
          {links}
        </nav>
        <div className="header-tools">
          <CommandPalette
            hotkey="k"
            title={t('搜索文档与组件', 'Search documentation')}
            placeholder={t('输入组件名或关键词…', 'Search by keyword…')}
            items={items}
            onSelect={navigate}
            trigger={
              <button
                ref={useLiquidGlass<HTMLButtonElement>(undefined, 'tint')}
                className="search-trigger f1-skew"
                type="button"
                aria-keyshortcuts="Meta+k Control+k"
              >
                <Search />
                <span>{t('搜索文档…', 'Search docs…')}</span>
                <span className="search-mobile-label f1-sr">{t('搜索文档', 'Search docs')}</span>
                <Kbd aria-hidden>
                  <Command size={12} />
                  <span>Ctrl</span> K
                </Kbd>
              </button>
            }
          />
          <a
            className="top-action language"
            href={href(path, toggle)}
            onClick={(event) => {
              // Preserve the current filter, example view and section across locales.
              const destination = new URL(href(path, toggle), window.location.href)
              destination.search = window.location.search
              destination.hash = window.location.hash
              event.currentTarget.href = destination.href
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey)
                return
              event.preventDefault()
              if (requestPage(destination)) return
              history.pushState(history.state, '', destination)
              onLocale(toggle)
            }}
            hrefLang={toggle === 'zh' ? 'zh-CN' : 'en'}
            aria-label={t('EN · 切换到英文', '中文 · Switch to Chinese')}
            title={t('English', '简体中文')}
          >
            <Translate />
            <span>{t('EN', '中文')}</span>
          </a>
          <button
            className="top-action"
            type="button"
            onClick={onTheme}
            aria-label={
              theme === 'dark'
                ? t('切换为亮色主题', 'Use light theme')
                : t('切换为暗色主题', 'Use dark theme')
            }
          >
            <Sun className="to-light" />
            <Moon className="to-dark" />
          </button>
          <span className="header-separator" />
          <a
            className="top-action github"
            href={github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
          >
            <GitHubMark />
          </a>
          <Drawer
            open={menuOpen}
            onOpenChange={showMenu}
            title={t('导航', 'Navigation')}
            code="F1GlassUI"
            className="site-menu"
            trigger={
              <IconButton
                label={t('打开菜单', 'Open menu')}
                className="menu-trigger"
                variant="ghost"
                size="sm"
              >
                <Menu />
              </IconButton>
            }
          >
            <nav className="mobile-nav" onClick={closeMenu}>
              {links}
              <a href={github} target="_blank" rel="noreferrer">
                <GitHubMark />
                GitHub
              </a>
            </nav>
            <div className="mobile-guide-links" onClick={closeMenu}>
              {guides.map(([path, zh, en]) => (
                <a key={path} href={url(path)}>
                  {t(zh, en)}
                  <ChevronRight />
                </a>
              ))}
            </div>
          </Drawer>
        </div>
      </div>
    </header>
  )
}
function BackToTop() {
  const t = useText()
  const label = t('返回顶部', 'Back to top')
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const update = () => setVisible(window.scrollY > 200)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  if (!visible) return null
  return (
    <Tooltip content={label} side="left">
      <IconButton
        className="back-to-top"
        label={label}
        size="lg"
        variant="contrast"
        onClick={() => revealAnchor('#main', true)}
      >
        <ArrowUp />
      </IconButton>
    </Tooltip>
  )
}

function SiteFooter() {
  const t = useText(),
    url = usePath()
  return (
    <footer className="site-footer">
      <div className="wrap foot-content">
        <div>
          <Brand />
          <small>v{version} &nbsp; / &nbsp; React 18 & 19</small>
        </div>
        <div>
          <strong>{t('组件库', 'Library')}</strong>
          <a href={url('/components/')}>{t('基础组件', 'Components')}</a>
          <a href={url('/agents/')}>Agent UI</a>
          <a href={url('/themes/')}>{t('主题编辑器', 'Theme editor')}</a>
        </div>
        <div>
          <strong>{t('指南', 'Guides')}</strong>
          <a href={url('/docs/')}>{t('快速开始', 'Quick start')}</a>
          <a href={url('/docs/design/')}>{t('设计原则', 'Design language')}</a>
          <a href={url('/docs/agent/')}>{t('接入智能体', 'Agent integration')}</a>
        </div>
        <div>
          <strong>{t('开发资源', 'Resources')}</strong>
          <a href={url('/skills/')}>Skills</a>
          <a href="/llms.txt">llms.txt</a>
          <a href={github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
      <div className="wrap foot-end">
        <span>© 2026 Star-tears</span>
        <a href="/licenses/MIT.txt" target="_blank" rel="noreferrer">
          {t('MIT 许可', 'MIT License')}
          <ArrowUpRight size={13} />
        </a>
        <a href={t('/licenses/brand.zh-CN.txt', '/licenses/brand.txt')} target="_blank" rel="noreferrer">
          {t('品牌资产', 'Brand assets')}
          <ArrowUpRight size={13} />
        </a>
        <a href="/notices.txt" target="_blank" rel="noreferrer">
          {t('第三方许可', 'Third-party notices')}
          <ArrowUpRight size={13} />
        </a>
        <AnalyticsSettings />
      </div>
      <BackToTop />
    </footer>
  )
}
export function Shell({ locale: initialLocale, path, children }: Location & { children: ReactNode }) {
  const [override, setLocale] = useState<Locale>()
  const locale = override ?? initialLocale
  const [theme, set] = useState<Theme>('light')
  useEffect(() => {
    set(document.documentElement.dataset.f1Theme === 'light' ? 'light' : 'dark')
    updateMetadata(new URL(href(path, locale), location.href), path, locale)
  }, [locale, path])
  useEffect(() => {
    trackPage(path, locale)
  }, [path, locale])
  useEffect(() => {
    document.addEventListener('click', trackLink)
    return () => document.removeEventListener('click', trackLink)
  }, [])
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.f1Theme = next
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', next === 'light' ? '#fff' : '#0b0c10')
    set(next)
    try {
      localStorage.setItem('f1glass-appearance', next)
    } catch {
      /* Persistent storage unavailable */
    }
  }
  return (
    <LocationContext.Provider value={{ locale, path, theme }}>
      <F1Provider locale={locale} id="top">
        <a className="skip" href="#main">
          {locale === 'zh' ? '跳到正文' : 'Skip to content'}
        </a>
        <Header theme={theme} onTheme={toggleTheme} onLocale={setLocale} />
        {children}
        <SiteFooter />
      </F1Provider>
    </LocationContext.Provider>
  )
}
