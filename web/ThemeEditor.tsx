import { useState } from 'react'
import { Bell, Check, Cloud, Download, Layers, Reset } from 'f1glass-ui/icons'
import {
  Button,
  F1Provider,
  Panel,
  Preference,
  SegmentedControl,
  Slider,
  Switch,
  type Theme,
  type GlassMode,
  type Tokens,
} from 'f1glass-ui'
import { Code, DocTitle, DocsFrame, Heading } from './docs-ui'
import { MaterialPicker } from './MaterialPicker'
import { useText } from './i18n'
import { useLocation } from './shell'
const palette = ['#ed2423', '#d85619', '#008460', '#2762d8', '#8653cc']
const defaults = { accent: palette[0], blur: 24, lean: 15, cut: 12, rect: true, capGap: 4, capWidth: 4 }
function foreground(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => Math.round(0.96 * parseInt(hex.slice(i, i + 2), 16)) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)))
  return r * 0.2126 + g * 0.7152 + b * 0.0722 > 0.179 ? '#000000' : '#ffffff'
}
export function ThemeEditor() {
  const t = useText(),
    { locale } = useLocation()
  const [values, set] = useState(defaults)
  const [theme, setTheme] = useState<Theme>('dark')
  const [glass, setGlass] = useState<GlassMode>('liquid')
  const [saved, setSaved] = useState(false)
  const { accent, blur, lean, cut, rect, capGap, capWidth } = values
  const shape = rect ? 'rect' : 'skew'
  const change = (patch: Partial<typeof values>) => {
    set({ ...values, ...patch })
    setSaved(false)
  }
  const tokens: Tokens = {
    '--f1-accent': accent,
    '--f1-on-accent': foreground(accent),
    '--f1-lean': -lean + 'deg',
    '--f1-blur': blur + 'px',
    '--f1-cut': cut + 'px',
    ...(rect && { '--f1-cap-gap': capGap + 'px', '--f1-cap-width': capWidth + 'px' }),
  }
  const entries = Object.entries(tokens)
  const css =
    '.my-glass-theme {\n' + entries.map(([k, v]) => '  ' + k + ': ' + v + ';').join('\n') + '\n}'
  const code = `import { F1Provider, Button } from 'f1glass-ui'
import 'f1glass-ui/styles.css'

export default function Example() {
  return (
    <F1Provider theme="${theme}" glass="${glass}" locale="${locale}" tokens={{
${entries.map(([k, v]) => "      '" + k + "': '" + v + "',").join('\n')}
    }}>
      <Button shape="${shape}">${t('保存更改', 'Save changes')}</Button>
    </F1Provider>
  )
}`
  return (
    <DocsFrame
      toc={[
        ['preview', t('实时预览', 'Live preview')],
        ['tokens', t('主题变量', 'Theme tokens')],
        ['react', t('在 React 中使用', 'Use in React')],
      ]}
    >
      <DocTitle section={t('设计', 'Design')} title={t('主题编辑器', 'Theme editor')}>
        {t(
          '调整强调色、玻璃模糊程度和控件轮廓。预览区会实时更新，生成的配置可以直接带回项目。',
          'Adjust accent, blur and geometry in an isolated preview. Copy the resulting configuration into your app.',
        )}
      </DocTitle>
      <div className="theme-lab" id="preview">
        <F1Provider className="theme-demo" glass={glass} theme={theme} tokens={tokens}>
          <Panel
            code="Preferences"
            title={t('通知设置', 'Notifications')}
            footer={
              <Button shape={shape} onClick={() => setSaved(true)}>
                {saved && <Check />}
                {saved ? t('已应用', 'Applied') : t('应用设置', 'Apply')}
              </Button>
            }
          >
            <Preference
              shape={shape}
              icon={<Bell />}
              label={<label htmlFor="theme-bell">{t('接收提醒', 'Reminders')}</label>}
            >
              <Switch id="theme-bell" defaultChecked onCheckedChange={() => setSaved(false)} />
            </Preference>
            <Preference
              shape={shape}
              icon={<Cloud />}
              label={<label htmlFor="theme-sync">{t('自动同步', 'Auto sync')}</label>}
            >
              <Switch id="theme-sync" onCheckedChange={() => setSaved(false)} />
            </Preference>
          </Panel>
        </F1Provider>
        <div className="theme-controls">
          <div className="theme-ctrl-heading">
            <SegmentedControl
              shape="rect"
              label={t('预览主题', 'Theme')}
              size="sm"
              variant="accent"
              options={[
                { value: 'dark', label: t('深色', 'Dark') },
                { value: 'light', label: t('浅色', 'Light') },
              ]}
              value={theme}
              onValueChange={(v) => {
                setTheme(v as Theme)
                setSaved(false)
              }}
            />
            <MaterialPicker
              label={t('玻璃材质', 'Material')}
              value={glass}
              onChange={(v) => {
                setGlass(v)
                setSaved(false)
              }}
            />
            <button
              type="button"
              className="reset-theme"
              onClick={() => {
                set(defaults)
                setTheme('dark')
                setGlass('liquid')
                setSaved(false)
              }}
            >
              <Reset />
              {t('重置', 'Reset')}
            </button>
          </div>
          <div className="color-row">
            <span>{t('强调色', 'Accent')}</span>
            <div className="swatches">
              {palette.map((value, i) => (
                <button
                  type="button"
                  style={{ background: value, color: foreground(value) }}
                  key={value}
                  aria-label={t('预设色 ', 'Preset ') + (i + 1) + ' ' + value}
                  aria-pressed={accent === value}
                  onClick={() => change({ accent: value })}
                >
                  {accent === value && <Check />}
                </button>
              ))}
            </div>
            <label className="palette-input">
              <input
                type="color"
                aria-label={t('自定义颜色', 'Custom color')}
                value={accent}
                onChange={(e) => change({ accent: e.currentTarget.value })}
              />
              {accent.toUpperCase()}
            </label>
          </div>
          <div className="theme-sliders">
            <Slider
              label={t('背景模糊', 'Blur')}
              min={0}
              max={48}
              value={blur}
              onValueChange={(v) => change({ blur: v })}
              formatValue={(v) => v + 'px'}
            />
            <Slider
              label={t('倾角', 'Angle')}
              min={0}
              max={22}
              value={lean}
              onValueChange={(v) => change({ lean: v })}
              formatValue={(v) => v + '°'}
            />
            <Slider
              label={t('切角', 'Cut')}
              min={0}
              max={24}
              value={cut}
              onValueChange={(v) => change({ cut: v })}
              formatValue={(v) => v + 'px'}
            />
            <Switch
              label={t('矩形外框', 'Rectangular frame')}
              checked={rect}
              onCheckedChange={(v) => change({ rect: v })}
            />
            <Slider
              label={t('分隔宽度', 'Seam width')}
              min={0}
              max={6}
              value={capGap}
              disabled={!rect}
              onValueChange={(v) => change({ capGap: v })}
              formatValue={(v) => v + 'px'}
            />
            <Slider
              label={t('斜面宽度', 'Facet width')}
              min={0}
              max={6}
              value={capWidth}
              disabled={!rect}
              onValueChange={(v) => change({ capWidth: v })}
              formatValue={(v) => (v ? v + 'px' : t('三角形', 'Triangle'))}
            />
          </div>
        </div>
      </div>
      <p className="material-help">
        {t(
          '悬停查看弹性缩放。按住按钮移动指针，观察高光和底板的变化。拖动开关或滑块体验回弹。磨砂模式保留模糊，实色模式关闭透明效果。',
          'Hover to see the button swell. Press and drag to move the highlight, then release to see the glass spring back. Frosted mode keeps the blur. Solid mode removes transparency.',
        )}
      </p>
      <Heading id="tokens">{t('主题变量', 'Theme tokens')}</Heading>
      <p>
        {t(
          '将这段 CSS 放在库的样式之后。把 my-glass-theme 类名传给同一层的 F1Provider。',
          'Load this CSS after the library stylesheet. Apply the my-glass-theme class to your F1Provider.',
        )}
        {rect &&
          t(
            '为需要对齐的控件设置 shape="rect"。',
            ' Set shape="rect" on the controls you want to align.',
          )}
      </p>
      <Code language="css" file="theme.css" copyEvent="theme_copy">
        {css}
      </Code>
      <Button asChild size="sm" variant="glass">
        <a download="f1glass-theme.css" href={'data:text/css;charset=utf-8,' + encodeURIComponent(css)}>
          <Download />
          {t('下载 CSS', 'Download CSS')}
        </a>
      </Button>
      <Heading id="react">{t('在 React 中使用', 'Use in React')}</Heading>
      <p>
        {t(
          '如果页面中还有弹窗或下拉菜单，使用 tokens 属性同步设置传送到页面根节点的浮层。',
          'Use the tokens prop to carry overrides to dialogs, menus and other portalled content.',
        )}
      </p>
      <Code file="Example.tsx">{code}</Code>
      <p className="note-row">
        <Layers size={16} />
        {t(
          '系统开启减少透明度时，玻璃表面会切换为实色。',
          'Reduced transparency switches glass surfaces to solid fills.',
        )}
      </p>
    </DocsFrame>
  )
}
