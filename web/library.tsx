import { memo, useEffect, useState, useRef } from 'react'
import { useQuery, setQuery } from './query'
import { ArrowRight, ArrowUpRight, BookOpen, LayoutGrid, List, Search } from 'f1glass-ui/icons'
import { Button, EmptyState, F1Provider, IconButton, SearchInput } from 'f1glass-ui'
import { useText } from './i18n'
import { agents, basics, groups, type Group, type PageItem } from './catalog'
import { demoFor } from './demos'
import { usePath, useLocation } from './shell'

// A direct load hydrates complete previews from the static page. During a
// client transition keep every link in the DOM but only mount nearby demos.
const Tile = memo(function Tile({
  item,
  mode,
  priority,
}: {
  item: PageItem
  mode: 'grid' | 'list'
  priority: boolean
}) {
  const tile = useRef<HTMLElement>(null)
  const [visible, show] = useState(
    () =>
      typeof document === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      !document.documentElement.dataset.navigated,
  )
  const renderNow = visible || priority
  useEffect(() => {
    if (renderNow || mode === 'list' || !tile.current) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return
        observer.disconnect()
        show(true)
      },
      { rootMargin: '400px 0px' },
    )
    observer.observe(tile.current)
    return () => observer.disconnect()
  }, [renderNow, mode])

  const Demo = demoFor(item.key)
  const url = usePath(),
    t = useText()
  const photo = ['Card', 'Panel', 'SceneIndex', 'ButtonGroup', 'Preference', 'AgentCard'].includes(
    item.key,
  )
  const compact = ['Calendar', 'AgentChat', 'RunTrace', 'ToolCall', 'Artifact'].includes(item.key)
  const preview = (
    <div className="catalog-render" data-compact={compact || undefined} data-component={item.key}>
      <Demo />
    </div>
  )
  return (
    <article className="catalog-tile" ref={tile}>
      {mode === 'grid' && (
        <div className="catalog-stage" data-photo={photo || undefined} inert aria-hidden>
          {renderNow && (photo ? <F1Provider theme="dark">{preview}</F1Provider> : preview)}
        </div>
      )}
      <a href={url(item.path)} className="catalog-go">
        <div>
          <h2>{item.key}</h2>
          {t(item.name, '') && <span>{item.name}</span>}
        </div>
        {mode === 'list' && <p>{t(item.description.zh, item.description.en)}</p>}
        <ArrowUpRight aria-hidden />
      </a>
    </article>
  )
})
export function Library({ agent }: { agent: boolean }) {
  const t = useText(),
    url = usePath(),
    { locale } = useLocation()
  const items = agent ? agents : basics
  const params = useQuery()
  const query = params.get('q') ?? ''
  const category = params.get('group') as Group
  const group = items.some((i) => i.group === category) ? category : 'all'
  const mode = params.get('view') === 'list' ? 'list' : 'grid'
  const sections = Array.from(new Set(items.map((i) => i.group)))
  const matches = items.filter(
    (item) =>
      (group === 'all' || item.group === group) &&
      query
        .toLocaleLowerCase()
        .trim()
        .split(/\s+/)
        .every((q) =>
          [item.key, item.name, item.slug, ...groups[item.group], item.description[locale]]
            .join(' ')
            .toLocaleLowerCase()
            .includes(q),
        ),
  )
  function update(g: Group | 'all', q: string, m: 'list' | 'grid') {
    const next = new URLSearchParams()
    if (g !== 'all') next.set('group', g)
    if (q) next.set('q', q)
    if (m === 'list') next.set('view', m)
    setQuery(next)
  }
  return (
    <main id="main" className="wrap library-page">
      <div className="library-heading">
        <div className="library-title">
          <div className="f1-code-label">{agent ? 'Agent components' : 'Component library'}</div>
          <h1>
            {agent ? 'Agent UI' : t('基础组件', 'Components')} <sup>{items.length}</sup>
          </h1>
          <p>
            {agent
              ? t(
                  '从第一条消息到工具执行与产物交付，按工作流程选择组件。',
                  'Build the conversation, tool and output stages of your agent workflow.',
                )
              : t(
                  '选择组件，试用交互并复制可运行的 React 示例。',
                  'Choose a component to try it out and copy a working React example.',
                )}
          </p>
        </div>
        <Button asChild variant="contrast">
          <a href={url(agent ? '/docs/agent/' : '/docs/')}>
            <BookOpen />
            {agent ? t('接入指南', 'Integration guide') : t('快速开始', 'Quick start')}
            <ArrowRight />
          </a>
        </Button>
      </div>
      <div className="gallery-controls">
        <SearchInput
          aria-label={t('筛选组件', 'Filter components')}
          placeholder={t('搜索组件…', 'Search components…')}
          value={query}
          onValueChange={(q) => update(group, q, mode)}
        />
        <div className="filter-row" role="group" aria-label={t('组件分类', 'Categories')}>
          <button
            type="button"
            aria-pressed={group === 'all'}
            onClick={() => update('all', query, mode)}
          >
            {t('全部', 'All')}
          </button>
          {sections.map((g) => (
            <button
              type="button"
              key={g}
              aria-pressed={group === g}
              onClick={() => update(g, query, mode)}
            >
              {t(groups[g][0], groups[g][1])}
            </button>
          ))}
        </div>
        <div className="view-switch">
          <span role="status">
            {matches.length} {t('个结果', matches.length === 1 ? 'result' : 'results')}
          </span>
          <IconButton
            size="sm"
            variant="ghost"
            label={t('网格视图', 'Grid view')}
            aria-pressed={mode === 'grid'}
            onClick={() => update(group, query, 'grid')}
          >
            <LayoutGrid />
          </IconButton>
          <IconButton
            size="sm"
            variant="ghost"
            label={t('列表视图', 'List view')}
            aria-pressed={mode === 'list'}
            onClick={() => update(group, query, 'list')}
          >
            <List />
          </IconButton>
        </div>
      </div>
      {matches.length ? (
        <div className={'catalog-' + mode}>
          {matches.map((item, index) => (
            <Tile priority={index < 10} mode={mode} item={item} key={item.key} />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Search />}
          title={t('没有匹配的组件', 'No matching components')}
          action={
            <Button onClick={() => update('all', '', mode)}>{t('重置筛选', 'Clear filters')}</Button>
          }
        />
      )}
      <div className="gallery-next">
        <a href={url(agent ? '/components/' : '/agents/')} className="text-link">
          {agent ? t('浏览基础组件', 'Explore core components') : t('浏览 Agent UI', 'Explore Agent UI')}
          <ArrowRight />
        </a>
      </div>
    </main>
  )
}
