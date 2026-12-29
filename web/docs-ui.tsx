import { useState, useEffect, useRef, type ReactNode } from 'react'
import { Highlight } from 'prism-react-renderer'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Boxes,
  ChevronRight,
  CodeBrackets,
  Download,
  ListTree,
  Search,
  Terminal,
  Workflow,
} from 'f1glass-ui/icons'
import { Button, CopyButton, Drawer, SearchInput } from 'f1glass-ui'
import { catalog, guides, groups, agents, basics, archive, type PageItem } from './catalog'
import { useText } from './i18n'
import { onCopied, type CopyAction } from './analytics'
import { usePath, useLocation } from './shell'

export function Code({
  children,
  language = 'tsx',
  file,
  copyEvent = 'code_copy',
}: {
  copyEvent?: CopyAction
  children: string
  language?: 'tsx' | 'css' | 'json' | 'bash' | 'text'
  file?: string
}) {
  const t = useText()
  return (
    <div className="snippet" data-language={language}>
      <div className="snippet-top">
        {language === 'bash' ? <Terminal /> : <CodeBrackets />}
        {file ?? (language === 'bash' ? 'Shell' : language.toUpperCase())}
        <CopyButton onCopy={onCopied(copyEvent)} text={children} label={t('复制代码', 'Copy code')} />
      </div>
      <pre tabIndex={0} aria-label={file ?? t('示例代码', 'Example code')}>
        <code>
          {language === 'bash' || language === 'text' ? (
            children
          ) : (
            <Highlight language={language} code={children} theme={{ plain: {}, styles: [] }}>
              {({ tokens }) =>
                tokens.map((line, i) => (
                  <span key={i} className="code-line">
                    {line.map((token, j) => (
                      <span key={j} className={token.types.join(' ')}>
                        {token.empty ? '' : token.content}
                      </span>
                    ))}
                    {i < tokens.length - 1 ? '\n' : ''}
                  </span>
                ))
              }
            </Highlight>
          )}
        </code>
      </pre>
    </div>
  )
}
export function DownloadButton() {
  const t = useText()
  return (
    <Button asChild>
      <a href={'/downloads/' + archive} download>
        <Download />
        {t('下载组件包', 'Download package')}
      </a>
    </Button>
  )
}
function SideMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { path } = useLocation(),
    url = usePath(),
    t = useText()
  const [q, set] = useState('')
  const list = useRef<HTMLElement>(null)
  const filter = (s: string) => s.toLowerCase().includes(q.toLowerCase().trim())
  useEffect(() => {
    const menu = list.current,
      active = menu?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!active || !menu) return
    if (
      active.offsetTop < menu.scrollTop ||
      active.offsetTop + active.offsetHeight > menu.scrollTop + menu.clientHeight
    )
      menu.scrollTop = active.offsetTop - menu.clientHeight / 2
  }, [path])
  const block = (name: string, items: PageItem[], link: string) => {
    const sections = Array.from(new Set(items.map((i) => i.group)))
    const visible = items.filter((item) =>
      filter(item.key + ' ' + item.name + ' ' + groups[item.group].join(' ')),
    )
    if (!visible.length) return null
    return (
      <div className="side-category">
        <a className="side-title" href={url(link)}>
          {items === agents ? <Workflow /> : <Boxes />}
          {name}
          <span>{items.length}</span>
        </a>
        {sections.map((group) => {
          const links = visible.filter((i) => i.group === group)
          return links.length ? (
            <div key={group} className="side-block">
              <strong>{t(groups[group][0], groups[group][1])}</strong>
              {links.map((item) => (
                <a
                  href={url(item.path)}
                  key={item.key}
                  aria-current={path === item.path ? 'page' : undefined}
                >
                  {item.key}
                </a>
              ))}
            </div>
          ) : null
        })}
      </div>
    )
  }
  const matchedGuides = guides.filter(([p, zh, en]) => filter(p + ' ' + zh + ' ' + en))
  const body = [
    block(t('基础组件', 'Components'), basics, '/components/'),
    block('Agent UI', agents, '/agents/'),
  ]
  return (
    <div className="docs-menu">
      <SearchInput
        size="sm"
        aria-label={t('筛选目录', 'Filter navigation')}
        placeholder={t('筛选目录', 'Filter pages')}
        value={q}
        onValueChange={set}
      />
      <nav
        className="docs-tree"
        onClick={(event) => {
          if ((event.target as Element).closest('a[href]')) onNavigate?.()
        }}
        aria-label={t('文档目录', 'Documentation')}
        ref={list}
      >
        {matchedGuides.length > 0 && (
          <div className="side-block">
            <div className="side-title">
              <BookOpen />
              {t('指南', 'Guides')}
            </div>
            {matchedGuides.map(([p, zh, en]) => (
              <a key={p} href={url(p)} aria-current={p === path ? 'page' : undefined}>
                {t(zh, en)}
              </a>
            ))}
          </div>
        )}
        {body[0]}
        {body[1]}
        {!matchedGuides.length && !body.some(Boolean) && (
          <p className="f1-hint">{t('未找到页面', 'No pages found')}</p>
        )}
      </nav>
    </div>
  )
}
// Keep the documentation rail mounted while the keyed article changes.
export function DocsLayout({ children }: { children: ReactNode }) {
  const t = useText()
  const [open, setOpen] = useState(false)
  const { path } = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [path])
  return (
    <main className="wrap docs-layout" id="main">
      <aside className="docs-rail" aria-label={t('文档导航', 'Documentation sidebar')}>
        <SideMenu />
      </aside>
      <div className="doc-mobile-open">
        <Drawer
          open={open}
          onOpenChange={setOpen}
          title={t('目录', 'Contents')}
          code="F1GlassUI"
          trigger={
            <Button variant="glass" size="sm">
              <ListTree />
              {t('目录', 'Contents')}
            </Button>
          }
        >
          <SideMenu onNavigate={() => setOpen(false)} />
        </Drawer>
      </div>
      {children}
    </main>
  )
}
export function DocsFrame({ children, toc = [] }: { children: ReactNode; toc?: [string, string][] }) {
  const t = useText(),
    { path } = useLocation(),
    url = usePath()
  const [active, set] = useState('')
  const item = catalog.find((i) => i.path === path)
  const prev = item ? catalog[catalog.indexOf(item) - 1] : null
  const next = item ? catalog[catalog.indexOf(item) + 1] : null
  const index = guides.findIndex(([p]) => p === path)
  const previousGuide = index > 0 ? guides[index - 1] : null
  const nextGuide = index >= 0 ? guides[index + 1] : null
  useEffect(() => {
    function scroll() {
      const section = toc
        .filter(([id]) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 150)
        .pop()
      set(section?.[0] ?? toc[0]?.[0] ?? '')
    }
    scroll()
    document.addEventListener('scroll', scroll, { passive: true })
    return () => document.removeEventListener('scroll', scroll)
  }, [toc])
  return (
    <>
      <article className="doc-page">
        {children}
        <div className="doc-neighbours">
          {prev ? (
            <a href={url(prev.path)}>
              <ArrowLeft />
              {prev.key}
            </a>
          ) : previousGuide ? (
            <a href={url(previousGuide[0])}>
              <ArrowLeft />
              {t(previousGuide[1], previousGuide[2])}
            </a>
          ) : (
            <span />
          )}
          {next ? (
            <a href={url(next.path)}>
              {next.key}
              <ArrowRight />
            </a>
          ) : nextGuide ? (
            <a href={url(nextGuide[0])}>
              {t(nextGuide[1], nextGuide[2])}
              <ArrowRight />
            </a>
          ) : (
            <a href={url('/components/')}>
              {t('基础组件', 'Components')}
              <ArrowRight />
            </a>
          )}
        </div>
      </article>
      <aside className="page-nav" aria-label={t('本页内容', 'On this page')}>
        <strong>{t('本页内容', 'On this page')}</strong>
        {toc.map(([id, label]) => (
          <a href={'#' + id} key={id} aria-current={active === id ? 'location' : undefined}>
            {label}
          </a>
        ))}
        <a className="toc-search" href={url(item?.agent ? '/agents/' : '/components/')}>
          <Search />
          {t('组件目录', 'Browse library')}
        </a>
      </aside>
    </>
  )
}
export function DocTitle({
  title,
  subtitle,
  section,
  link,
  children,
}: {
  title: string
  subtitle?: string
  section: string
  link?: string
  children: ReactNode
}) {
  const t = useText(),
    url = usePath()
  return (
    <header className="doc-title">
      <div className="doc-crumb">
        <a href={url(link ?? '/docs/')}>
          {link ? (link === '/agents/' ? 'Agent UI' : t('组件', 'Components')) : t('文档', 'Docs')}
        </a>
        <ChevronRight />
        {section}
      </div>
      <h1>
        {title}
        {subtitle && <span>{subtitle}</span>}
      </h1>
      <p>{children}</p>
    </header>
  )
}
export function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 className="doc-heading" id={id}>
      <a href={'#' + id}>{children}</a>
    </h2>
  )
}
