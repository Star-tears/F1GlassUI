import { useState, type CSSProperties, type ReactNode } from 'react'
import { useQuery, setQuery } from './query'
import { MaterialPicker, useMaterials } from './MaterialPicker'
import { supportsCut, materialPreviews, previewSource } from './material'
import {
  ArrowUpRight,
  CodeBrackets,
  Download,
  Droplet,
  ChevronDown,
  Eye,
  Image,
  Expand,
  Moon,
  Reset,
  Sun,
} from 'f1glass-ui/icons'
import {
  Button,
  CopyButton,
  Dialog,
  IconButton,
  F1Provider,
  Popover,
  SegmentedControl,
  Switch,
  Tooltip,
  type GlassMode,
} from 'f1glass-ui'
import { Code, DocTitle, DocsFrame, Heading } from './docs-ui'
import { useText } from './i18n'
import { onCopied } from './analytics'
import { useLocation, usePath } from './shell'
import { catalog, groups } from './catalog'
import { Configure, useConfiguration } from './configure'
import { Usage, Parts } from './usage'
import { demoFor } from './demos'
import { propNote } from './props'
import type { ExampleRecord } from './registry'

function Tool({
  label,
  children,
  onClick,
  pressed,
}: {
  label: string
  children: ReactNode
  onClick: () => void
  pressed?: boolean
}) {
  return (
    <Tooltip content={label}>
      <IconButton label={label} variant="ghost" aria-pressed={pressed} onClick={onClick} size="sm">
        {children}
      </IconButton>
    </Tooltip>
  )
}
function useExample(entry: ExampleRecord) {
  const { locale } = useLocation()
  const params = useQuery()
  const hasMaterial = materialPreviews.has(entry.key)
  const hasAnimation = entry.props.some((prop) => prop.name === 'animated')
  const animated = !hasAnimation || params.get('animated') !== 'false'
  const hasShape = entry.props.some((prop) => prop.name === 'shape')
  const requested = params.get('shape')
  const shape =
    hasShape && (requested === 'skew' || (requested === 'cut' && supportsCut(entry.key)))
      ? requested
      : 'rect'
  const mode = hasMaterial && params.get('glass')
  const glass: GlassMode = mode === 'frosted' || mode === 'solid' ? mode : 'liquid'
  const setting = params.get('previewTheme')
  const theme = setting === 'light' || setting === 'dark' ? setting : undefined
  return {
    params,
    hasMaterial,
    hasAnimation,
    animated,
    hasShape,
    shape,
    glass,
    theme,
    source: previewSource(entry, locale, glass, theme, animated, shape),
  } as const
}
function DownloadExample({ entry }: { entry: ExampleRecord }) {
  const { source } = useExample(entry)
  const t = useText()
  return (
    <Button size="sm" variant="ghost" asChild>
      <a
        download={entry.key + 'Example.tsx'}
        href={'data:text/plain;charset=utf-8,' + encodeURIComponent(source)}
      >
        <Download />
        {t('下载 TSX 示例', 'Download TSX example')}
      </a>
    </Button>
  )
}
function Playground({ entry }: { entry: ExampleRecord }) {
  const t = useText(),
    { theme: siteTheme, locale } = useLocation(),
    Demo = demoFor(entry.key)
  const { params, hasMaterial, hasAnimation, animated, hasShape, shape, glass, theme, source } =
    useExample(entry)
  const ButtonDemo = supportsCut(entry.key) ? demoFor(entry.key) : undefined
  const code = params.get('view') === 'code'
  function setView(showCode: boolean) {
    if (showCode) params.set('view', 'code')
    else params.delete('view')
    setQuery(params)
  }
  const [epoch, reset] = useState(0)
  const defaultScene = [
    'Button',
    'SceneIndex',
    'Panel',
    'Card',
    'Preference',
    'ButtonGroup',
    'IconButton',
    'Toggle',
    'SegmentedControl',
    'Switch',
    'Slider',
    'Tabs',
    'Drawer',
  ].includes(entry.key)
  const [scene, setScene] = useState(defaultScene)
  const url = usePath()
  const names = useMaterials()
  const resolvedTheme = theme ?? (scene ? 'dark' : siteTheme)
  function setGlass(next: GlassMode) {
    if (next === 'liquid') params.delete('glass')
    else params.set('glass', next)
    setQuery(params)
  }
  const description = t('预览材质', 'Preview material')
  const preview = (
    <F1Provider
      className="live-glass"
      glass={glass}
      data-scene={scene || undefined}
      theme={theme ?? (scene ? 'dark' : undefined)}
    >
      <div className="live-example" data-demo={entry.key} key={epoch}>
        {ButtonDemo ? (
          <ButtonDemo shape={shape} />
        ) : (
          <Demo animated={animated} shape={shape === 'cut' ? undefined : shape} />
        )}
      </div>
    </F1Provider>
  )
  return (
    <section id="preview" className="playground">
      <h2 className="f1-sr">{t('交互预览', 'Playground')}</h2>
      <div className="preview-bar">
        <div className="preview-modes">
          <button type="button" aria-pressed={!code} onClick={() => setView(false)}>
            <Eye />
            {t('预览', 'Preview')}
          </button>
          <button type="button" aria-pressed={code} onClick={() => setView(true)}>
            <CodeBrackets />
            {t('代码', 'Code')}
          </button>
        </div>
        <div className="preview-tools">
          {!code && (
            <>
              {hasMaterial && (
                <Popover
                  label={description}
                  className="material-popup"
                  side="top"
                  align="end"
                  trigger={
                    <button
                      type="button"
                      className="material-trigger"
                      title={description}
                      aria-label={description + ' · ' + names[glass]}
                    >
                      <Droplet size={16} />
                      <span>{names[glass]}</span>
                      <ChevronDown size={12} />
                    </button>
                  }
                >
                  <strong>{description}</strong>
                  <MaterialPicker label={description} value={glass} onChange={setGlass} />
                  <div>
                    <code>glass="{glass}"</code>
                    <a href={url('/docs/design/#glass')}>
                      {t('对照演示', 'Compare')} <ArrowUpRight size={14} />
                    </a>
                  </div>
                </Popover>
              )}
              <Tool
                label={t('切换预览背景', 'Toggle backdrop')}
                onClick={() => setScene(!scene)}
                pressed={scene}
              >
                <Image />
              </Tool>
              <Tool
                label={t('切换预览主题', 'Toggle preview theme')}
                onClick={() => {
                  params.set('previewTheme', resolvedTheme === 'dark' ? 'light' : 'dark')
                  setQuery(params)
                }}
              >
                {resolvedTheme === 'light' ? <Moon /> : <Sun />}
              </Tool>
              <Tool
                label={t('重置预览', 'Reset preview')}
                onClick={() => {
                  reset(epoch + 1)
                  params.delete('previewTheme')
                  params.delete('animated')
                  params.delete('shape')
                  setGlass('liquid')
                  setScene(defaultScene)
                }}
              >
                <Reset />
              </Tool>
              <Dialog
                title={entry.key}
                className="wide-preview"
                trigger={
                  <IconButton size="sm" label={t('放大预览', 'Expand preview')} variant="ghost">
                    <Expand />
                  </IconButton>
                }
              >
                {preview}
              </Dialog>
            </>
          )}
          <CopyButton
            label={t('复制示例', 'Copy example')}
            text={source}
            onCopy={onCopied('code_copy')}
          />
        </div>
      </div>
      {/* Plain text gives a direct code link its real line count while the
          highlighter loads. The live preview remains the default HTML. */}
      {!code && (
        <div className="snippet entry-code" data-material={hasMaterial || undefined}>
          <div className="snippet-top">
            <CodeBrackets />
            {entry.key}Example.tsx
          </div>
          <pre>
            <code
              style={
                {
                  '--wrapped-lines': previewSource(entry, locale, 'solid').trimEnd().split('\n').length,
                } as CSSProperties
              }
            >
              {source}
            </code>
          </pre>
        </div>
      )}
      {code ? <Code file={entry.key + 'Example.tsx'}>{source}</Code> : preview}
      {hasShape && (
        <div className="preview-setting">
          <div className="preview-shape">
            <span>{t('轮廓', 'Shape')}</span>
            <SegmentedControl
              label={t('预览轮廓', 'Preview shape')}
              shape="rect"
              size="sm"
              value={shape}
              options={[
                { value: 'rect', label: t('矩形', 'Rect') },
                { value: 'skew', label: t('斜边', 'Skew') },
                ...(ButtonDemo ? [{ value: 'cut', label: t('切角', 'Cut') }] : []),
              ]}
              onValueChange={(value) => {
                if (value === 'rect') params.delete('shape')
                else params.set('shape', value)
                setQuery(params)
              }}
            />
          </div>
          <code>{`shape="${shape}"`}</code>
        </div>
      )}
      {hasAnimation && (
        <div className="preview-setting">
          <Switch
            size="sm"
            label={t('进出场动画', 'Enter and exit animations')}
            checked={animated}
            onCheckedChange={(enabled) => {
              if (enabled) params.delete('animated')
              else params.set('animated', 'false')
              setQuery(params)
            }}
          />
          <code>{`animated={${animated}}`}</code>
        </div>
      )}
      {entry.assets.length > 0 && (
        <div className="asset-note">
          <Download />
          {t('示例图片解压到 public 目录。', 'Extract the example images into public.')}{' '}
          <a href="/downloads/scenes.zip" download>
            {t('下载图片', 'Download assets')}
          </a>
        </div>
      )}
    </section>
  )
}
export function Detail({ entry }: { entry: ExampleRecord }) {
  const { locale } = useLocation(),
    t = useText(),
    url = usePath()
  const group = groups[entry.group]
  const configuration = useConfiguration(entry.key)
  const related = catalog.filter((i) => i.group === entry.group && i.key !== entry.key).slice(0, 3)
  const sections: [string, string][] = [
    ['preview', t('交互预览', 'Playground')],
    ['usage', t('如何使用', 'Usage')],
    ['api', 'API'],
    ['related', t('相关组件', 'Related')],
  ]
  if (configuration) sections.splice(2, 0, ['variants', t('调整属性', 'Configure props')])
  const hasParts = !!entry.parts?.length
  if (hasParts) sections.splice(sections.length - 2, 0, ['parts', t('子组件', 'Parts')])
  return (
    <DocsFrame toc={sections}>
      <DocTitle
        title={entry.key}
        subtitle={locale === 'zh' ? entry.name : undefined}
        section={t(group[0], group[1])}
        link={entry.agent ? '/agents/' : '/components/'}
      >
        {entry.description[locale]}
      </DocTitle>
      <Playground entry={entry} />
      <Heading id="usage">{t('如何使用', 'Usage')}</Heading>
      <Usage entry={entry} />
      {entry.agent && (
        <a className="inline-doc-link" href={url('/docs/agent/')}>
          {t('连接文本流与工具授权', 'Connect a stream and tool approvals')}
          <ArrowUpRight />
        </a>
      )}
      {configuration && <Configure name={entry.key} model={configuration} />}
      {hasParts && (
        <>
          <Heading id="parts">{t('子组件', 'Parts')}</Heading>
          <Parts entry={entry} />
        </>
      )}
      <Heading id="api">API</Heading>
      <div className="api-intro">
        <p>{t('带 * 的参数为必填项。', 'An asterisk marks required props.')}</p>
        <a
          className="inline-doc-link"
          href={'/registry/' + entry.slug + '.json'}
          target="_blank"
          rel="noreferrer"
        >
          JSON
          <ArrowUpRight />
        </a>
      </div>
      <div className="api-wrap" tabIndex={0} role="region" aria-label={t('组件参数', 'Component props')}>
        <table className="api-table">
          <thead>
            <tr>
              <th>{t('参数', 'Prop')}</th>
              <th>{t('类型', 'Type')}</th>
              <th>{t('说明', 'Description')}</th>
            </tr>
          </thead>
          <tbody>
            {entry.props.map((p) => {
              const [zh, en] = propNote(entry.key, p.name)
              return (
                <tr key={p.name}>
                  <td>
                    <code>{p.name}</code>
                    {p.required && <span className="required">*</span>}
                  </td>
                  <td>
                    <code>{p.type}</code>
                  </td>
                  <td>{t(zh, en)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {Object.keys(entry.definitions).length > 0 && (
        <details className="type-details">
          <summary>
            {t('相关类型', 'Referenced types')}
            <span>{Object.keys(entry.definitions).join(', ')}</span>
          </summary>
          <Code file="Types.ts">{Object.values(entry.definitions).join('\n\n')}</Code>
        </details>
      )}
      <Heading id="related">{t('相关组件', 'Related components')}</Heading>
      <div className="related">
        {related.map((item) => (
          <a href={url(item.path)} key={item.key}>
            {item.key}
            <ArrowUpRight />
          </a>
        ))}
      </div>
      <DownloadExample entry={entry} />
    </DocsFrame>
  )
}
