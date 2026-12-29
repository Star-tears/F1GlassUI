import { useState } from 'react'
import * as Icons from 'f1glass-ui/icons'
import {
  Button,
  CopyButton,
  Dialog,
  EmptyState,
  SearchInput,
  SegmentedControl,
  Slider,
} from 'f1glass-ui'
import { iconNames, iconTitles, type IconName } from './icon-list'
import { useQuery, setQuery } from './query'
import { useText } from './i18n'
import { onCopied } from './analytics'

function svgText(node: SVGSVGElement) {
  const svg = node.cloneNode(true) as SVGSVGElement
  svg.removeAttribute('xmlns')
  svg.removeAttribute('style')
  svg.removeAttribute('data-f1-icon')
  return new XMLSerializer().serializeToString(svg)
}

const shades = [
  ['currentColor', '跟随文字', 'Inherit text color'],
  ['#df3032', '朱红', 'Vermilion'],
  ['#3464dc', '钴蓝', 'Cobalt'],
  ['#0b9279', '青绿', 'Jade'],
  ['#8950d5', '紫罗兰', 'Violet'],
] as const
type Shade = (typeof shades)[number][0]
type Appearance = { duo: boolean; weight: number; shade: Shade }
function properties(appearance: Appearance) {
  return {
    strokeWidth: appearance.weight,
    ...(appearance.duo ? {} : { depth: 0 }),
    ...(appearance.shade === 'currentColor'
      ? {}
      : appearance.duo
        ? { accent: appearance.shade }
        : { color: appearance.shade }),
  }
}
function Palette({
  appearance,
  change,
}: {
  appearance: Appearance
  change: (value: Appearance) => void
}) {
  const t = useText()
  return (
    <div
      className="symbol-palette"
      role="group"
      aria-label={appearance.duo ? t('细节色', 'Accent color') : t('线条色', 'Stroke color')}
    >
      {shades.map(([shade, zh, en]) => (
        <button
          type="button"
          key={shade}
          aria-label={t(zh, en)}
          title={t(zh, en)}
          aria-pressed={appearance.shade === shade}
          onClick={() => change({ ...appearance, shade })}
        >
          <span style={{ backgroundColor: shade }} data-auto={shade === 'currentColor' || undefined} />
        </button>
      ))}
    </div>
  )
}
function Inspect({ name, appearance }: { name: IconName; appearance: Appearance }) {
  const t = useText(),
    Icon = Icons[name]
  const [size, resize] = useState(24)
  const [format, change] = useState('React')
  const [svg, setSVG] = useState('')
  const attrs = properties(appearance)
  const options = Object.entries({ size, ...attrs })
    .map(
      ([key, value]) =>
        key + '=' + (typeof value === 'string' ? JSON.stringify(value) : '{' + value + '}'),
    )
    .join(' ')
  const source = 'import { ' + name + " } from 'f1glass-ui/icons'\n\n<" + name + ' ' + options + ' />'
  const text = format === 'React' ? source : svg
  return (
    <div className="symbol-panel">
      <div className="symbol-stage">
        <small aria-hidden>
          {size} × {size}
        </small>
        <Icon
          size={size}
          {...attrs}
          ref={(el) => {
            if (el) setSVG(svgText(el))
          }}
        />
      </div>
      <Slider
        min={12}
        max={96}
        step={2}
        label={t('尺寸', 'Size')}
        value={size}
        onValueChange={resize}
        formatValue={(n) => n + 'px'}
      />
      <div className="symbol-actions">
        <SegmentedControl
          label={t('代码格式', 'Format')}
          size="sm"
          options={[
            { value: 'React', label: 'React' },
            { value: 'SVG', label: 'SVG' },
          ]}
          value={format}
          onValueChange={change}
        />
        <CopyButton text={text} onCopy={onCopied('icon_copy')} />
      </div>
      <pre tabIndex={0}>
        <code>{text}</code>
      </pre>
      <Button variant="contrast" asChild>
        <a download={name + '.svg'} href={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)}>
          <Icons.Download />
          {t('下载 SVG', 'Download SVG')}
        </a>
      </Button>
    </div>
  )
}
export function IconLibrary() {
  const t = useText()
  const params = useQuery()
  const query = params.get('q') ?? ''
  const [appearance, set] = useState<Appearance>({ duo: true, weight: 1.7, shade: '#df3032' })
  const selection = params.get('icon') as IconName | null
  const selected = selection && iconNames.includes(selection) ? selection : null
  // The URL clears immediately. Preserve the inspector until the exit animation ends.
  const [closing, setClosing] = useState<IconName | null>(null)
  const inspected = selected ?? closing
  function search(value: string) {
    if (value) params.set('q', value)
    else params.delete('q')
    setQuery(params)
  }
  function select(value: IconName | null) {
    if (value) params.set('icon', value)
    else params.delete('icon')
    setQuery(params)
  }
  const visible = iconNames.filter((name) =>
    (name + ' ' + iconTitles[name]).toLowerCase().includes(query.toLowerCase().trim()),
  )
  return (
    <main className="wrap library-page icon-page" id="main">
      <div className="library-heading">
        <div className="library-title">
          <div className="f1-code-label">F1GlassUI / SVG</div>
          <h1>
            {t('图标', 'Icons')} <sup>{iconNames.length}</sup>
          </h1>
          <p>
            {t(
              '基于 24 单位网格绘制。调整配色、线宽和尺寸，再复制代码或下载 SVG。',
              'Drawn on a 24-unit grid. Customize the color, stroke and size, then copy the code or download the SVG.',
            )}
          </p>
        </div>
        <Button variant="contrast" asChild>
          <a href="/downloads/f1glass-icons.zip" download>
            <Icons.Download />
            {t('下载全部 SVG', 'Download all SVGs')}
          </a>
        </Button>
      </div>
      <div className="symbol-controls">
        <SearchInput
          aria-label={t('搜索图标', 'Search icons')}
          placeholder={t('按中英文名称搜索…', 'Search icons…')}
          value={query}
          onValueChange={search}
        />
        <Palette appearance={appearance} change={set} />
        <Slider
          label={t('线宽', 'Stroke')}
          min={1}
          max={2.5}
          step={0.1}
          value={appearance.weight}
          onValueChange={(weight) => set({ ...appearance, weight })}
        />
        <SegmentedControl
          size="sm"
          label={t('图标样式', 'Icon style')}
          options={[
            { value: 'duo', label: t('双色', 'Duotone') },
            { value: 'mono', label: t('线性', 'Line') },
          ]}
          value={appearance.duo ? 'duo' : 'mono'}
          onValueChange={(v) => set({ ...appearance, duo: v === 'duo' })}
        />
      </div>
      <div className="symbol-grid">
        {visible.map((name) => {
          const Icon = Icons[name]
          return (
            <button
              type="button"
              key={name}
              onClick={() => select(name)}
              aria-haspopup="dialog"
              className="symbol-tile"
            >
              <Icon size={24} {...properties(appearance)} />
              <span>{name}</span>
            </button>
          )
        })}
      </div>
      {!visible.length && (
        <EmptyState
          title={t('没有匹配的图标', 'No matching icons')}
          icon={<Icons.Search />}
          action={<Button onClick={() => search('')}>{t('清空搜索', 'Clear search')}</Button>}
        />
      )}
      <Dialog
        code="f1glass-ui/icons"
        open={!!selected}
        onOpenChange={(open) => {
          if (!open && selected) {
            setClosing(selected)
            select(null)
          }
        }}
        title={inspected ? t(iconTitles[inspected] + ' · ', '') + inspected : t('图标', 'Icon')}
      >
        {inspected && <Inspect name={inspected} appearance={appearance} />}
      </Dialog>
    </main>
  )
}
