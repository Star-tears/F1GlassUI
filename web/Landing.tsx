import { useState, useEffect, useRef } from 'react'
import {
  Button,
  CopyButton,
  IconButton,
  Switch,
  SegmentedControl,
  Slider,
  Dialog,
  DialogClose,
  Input,
  Tooltip,
  F1Provider,
  Preference,
  useLiquidGlass,
} from 'f1glass-ui'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CodeBrackets,
  Download,
  Layers,
  LayoutGrid,
  Monitor,
  Moon,
  Plus,
  Search,
  Star,
  Sun,
  Volume,
} from 'f1glass-ui/icons'
import { version, archive, basics, agents, byKey, type ComponentName } from './catalog'
import { usePath } from './shell'
import { useText } from './i18n'
import { onCopied } from './analytics'
import { navigate } from './navigation'

function InstallLine() {
  const t = useText()
  const [manager, choose] = useState('npm')
  const cmd = manager + (manager === 'npm' ? ' install ' : ' add ') + 'f1glass-ui'
  return (
    <div className="install-line">
      <div className="install-command">
        <span aria-hidden>$</span>
        <select
          value={manager}
          aria-label={t('包管理器', 'Package manager')}
          onChange={(e) => choose(e.target.value)}
        >
          {['npm', 'pnpm', 'yarn', 'bun'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <code>{cmd.slice(manager.length)}</code>
        <CopyButton
          label={t('复制安装命令', 'Copy install command')}
          text={cmd}
          onCopy={onCopied('install_copy')}
        />
      </div>
      <Tooltip content={t('下载本地安装包', 'Download local package')}>
        <a download href={'/downloads/' + archive} aria-label={t('下载安装包', 'Download package')}>
          <Download size={18} />
        </a>
      </Tooltip>
    </div>
  )
}
export function Hero() {
  const t = useText(),
    url = usePath()
  return (
    <section className="landing-hero" aria-labelledby="product">
      <div className="hero-grid" aria-hidden />
      <div className="hero-fluid" aria-hidden />
      <div className="wrap landing-frame">
        <i className="grid-mark mark-tl" aria-hidden />
        <i className="grid-mark mark-tr" aria-hidden />
        <i className="grid-mark mark-bl" aria-hidden />
        <i className="grid-mark mark-br" aria-hidden />
        <div className="hero-core">
          <a className="hero-release" href={url('/docs/installation/#compose')}>
            <span>v{version}</span>
            {t('组合式组件与 Headless API', 'Composition and headless APIs')}
            <ChevronRight size={14} />
          </a>
          <h1 id="product" lang="en">
            <span>F1-inspired</span>{' '}
            <span>
              <em>Liquid Glass</em> Components
            </span>
          </h1>
          <p>
            {t(
              basics.length + ' 个基础组件 · ' + agents.length + ' 个 Agent 组件',
              basics.length + ' core components · ' + agents.length + ' agent components',
            )}
            <span className="hero-stat-separator"> · </span>
            <span>{t('90 枚 SVG 图标', '90 SVG icons')}</span>
          </p>
          <div className="landing-actions">
            <Button asChild size="lg">
              <a href={url('/docs/')}>
                {t('快速开始', 'Get started')}
                <ArrowRight />
              </a>
            </Button>
            <Button asChild size="lg" variant="glass">
              <a href={url('/components/')}>
                <LayoutGrid />
                {t('浏览组件', 'Components')}
              </a>
            </Button>
          </div>
          <InstallLine />
        </div>
      </div>
    </section>
  )
}

function ButtonsSample() {
  const t = useText()
  const [draft, setDraft] = useState('Studio')
  const [title, setTitle] = useState('')
  const [star, setStar] = useState(false)
  return (
    <div className="btn-demo">
      <Dialog
        title={t('新建项目', 'New project')}
        description={t('项目仅保存在这个预览中。', 'This project lives in the preview.')}
        trigger={
          <Button shape="rect" title={title || undefined}>
            {title ? <Check /> : <Plus />}
            <span>{title || t('新建项目', 'New project')}</span>
          </Button>
        }
        footer={
          <DialogClose asChild>
            <Button shape="rect" disabled={!draft.trim()} onClick={() => setTitle(draft.trim())}>
              {t('创建', 'Create')}
            </Button>
          </DialogClose>
        }
      >
        <Input
          shape="rect"
          label={t('项目名称', 'Project name')}
          value={draft}
          maxLength={12}
          onValueChange={setDraft}
        />
      </Dialog>
      <IconButton
        shape="rect"
        label={t('收藏', 'Favorite')}
        title={star ? t('取消收藏', 'Remove from favorites') : t('添加收藏', 'Add to favorites')}
        aria-pressed={star}
        onClick={() => setStar((active) => !active)}
      >
        <Star fill={star ? 'currentColor' : 'none'} />
      </IconButton>
    </div>
  )
}
function Switches() {
  const t = useText()
  return (
    <div className="two-settings">
      <Preference
        shape="rect"
        icon={<Cloud />}
        label={<label htmlFor="sync-sample">{t('自动同步', 'Auto sync')}</label>}
      >
        <Switch id="sync-sample" defaultChecked size="sm" />
      </Preference>
      <Preference
        shape="rect"
        icon={<Bell />}
        label={<label htmlFor="alerts-sample">{t('消息提醒', 'Notifications')}</label>}
      >
        <Switch id="alerts-sample" size="sm" />
      </Preference>
    </div>
  )
}
function SearchSample() {
  const t = useText(),
    url = usePath()
  const [q, set] = useState('')
  const match =
    q.trim() &&
    basics.find((i) => i.key.toLowerCase().includes(q.trim().toLowerCase()) || i.name.includes(q.trim()))
  return (
    <form
      className="search-sample"
      onSubmit={(e) => {
        e.preventDefault()
        if (match) navigate(url(match.path))
      }}
    >
      <Input
        shape="rect"
        aria-label={t('搜索组件', 'Find a component')}
        placeholder={t('搜索组件…', 'Find a component…')}
        value={q}
        onValueChange={set}
        prefix={<Search />}
      />
      <small role="status">
        {q &&
          (match ? (
            <a href={url(match.path)}>
              {match.key} <ArrowUpRight size={13} />
            </a>
          ) : (
            t('没有匹配项', 'No matches')
          ))}
      </small>
    </form>
  )
}
function PanelDemo() {
  const t = useText()
  return (
    <div ref={useLiquidGlass()} className="live-tile f1-glass f1-cut">
      <Layers size={23} />
      <span>{t('设计系统', 'Design system')}</span>
      <small>F1GlassUI · v{version}</small>
    </div>
  )
}
function Example({ name }: { name: ComponentName }) {
  const t = useText()
  if (name === 'Button') return <ButtonsSample />
  if (name === 'Switch') return <Switches />
  if (name === 'Input') return <SearchSample />
  if (name === 'Card') return <PanelDemo />
  if (name === 'Slider')
    return (
      <Slider
        label={
          <>
            <Volume size={17} />
            {t('音量', 'Volume')}
          </>
        }
        defaultValue={65}
        formatValue={(v) => v + '%'}
      />
    )
  return (
    <SegmentedControl
      shape="rect"
      label={t('外观', 'Appearance')}
      defaultValue="light"
      options={[
        { label: t('浅色', 'Light'), value: 'light', icon: <Sun /> },
        { label: t('深色', 'Dark'), value: 'dark', icon: <Moon /> },
        { label: t('系统', 'Auto'), value: 'auto', icon: <Monitor /> },
      ]}
    />
  )
}
const order: ComponentName[] = ['Button', 'SegmentedControl', 'Switch', 'Slider', 'Card', 'Input']
export function Showcase() {
  const t = useText(),
    url = usePath()
  const track = useRef<HTMLDivElement>(null)
  const [edges, show] = useState([true, false])
  useEffect(() => {
    const row = track.current!
    const measure = () =>
      show((old) => {
        const start = row.scrollLeft < 3,
          end = row.scrollWidth - row.clientWidth - row.scrollLeft < 3
        return start === old[0] && end === old[1] ? old : [start, end]
      })
    row.addEventListener('scroll', measure, { passive: true })
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : undefined
    observer?.observe(row)
    measure()
    return () => {
      row.removeEventListener('scroll', measure)
      observer?.disconnect()
    }
  }, [])
  function move(direction: number) {
    const row = track.current!
    const first = row.children[0].getBoundingClientRect(),
      second = row.children[1].getBoundingClientRect()
    row.scrollBy({
      left: (second.x - first.x) * direction,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <section aria-labelledby="showcase-title" className="showcase">
      <div className="wrap feature-top">
        <h2 id="showcase-title">
          <span className="section-glyph">
            <Layers />
          </span>
          {t('组件精选', 'Components')}
        </h2>
        <div className="feature-nav">
          <a href={url('/components/')} className="text-link">
            {t('查看全部', 'View all')}
            <ArrowUpRight />
          </a>
          <button
            type="button"
            aria-label={t('上一组组件', 'Previous examples')}
            onClick={() => move(-1)}
            disabled={edges[0]}
          >
            <ChevronLeft />
          </button>
          <button
            type="button"
            aria-label={t('下一组组件', 'Next examples')}
            onClick={() => move(1)}
            disabled={edges[1]}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
      <div
        className="demo-track"
        ref={track}
        role="region"
        aria-label={t('交互示例', 'Live examples')}
        tabIndex={0}
      >
        {order.map((name) => (
          <article key={name} className={'show-tile sample-' + name}>
            <F1Provider
              theme={name === 'Switch' || name === 'Card' ? 'dark' : 'light'}
              className="show-visual"
            >
              <Example name={name} />
            </F1Provider>
            <div className="show-label">
              <a href={url(byKey[name].path)}>
                {name}
                {t(byKey[name].name, '') && <small>{byKey[name].name}</small>}
              </a>
              <a
                href={url(byKey[name].path) + '?view=code#preview'}
                aria-label={t('示例代码 ', 'View code for ') + name}
              >
                <CodeBrackets />
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
