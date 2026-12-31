import { useState, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Boxes,
  CodeBrackets,
  Download,
  CodeFile,
  Focus,
  Layers,
  Pointer,
  Workflow as WorkflowIcon,
} from 'f1glass-ui/icons'
import {
  Button,
  Dialog,
  DialogClose,
  F1Provider,
  Kbd,
  SearchInput,
  SegmentedControl,
  Switch,
  type Size,
} from 'f1glass-ui'
import { Tabs, TabsList, TabsTrigger, TabsContent } from 'f1glass-ui/headless'
import { Code, DocsFrame, DocTitle, DownloadButton, Heading } from './docs-ui'
import {
  agents,
  basics,
  github,
  guides,
  install,
  installArchive,
  installDialog,
  archive,
  version,
} from './catalog'
import { useText } from './i18n'
import { useLocation, usePath } from './shell'
import { DrawerDemo as DrawerSample, PreferenceDemo } from './demos/basic'
import { Workflow } from './Workflow'
import { QuickPalette } from './QuickPalette'
import { GlassLab } from './GlassLab'
import { ThemeEditor } from './ThemeEditor'
import {
  firstComponent,
  headlessExample,
  paletteExample,
  agentExample,
  decisionExample,
} from './recipes'

function Page({
  intro,
  toc,
  children,
}: {
  intro: string
  toc: [string, string][]
  children: ReactNode
}) {
  const { path } = useLocation(),
    t = useText()
  const [, zh, en] = guides.find(([p]) => p === path) ?? guides[0]
  return (
    <DocsFrame toc={toc}>
      <DocTitle title={t(zh, en)} section={t('使用指南', 'Guides')}>
        {intro}
      </DocTitle>
      {children}
    </DocsFrame>
  )
}
function StarterLink() {
  const { locale } = useLocation(),
    t = useText()
  return (
    <Button asChild variant="outline">
      <a download href={'/downloads/f1glass-starter-' + locale + '.zip'}>
        <Download />
        {t('起步项目', 'Starter project')}
      </a>
    </Button>
  )
}

function QuickStart() {
  const t = useText(),
    { locale } = useLocation(),
    url = usePath()
  return (
    <Page
      intro={t(
        '用 Preference 和 Switch 做一行通知设置。试着切换开关，或者按 Tab 聚焦后用空格键切换。',
        'Build a notification setting with Preference and Switch. Click the switch or tab to it and press Space.',
      )}
      toc={[
        ['install', t('安装', 'Install')],
        ['first', t('第一个组件', 'First component')],
        ['explore', t('继续探索', 'Explore')],
      ]}
    >
      <div className="quick-preview quick-preference">
        <F1Provider locale={locale} theme="dark">
          <PreferenceDemo shape="rect" />
        </F1Provider>
      </div>
      <Heading id="install">{t('安装', 'Install')}</Heading>
      <p>
        {t(
          '在 React 18.3.1 或 19 项目中安装 npm 版。若当前版本尚未发布，可下载下方的组件包，按安装指南用本地文件试用。',
          'Install the npm package in a React 18.3.1 or 19 project. For an unpublished build, download the archive and follow the local installation steps.',
        )}
      </p>
      <Code language="bash" copyEvent="install_copy">
        {install}
      </Code>
      <div className="guide-buttons">
        <DownloadButton />
        <StarterLink />
      </div>
      <p>
        {t(
          '从空目录开始时，直接解压起步项目，在解压出的项目目录中运行 ',
          'Starting from scratch? Extract the starter, open its project directory and run ',
        )}
        <code>npm install</code>
        {t('，然后运行 ', ' followed by ')}
        <code>npm run dev</code>
        {t('。更多方式请看', '. See ')}
        <a href={url('/docs/installation/')}>{t('安装与集成', 'installation options')}</a>
        {t('。', ' for details.')}
      </p>
      <Heading id="first">{t('第一个组件', 'First component')}</Heading>
      <p>
        <a href={url('/components/preference/')}>Preference</a>
        {t(' 负责排列图标、标题和说明。把 ', ' lays out the icon, label and description. Pass a ')}
        <a href={url('/components/switch/')}>Switch</a>
        {t(
          ' 放在其中，用 defaultChecked 设置初始状态。',
          ' as its child and set the initial state with defaultChecked.',
        )}
      </p>
      <Code file="App.tsx">{firstComponent(locale)}</Code>
      <p>
        <code>F1Provider</code>
        {t(
          ' 限定样式和界面语言的范围。locale 支持 zh 和 en，theme 支持 light 和 dark。自定义标签和提示文字由应用负责翻译。',
          ' scopes appearance and built-in strings. Set locale to zh or en and theme to light or dark. Translate your own labels and hints in your app.',
        )}
      </p>
      <details className="type-details">
        <summary>
          {t('更多示例 · 收藏和复制色值', 'More examples · Save and copy colors')}
          <span>Palette.tsx + palette.css</span>
        </summary>
        <div className="quick-preview">
          <QuickPalette locale={locale} />
        </div>
        <p>
          {t(
            '点击星号收藏颜色，点击复制按钮获取色值。收藏保存在当前浏览器中。起步项目的 examples 目录包含示例和配套样式。',
            'Star a color to save it in this browser or copy its hex value. The starter includes both files in the examples directory.',
          )}
        </p>
        <a className="inline-doc-link" href="/downloads/palette.css" download>
          <Download /> {t('下载 palette.css', 'Download palette.css')}
        </a>
        <Code file="Palette.tsx">{paletteExample(locale)}</Code>
      </details>
      <Heading id="explore">{t('继续探索', 'Explore')}</Heading>
      <div className="guide-grid">
        {[
          {
            path: '/components/',
            Icon: Boxes,
            title: t('基础组件', 'Core components'),
            body: t(basics.length + ' 个控件与数据视图', basics.length + ' controls and data views'),
          },
          {
            path: '/agents/',
            Icon: WorkflowIcon,
            title: 'Agent UI',
            body: t(agents.length + ' 个智能体组件', agents.length + ' agent components'),
          },
          {
            path: '/themes/',
            Icon: Layers,
            title: t('主题编辑器', 'Theme editor'),
            body: t('试调材质并导出变量', 'Tune glass and export tokens'),
          },
          {
            path: '/skills/',
            Icon: CodeFile,
            title: 'Skills',
            body: t('让编程助手使用组件库', 'Give your coding assistant local guides'),
          },
        ].map(({ path, Icon, title, body }) => (
          <a key={path} href={url(path)}>
            <Icon />
            <strong>{title}</strong>
            <ArrowUpRight />
            <span>{body}</span>
          </a>
        ))}
      </div>
    </Page>
  )
}

function Installation() {
  const t = useText(),
    { locale } = useLocation(),
    url = usePath()
  return (
    <Page
      intro={t(
        '可以从 npm 导入组件、把可编辑的 TSX 添加到项目，或用无样式的基础组件搭配自己的设计系统。',
        'Import components from npm, add editable TSX to your app, or build your own design system with unstyled primitives.',
      )}
      toc={[
        ['existing', t('安装组件包', 'Install')],
        ['compose', t('组合子组件', 'Composition')],
        ['copy', t('添加源码', 'Editable source')],
        ['headless', t('无样式模式', 'Headless')],
        ['starter', t('新项目', 'New project')],
        ['source', t('从源码构建', 'From source')],
        ['framework', t('框架集成', 'Frameworks')],
        ['version', t('检查版本', 'Check version')],
      ]}
    >
      <Heading id="existing">{t('安装组件包', 'Install the package')}</Heading>
      <p>
        {t(
          'React 和 React DOM 需使用相同版本，支持 18.3.1 和 19.x。发布到 npm 后，在应用目录运行以下命令。',
          'Use matching React and React DOM versions, either 18.3.1 or 19.x. For a version published to npm, run this in your app.',
        )}
      </p>
      <Code language="bash" copyEvent="install_copy">
        {install}
      </Code>
      <p>
        {t('试用未发布版本时，下载 ', 'For an unpublished build, download ')}
        <code>{archive}</code>
        {t(
          ' 并放在 package.json 旁，改用本地文件安装。',
          ' next to package.json and install that file instead.',
        )}
      </p>
      <DownloadButton />
      <Code language="bash" copyEvent="install_copy">
        {installArchive}
      </Code>
      <Heading id="compose">{t('组合子组件', 'Compose the parts')}</Heading>
      <p>
        {t(
          '按功能从子路径导入组件，在应用入口引入一次玻璃样式。',
          'Import a family by its subpath and load the glass stylesheet once. ',
        )}
        <code>asChild</code>
        {t(
          ' 会把触发行为、属性与 ref 交给唯一子元素，避免按钮嵌套。',
          ' passes behavior, attributes and the ref to one child, avoiding nested buttons.',
        )}
      </p>
      <Code file="Settings.tsx">{`'use client'
import { Button } from 'f1glass-ui/button'
import {
  Dialog, DialogTrigger, DialogContent, DialogHeader,
  DialogTitle, DialogDescription, DialogFooter, DialogClose,
} from 'f1glass-ui/dialog'
import 'f1glass-ui/styles.css'

export function Settings() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>${t('设置', 'Settings')}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>${t('工作区', 'Workspace')}</DialogTitle>
          <DialogDescription>${t('更改当前项目的偏好设置。', 'Edit project preferences.')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>${t('完成', 'Done')}</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}`}</Code>
      <p>
        {t(
          '用 defaultOpen 设置初始状态，或用 open 和 onOpenChange 从外部控制。原来的 title、trigger、items 和 options 简写仍可使用。',
          'Use defaultOpen for the initial state or open and onOpenChange for controlled state. The title, trigger, items and options presets still work. ',
        )}
        <a href={url('/components/dialog/')}>{t('试用对话框', 'Try the dialog')}</a>
      </p>
      <Heading id="copy">{t('添加可编辑源码', 'Add editable source')}</Heading>
      <p>
        {t(
          '先安装组件包，再运行内置 CLI。它从本地安装包复制 TSX 和依赖的组件，并保留已有文件。项目中有 src 时默认写入 src/components/ui，否则写入 components/ui。',
          'Install the package first. The included CLI copies TSX and related components from the local package, preserving existing files. It uses src/components/ui when src exists and components/ui otherwise.',
        )}
      </p>
      <Code language="bash">
        {
          'npx f1glass-ui list\nnpx f1glass-ui add dialog button --dry-run\nnpx f1glass-ui add dialog button'
        }
      </Code>
      <p>
        {t(
          '可用 --dir 指定目录。把包导入改为本地路径后，就能直接修改布局与样式。共享逻辑和图标仍从组件包引入。',
          'Use --dir to choose a folder. Import the local files to customize markup and styles. Shared behavior and icons still come from the package.',
        )}
      </p>
      <Code>
        {
          "import { Button } from './components/ui/button'\nimport { Dialog, DialogTrigger } from './components/ui/dialog'"
        }
      </Code>
      <p>
        {t(
          '在已有的 shadcn 项目中，可以从官网直接安装对话框。其他组件的安装链接可在各自的详情页找到。',
          'In a shadcn project, install the dialog directly from the registry. Each component page links to its own registry item.',
        )}
      </p>
      <Code language="bash" copyEvent="install_copy">
        {installDialog}
      </Code>
      <a className="inline-doc-link" href="/r/registry.json" target="_blank" rel="noreferrer">
        {t('查看 shadcn 目录', 'Browse the shadcn registry')} <ArrowUpRight />
      </a>
      <Heading id="headless">{t('无样式模式', 'Headless primitives')}</Heading>
      <p>
        {t('从 ', 'Import primitives from ')}
        <code>f1glass-ui/headless</code>
        {t(
          ' 引入基础组件，无需导入玻璃样式。下方标签只使用示例 CSS，按方向键切换。浮层在这个入口需要自行组合 Portal 和 Overlay。',
          '. The tabs below use only the example CSS. Move between them with the arrow keys. Compose Portal and Overlay explicitly for dialogs in this entry.',
        )}
      </p>
      <div className="session-preview">
        <Tabs defaultValue="practice" className="session">
          <TabsList aria-label={t('比赛时段', 'Session')}>
            <TabsTrigger value="practice">{t('练习赛', 'Practice')}</TabsTrigger>
            <TabsTrigger value="race">{t('正赛', 'Race')}</TabsTrigger>
          </TabsList>
          <TabsContent value="practice">{t('周五', 'Friday')} · 14:00</TabsContent>
          <TabsContent value="race">{t('周日', 'Sunday')} · 15:00</TabsContent>
        </Tabs>
      </div>
      <Code file="Headless.tsx">{headlessExample(locale)}</Code>
      <a className="inline-doc-link" href="/downloads/session.css" download>
        <Download /> {t('下载示例样式', 'Download example CSS')}
      </a>
      <p>
        {t(
          '要保留现有组件的结构和交互，可在主入口使用 ',
          'To keep existing component markup and interactions, use ',
        )}
        <code>&lt;Headless&gt;</code>
        {t(' 或 ', ' or ')}
        <code>&lt;F1Provider unstyled&gt;</code>
        {t(
          '。两者都会关闭内置类名和玻璃特效，包括传送到别处的弹层。可以通过 className、data-slot 和控件自身的状态属性编写样式。',
          ' from the main package. Both remove built-in classes and optical effects, including in portals. Style the parts with className, data-slot and control state attributes.',
        )}
      </p>
      <Heading id="starter">{t('新项目', 'New project')}</Heading>
      <p>
        {t(
          '起步项目内置组件压缩包、Vite、TypeScript 配置和工作区示例。使用 Node.js 24，解压后进入该项目目录。',
          'The starter includes the component archive, Vite and TypeScript configuration, and a sample workspace. Use Node.js 24. Extract the ZIP, then enter the starter folder.',
        )}
      </p>
      <StarterLink />
      <Code language="bash">{'cd f1glass-starter-' + locale + '\nnpm install\nnpm run dev'}</Code>
      <Heading id="source">{t('从源码构建', 'From source')}</Heading>
      <p>
        {t(
          '有仓库读权限时，可从本地源码生成同一版本的组件包。npm pack 会先构建库和类型文件。',
          'With repository access, build the package from the checkout. npm pack builds the library and declarations before packing.',
        )}
      </p>
      <Code language="bash">{'git clone ' + github + '.git\ncd F1GlassUI\nnpm ci\nnpm pack'}</Code>
      <p>
        {t(
          '把生成的 .tgz 放入目标应用，再执行上面的本地安装命令。修改组件后重新打包并更新应用中的归档。',
          'Move the generated .tgz into your app and use the install command above. Repack after changing the library.',
        )}
      </p>
      <Heading id="framework">{t('框架集成', 'Framework integration')}</Heading>
      <p>
        {t(
          '在 Vite 的 main.tsx 或 Next.js App Router 的根布局里引入一次全局样式。在 React Server Components 应用中，把状态和事件处理函数放到客户端文件。',
          'Import the stylesheet once in your Vite entry or Next.js App Router root layout. In an RSC app, keep state and event handlers in a client module.',
        )}
      </p>
      <Code file="SettingsButton.tsx">{`'use client'
import { useState } from 'react'
import { Toggle } from 'f1glass-ui'

export function SettingsButton() {
  const [active, setActive] = useState(false)
  return (
    <Toggle pressed={active} onPressedChange={setActive}>
      ${t('自动保存', 'Autosave')}
    </Toggle>
  )
}`}</Code>
      <p>
        {t(
          '若控件只显示文字，检查入口是否包含以下导入。自定义主题应放在基础样式之后。',
          'If controls appear unstyled, check this import. Place theme overrides after it.',
        )}
      </p>
      <Code>{"import 'f1glass-ui/styles.css'"}</Code>
      <p>
        {t(
          '如需和本站相同的英文字体与数字样式，再引入可选的本地字体文件。中文会使用系统字体。',
          'To match the site’s Latin text and numerals, import the optional local fonts. Chinese text uses system fonts.',
        )}
      </p>
      <Code>{"import 'f1glass-ui/fonts.css'"}</Code>
      <Heading id="version">{t('检查版本', 'Check version')}</Heading>
      <Code language="bash">npm ls f1glass-ui react react-dom</Code>
      <p>
        {t('本站示例对应版本 ', 'This site documents version ')}
        <code>{version}</code>
        {t('。安装后可浏览', '. Continue to the ')}
        <a href={url('/components/')}>{t('全部组件', 'component library')}</a>
        {t('。', '.')}
      </p>
    </Page>
  )
}

function SizePreview() {
  const t = useText(),
    url = usePath()
  const [size, setSize] = useState<Size>('md')
  return (
    <form
      role="search"
      aria-label={t('查找基础组件', 'Find core components')}
      className="size-preview"
      action={url('/components/')}
    >
      <SegmentedControl
        shape="rect"
        label={t('控件尺寸', 'Control size')}
        options={['sm', 'md', 'lg'].map((value) => ({ value, label: value }))}
        size={size}
        value={size}
        onValueChange={(value) => setSize(value as Size)}
      />
      <SearchInput
        shape="rect"
        aria-label={t('组件名称', 'Component name')}
        name="q"
        size={size}
        placeholder={t('搜索基础组件…', 'Find a component…')}
      />
      <Button type="submit" size={size} shape="rect">
        {t('搜索', 'Search')}
        <ArrowRight />
      </Button>
    </form>
  )
}

function Design() {
  const t = useText(),
    url = usePath()
  return (
    <Page
      intro={t(
        '根据操作的用途选择轮廓。斜边突出方向，对角切口给图标和多行文字留出空间。选中状态用明暗对比和底线标明。',
        'Choose the silhouette to suit the action. Slanted edges suggest direction. Opposite corner cuts leave room for icons and multiline text. Contrast and an underline indicate selection.',
      )}
      toc={[
        ['density', t('控件尺寸', 'Control size')],
        ['geometry', t('控件轮廓', 'Control shapes')],
        ['selection', t('选择状态', 'Selection')],
        ['glass', t('玻璃材质', 'Glass surfaces')],
        ['tokens', t('变量速查', 'Token reference')],
      ]}
    >
      <Heading id="density">{t('控件尺寸', 'Control size')}</Heading>
      <p>
        {t(
          '按钮、输入框和分段选择器默认使用 md。切换下方工具栏的尺寸，比较 sm、md、lg 三档。桌面端高度依次为 26、32、40px，触屏设备上为 34、40、46px。',
          'Buttons, inputs and segmented controls default to md. Try sm, md and lg in the toolbar. Their heights are 26, 32 and 40px on desktop, and 34, 40 and 46px on touch screens.',
        )}
      </p>
      <SizePreview />
      <Heading id="geometry">{t('按用途选择轮廓', 'Choose a control shape')}</Heading>
      <p>
        {t(
          '文字按钮默认使用 15° 斜边。独立图标按钮两侧垂直，左上和右下各切 45°。',
          'Text buttons default to a 15° slant. Standalone icon buttons have straight sides and 45° cuts at the top left and bottom right. ',
        )}
        <a href={url('/agents/prompt-input/#preview')}>{t('发送按钮', 'Send')}</a>
        {t('切换为停止时，外形和尺寸保持不变。', ' keeps its size and shape when it switches to Stop.')}
      </p>
      <div className="design-sample shape-comparison">
        {(['rect', 'skew', 'cut'] as const).map((shape) => (
          <div key={shape}>
            <Button shape={shape} size="lg" asChild>
              <a
                href={url('/components/button/?shape=' + shape + '#preview')}
                aria-label={t('试用按钮', 'Try button') + ' · ' + shape}
              >
                {t('试用按钮', 'Try button')}
                <ArrowRight />
              </a>
            </Button>
            <code>{`shape="${shape}"`}</code>
          </div>
        ))}
      </div>
      <p>
        {t('工具栏和表单用 ', 'Use ')}
        <code>shape="rect"</code>
        {t(
          ' 对齐外框。梯形底色衬出图标和文字的分界。按钮组、标签页和图片选择器只在选项之间保留斜边，图标按钮和小标签使用完整底板。',
          ' to align controls in a toolbar or a form. A tonal trapezoid sets the icon apart from the label. Groups, tabs and image pickers keep the angled joins inside the frame. Icons and small badges use a single surface.',
        )}
      </p>
      <p>
        {t('在', 'Open the ')}
        <a href={url('/themes/#preview')}>{t('主题编辑器', 'theme editor')}</a>
        {t('中调整 ', ' to tune ')}
        <code>--f1-cap-width</code>
        {t(' 和 ', ' and ')}
        <code>--f1-cap-gap</code>
        {t('，对比不同的斜面宽度和间距。', ' and compare different widths and spacing.')}
      </p>
      <Heading id="selection">{t('两种选择状态', 'Two selection treatments')}</Heading>
      <div className="design-sample">
        {(['contrast', 'accent'] as const).map((variant) => (
          <div key={variant}>
            <code>{variant}</code>
            <SegmentedControl
              shape="rect"
              variant={variant}
              label={variant}
              size={variant === 'accent' ? 'sm' : 'md'}
              options={[
                { label: t('概览', 'Overview'), value: 'home' },
                { label: t('成员', 'Team'), value: 'team' },
                { label: t('设置', 'Settings'), value: 'settings' },
              ]}
            />
          </div>
        ))}
      </div>
      <p>
        {t(
          '主要模式用反色底板和常驻底线标明当前选项，切换时底线立即更新。密集的设置项使用实色底板。两种模式都可以点击、横向拖动或通过方向键切换。',
          'A contrasting plate and a steady underline mark the selected mode. The underline updates immediately. Dense settings use a solid accent. Click, drag horizontally or use arrow keys to change the selection.',
        )}
      </p>
      <Heading id="glass">{t('玻璃材质', 'Glass surfaces')}</Heading>
      <p>
        {t(
          '平移玻璃，观察透镜边缘如何折射背景文字。切换材质可对比实时折射、磨砂模糊和实色遮挡。',
          'Slide the glass over the lettering. Compare the refracted edges, the blur of frosted glass and an opaque plate.',
        )}
      </p>
      <GlassLab />
      <p>
        {t(
          '将指针移到按钮上，观察底板轻微放大。按住并移动时，高光会跟着指针走，底板沿拖动方向伸展，松开后回弹。开关和滑块通过共享的 WebGL2 渲染器绘制透镜，按钮和卡片通过 SVG 位移场折射真实背景。浏览器不支持时仍可使用 CSS 控件。',
          'Hover over a button to see it swell. Hold and move to draw the highlight across the glass. The plate stretches along the drag and springs back on release. Switches and sliders share a WebGL2 renderer. Buttons and cards refract live content through SVG displacement maps. CSS controls remain usable without these features.',
        )}
      </p>
      <Code>{`import { F1Provider, useLiquidGlass } from 'f1glass-ui'
import 'f1glass-ui/styles.css'

function Surface() {
  const ref = useLiquidGlass<HTMLDivElement>()
  return <div ref={ref} className="f1-glass f1-cut" style={{ padding: 'var(--f1-panel-padding)' }}>
    ${t('玻璃面板', 'Glass surface')}
  </div>
}

export default function Preview() {
  return <F1Provider glass="liquid"><Surface /></F1Provider>
}`}</Code>
      <p>
        {t(
          '面板、卡片和弹窗保留背景折射。按住文字或滚动内容时，外框保持不动，只有内部控件响应按压。下面的抽屉在窄屏上会铺满视口。',
          'Panels, cards and dialogs refract the background and stay still while you select text or scroll. Press feedback belongs to the controls inside. The drawer below fills the viewport on small screens.',
        )}
      </p>
      <div className="quick-preview design-glass">
        <F1Provider theme="dark">
          <DrawerSample />
        </F1Provider>
      </div>
      <p>
        {t(
          '对话框从顶部展开，菜单和下拉选项从靠近触发器的一侧展开。只有对话框（含命令面板）的顶线和抽屉的侧线在入场时滑入一次，关闭时随浮层一起消失。在',
          'Dialogs unfold from the top. Menus and option lists open from the edge nearest the trigger. Only the top line on dialogs and command palettes and the side stripe on drawers slide in. They stay in place as the layer closes. Try the switch in the ',
        )}
        <a href={url('/components/dialog/#preview')}>{t('对话框预览', 'dialog preview')}</a>
        {t('中试用动画开关，或传入 ', ' or set ')}
        <code>{'animated={false}'}</code>
        {t(
          ' 立即打开和关闭。系统开启“减少动态效果”时，浮层自动跳过这两段动画。',
          ' for instant changes. The system’s reduced motion setting skips both animations.',
        )}
      </p>
      <Heading id="tokens">{t('变量速查', 'Token reference')}</Heading>
      <div className="api-wrap" tabIndex={0} role="region" aria-label={t('设计变量', 'Design tokens')}>
        <table className="api-table">
          <thead>
            <tr>
              <th>{t('变量', 'Token')}</th>
              <th>{t('默认值', 'Default')}</th>
              <th>{t('作用', 'Use')}</th>
            </tr>
          </thead>
          <tbody>
            {[
              ['--f1-accent', '#ed2423', t('主要操作与选中线', 'Actions and selection')],
              ['--f1-lean', '-15deg', t('底板倾角', 'Plate angle')],
              ['--f1-cap-gap', '4px', t('斜面与内容的间距', 'Spacing between the facet and content')],
              ['--f1-cap-width', '4px', t('梯形窄边宽度', 'Width of the narrow edge')],
              [
                '--f1-cut',
                '12px',
                t(
                  '面板与按钮的对角切口，按钮上限为高度的 1/4',
                  'Opposite cuts on panels and buttons, capped at a quarter of button height',
                ),
              ],
              [
                '--f1-control-sm',
                '26px / 34px',
                t('小号高度，桌面 / 触屏', 'Small height, desktop / touch'),
              ],
              [
                '--f1-control-md',
                '32px / 40px',
                t('默认高度，桌面 / 触屏', 'Default height, desktop / touch'),
              ],
              [
                '--f1-control-lg',
                '40px / 46px',
                t('大号高度，桌面 / 触屏', 'Large height, desktop / touch'),
              ],
              ['--f1-text-sm', '12px', t('辅助文字、小号控件', 'Hints and small controls')],
              ['--f1-text-md', '13px', t('默认控件文字', 'Default control text')],
              ['--f1-text-lg', '14px', t('大号控件文字', 'Large control text')],
              ['--f1-stack-gap', '12px', t('表单项与内容块间距', 'Form and section spacing')],
              ['--f1-panel-padding', '16px', t('面板与卡片内边距', 'Panel and card padding')],
              ['--f1-blur', '24px', t('背景模糊', 'Backdrop blur')],
              ['--f1-quick', '180ms', t('短反馈', 'Short feedback')],
              ['--f1-enter', '320ms', t('展开过渡', 'Reveal duration')],
              ['--f1-draw', '220ms', t('对话框顶线入场', 'Dialog top line on entry')],
              ['--f1-draw-short', '140ms', t('抽屉侧线入场', 'Drawer stripe on entry')],
              ['--f1-spring', 'linear(…)', t('选中和回弹曲线', 'Selection and rebound easing')],
              ['--f1-scroll-thumb', t('文字色 32%', '32% ink'), t('滚动条滑块', 'Scrollbar thumb')],
            ].map(([name, val, meaning]) => (
              <tr key={name}>
                <td>
                  <code>{name}</code>
                </td>
                <td>{val}</td>
                <td>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <a className="inline-doc-link" href={url('/themes/')}>
        {t('定制主题', 'Customize the theme')}
        <ArrowRight />
      </a>
    </Page>
  )
}

function Accessibility() {
  const t = useText()
  return (
    <Page
      intro={t(
        '以真实控件为基础，保留原生表单语义和键盘操作。下面的示例可以直接用键盘验证。',
        'Use native field semantics and keyboard navigation. Try the controls below without a mouse.',
      )}
      toc={[
        ['focus', t('键盘与焦点', 'Keyboard and focus')],
        ['labels', t('名称与说明', 'Labels')],
        ['motion', t('动效与对比度', 'Motion and contrast')],
      ]}
    >
      <Heading id="focus">{t('键盘与焦点', 'Keyboard and focus')}</Heading>
      <ul>
        <li>
          <Kbd>Tab</Kbd> / <Kbd>Shift</Kbd> + <Kbd>Tab</Kbd>{' '}
          {t('在可操作元素之间前进或后退。', 'Move forward or backward through controls.')}
        </li>
        <li>
          <Kbd>←</Kbd> <Kbd>→</Kbd>{' '}
          {t('在标签页、单选组和分段选择中移动。', 'Move between tabs, radios and segments.')}
        </li>
        <li>
          <Kbd>Enter</Kbd> / <Kbd>Space</Kbd>{' '}
          {t('激活按钮或确认选择。', 'Activate buttons or select an item.')}
        </li>
        <li>
          <Kbd>Esc</Kbd>{' '}
          {t(
            '关闭对话框或抽屉，焦点返回触发按钮。',
            'Close the dialog or drawer and return to the trigger.',
          )}
        </li>
        <li>
          <Kbd>⌘</Kbd> / <Kbd>Ctrl</Kbd> + <Kbd>K</Kbd> {t('打开本站搜索。', 'Search this site.')}
        </li>
      </ul>
      <Dialog
        trigger={
          <Button>
            <Focus />
            {t('试用焦点管理', 'Try focus management')}
          </Button>
        }
        title={t('键盘测试', 'Keyboard test')}
        footer={
          <DialogClose asChild>
            <Button>{t('关闭', 'Close')}</Button>
          </DialogClose>
        }
      >
        <p>
          {t(
            '按 Tab 循环移动，按 Esc 退出。',
            'Press Tab to cycle through controls and Escape to exit.',
          )}
        </p>
        <Switch label={t('接收提醒', 'Notifications')} />
      </Dialog>
      <Heading id="labels">{t('名称与说明', 'Names and descriptions')}</Heading>
      <p>
        {t(
          '为每个控件提供明确的名称。图标按钮使用 label。输入框可用 hint 说明格式、用 error 告知修正方法。',
          'Name each control. Use label for icon buttons. Give inputs a hint for format and an error that explains what to fix.',
        )}
      </p>
      <Code>{`<Input label="${t('邮箱', 'Email')}" type="email" required />
<Switch aria-label="${t('自动同步', 'Auto sync')}" defaultChecked />`}</Code>
      <Heading id="motion">{t('动效与对比度', 'Motion and contrast')}</Heading>
      <p>
        {t(
          '系统开启“减少动态效果”后，浮层和页面直接切换，控件跳过弹簧动画。减少透明度或缺少背景模糊支持时，玻璃面板会使用实色。自定义强调色后请复核文字、状态图标和焦点环在实际背景上的可读性。',
          'Reduced motion skips overlay transitions, page transitions and spring effects. Glass panels fall back to solid surfaces when the system requests reduced transparency or blur is unavailable. Check labels, states and focus rings against the actual backdrop after customizing colors.',
        )}
      </p>
    </Page>
  )
}

function AgentGuide() {
  const t = useText(),
    url = usePath(),
    { locale } = useLocation()
  return (
    <Page
      intro={t(
        '把对话界面接到你的服务端。F1GlassUI 负责显示消息、流式更新和收集授权决定。模型、文件操作和工具执行由应用控制。',
        'Connect the interface to your backend. F1GlassUI renders messages, streams and approval decisions. Your application owns the model, file access and tool execution.',
      )}
      toc={[
        ['demo', t('本地示例', 'Local workflow')],
        ['stream', t('文本流', 'Text streams')],
        ['approval', t('授权决定', 'Approvals')],
        ['events', t('自定义布局', 'Custom layouts')],
      ]}
    >
      <Heading id="demo">{t('试用一次工具授权', 'Try a tool approval')}</Heading>
      <p>
        {t(
          '允许后用内置任务数据生成表格和可下载的 CSV。也可以拒绝、停止或重新发起。这个演示不会访问你的文件或模型服务。',
          'Approve to build a table and download CSV from bundled sample data. You can also decline, stop or restart. This demo never accesses your files or a model service.',
        )}
      </p>
      <Workflow />
      <Heading id="stream">{t('连接文本流', 'Connect a text stream')}</Heading>
      <p>
        {t('给 ', 'Pass a transport to ')}
        <a href={url('/agents/agent-chat/')}>AgentChat</a>
        {t(
          ' 提供 transport 函数。它可以返回字符串、异步增量序列，或解析为二者之一的 Promise。每次只返回新增内容。',
          '. It can return a string, an async iterable of deltas, or a promise of either. Yield only newly received text.',
        )}
      </p>
      <p>
        {t('下面假设你的服务端通过 ', 'This example expects ')}
        <code>POST /api/chat</code>
        {t(
          ' 返回 UTF-8 纯文本流。若使用 SSE 或 JSON 行，请先按协议拆分事件、提取文本。密钥和工具权限校验保留在服务端。',
          ' to return plain UTF-8 chunks. Decode SSE or JSON-line events before yielding text. Keep credentials and authorization checks on the server.',
        )}
      </p>
      <Code file="Chat.tsx">{agentExample(locale)}</Code>
      <p>
        {t(
          'signal 在停止或卸载时中止，用它取消请求。history 只包含先前的消息，当前问题单独通过 prompt 传入。',
          'The abort signal fires on stop or unmount. Pass it to the request. History contains earlier turns and the current prompt is supplied separately.',
        )}
      </p>
      <Heading id="approval">{t('保存每次请求的决定', 'Record a decision per request')}</Heading>
      <p>
        {t(
          '每次操作分配唯一 requestId。示例只把决定记录在组件状态中。实际执行前，服务端应核对身份、请求时效、目标和授权范围，防止重复执行。',
          'Assign a unique requestId per action. This example stores decisions locally. Before execution, verify identity, request freshness, target and scope on the server, and prevent duplicate execution.',
        )}
      </p>
      <Code file="Review.tsx">{decisionExample(locale)}</Code>
      <Heading id="events">{t('自定义对话布局', 'Custom chat layouts')}</Heading>
      <p>
        {t('调用 ', 'Call ')}
        <code>useAgentChat(transport)</code>
        {t(
          ' 读取 messages、running、state、error。用 Conversation 和 Message 显示历史，PromptInput 连接 send 和 stop。出错或停止后可主动调用 retry 重试上一次请求。',
          ' for messages, running, state and error. Render turns with Conversation and Message and bind PromptInput to send and stop. Call retry explicitly after a failure or cancellation.',
        )}
      </p>
      <Code>{`<PromptInput
  onSend={text => { void send(text) }}
  running={running}
  onStop={stop}
/>`}</Code>
      <p>
        {t(
          '用 RunTrace 展示用户可见的步骤，用 ToolCall 展示脱敏参数和结果。Artifact 的预览区只传入可信 React 元素。',
          'Use RunTrace for user-visible steps and ToolCall for redacted inputs and results. Only render trusted React elements in Artifact previews.',
        )}
      </p>
      <a className="inline-doc-link" href={url('/agents/')}>
        {t('浏览全部 Agent 组件', 'Browse agent components')}
        <ArrowRight />
      </a>
    </Page>
  )
}

function SkillsGuide() {
  const t = useText(),
    url = usePath()
  const entries = [
    {
      id: 'f1glass-ui',
      Icon: Pointer,
      title: t('搭建通用界面', 'Compose interfaces'),
      detail: t(
        '选择基础控件、应用主题变量、实现键盘操作和双语表单。',
        'Choose controls, apply tokens and compose bilingual, keyboard-friendly forms.',
      ),
      prompt: t(
        '为工作区添加双语设置抽屉，包含自动同步开关和显示密度选择。',
        'Build a bilingual workspace settings drawer with auto-sync and display density controls.',
      ),
    },
    {
      id: 'f1glass-agent',
      Icon: WorkflowIcon,
      title: t('接入智能体', 'Connect agents'),
      detail: t(
        '连接文本流、停止生成、处理工具授权并展示产物。',
        'Connect streams, handle cancellation and tool approvals, and preview results.',
      ),
      prompt: t(
        '用现有 /api/chat 纯文本服务构建可停止的聊天界面，导出文件前显示授权请求。',
        'Connect a cancellable chat to our plain-text /api/chat endpoint and request approval before exporting a file.',
      ),
    },
  ]
  return (
    <Page
      intro={t(
        '两份 Skills 为编程助手提供组件选择、属性用法和接入示例。它们随安装包提供，可以只添加到当前项目。',
        'Two skills give coding assistants targeted component selection, API guidance and working examples. Install either one or both in your project.',
      )}
      toc={[
        ['choose', t('选择技能', 'Choose skills')],
        ['add', t('项目安装', 'Installation')],
        ['use', t('调用示例', 'Prompts')],
        ['reference', t('机器可读文档', 'Machine-readable docs')],
      ]}
    >
      <div className="guide-buttons">
        <Button asChild>
          <a download href="/downloads/skills.zip">
            <Download />
            {t('下载全部 Skills', 'Download both skills')}
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={url('/docs/installation/')}>
            <BookOpen />
            {t('安装组件库', 'Install library')}
          </a>
        </Button>
      </div>
      <Heading id="choose">{t('选择技能', 'Choose a skill')}</Heading>
      <div className="skill-choices">
        {entries.map(({ id, Icon, title, detail }) => (
          <section key={id}>
            <div>
              <Icon />
              <code>{id}</code>
              <a
                aria-label={t('下载 ', 'Download ') + id}
                href={'/downloads/' + id + '-skill.zip'}
                download
              >
                <Download />
              </a>
            </div>
            <h3>{title}</h3>
            <p>{detail}</p>
          </section>
        ))}
      </div>
      <Heading id="add">{t('安装到当前项目', 'Install in your project')}</Heading>
      <p>
        {t(
          '安装 f1glass-ui 后，在项目根目录运行以下命令。它使用已安装的本地命令行工具，只复制技能文件。',
          'After installing f1glass-ui, run this from your project root. The bundled CLI copies the skill files locally.',
        )}
      </p>
      <Code language="bash">
        {'npx --no-install f1glass-skills list\nnpx --no-install f1glass-skills add all'}
      </Code>
      <p>
        {t(
          '只需要一个时，把 all 换成技能名。默认目录为 ',
          'Replace all with one skill name to install just that skill. The default path is ',
        )}
        <code>.agents/skills/</code>
        {t(
          '。已有同名目录会被保留。支持 --dir 另选目录，例如在另一个工作区管理技能。',
          '. Existing directories are preserved. Pass --dir to select a different destination.',
        )}
      </p>
      <Code language="bash">
        {'npx --no-install f1glass-skills add f1glass-ui --dir .agents/skills'}
      </Code>
      <p>
        {t(
          '也可以手动将 ZIP 内的技能文件夹解压到相同目录。确认文件结构如下，再在支持项目技能的 Codex 会话中打开项目。',
          'Alternatively, extract the skill folders from the ZIP into the same directory. Check the paths below and open the project in a Codex session that supports project skills.',
        )}
      </p>
      <Code language="text" file="SKILL.md">
        {'.agents/skills/f1glass-ui/SKILL.md\n.agents/skills/f1glass-agent/SKILL.md'}
      </Code>
      <Heading id="use">{t('在对话中调用', 'Invoke a skill')}</Heading>
      <p>
        {t(
          '在提示词中输入 $ 和技能名称，附上项目需求、数据来源和希望保留的交互。',
          'Include $ and the skill name in your request, along with your data source and interaction requirements.',
        )}
      </p>
      {entries.map((s) => (
        <Code key={s.id} language="text" file={s.title}>
          {'$' + s.id + ' ' + s.prompt}
        </Code>
      ))}
      <Heading id="reference">{t('机器可读文档', 'Machine-readable docs')}</Heading>
      <p>
        {t(
          '本地工具可以读取组件索引，再通过 example 字段找到具体示例、类型与资源。',
          'Read the component index and follow each example field to localized source, types and assets.',
        )}
      </p>
      <div className="guide-grid">
        {['/llms.txt', '/llms-full.txt', '/registry/index.json', '/registry/button.json'].map((path) => (
          <a key={path} href={path} target="_blank" rel="noreferrer">
            <CodeBrackets />
            <strong>{path.slice(1)}</strong>
            <ArrowUpRight />
          </a>
        ))}
      </div>
    </Page>
  )
}

export function Guide() {
  const { path } = useLocation()
  if (path === '/themes/') return <ThemeEditor />
  if (path === '/skills/') return <SkillsGuide />
  if (path === '/docs/installation/') return <Installation />
  if (path === '/docs/design/') return <Design />
  if (path === '/docs/accessibility/') return <Accessibility />
  if (path === '/docs/agent/') return <AgentGuide />
  return <QuickStart />
}
