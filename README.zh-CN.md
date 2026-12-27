# F1GlassUI

[官网](https://f1glass-ui.1370443225.workers.dev/) · [English](README.md) · **简体中文** · [设计语言](docs/design.zh-CN.md) · [构建与回滚](docs/operations.zh-CN.md) · [验收记录](docs/verification.zh-CN.md) · [版本记录](docs/changes.zh-CN.md) · [发布到 npm](docs/publishing.zh-CN.md)

F1GlassUI 提供可组合的 React 组件和无样式交互原语。可以直接使用液态玻璃外观，按需引入子组件，也可以把 TSX 源码复制到项目中自行修改。支持 TypeScript、React 18.3.1 和 React 19。

![F1GlassUI 中文首页与可操作的按钮、分段选择器和开关](docs/previews/home.zh-CN.webp)

| 内容     | 覆盖范围                                        |
| -------- | ----------------------------------------------- |
| 基础组件 | 64 个，涵盖表单、导航、浮层、展示与反馈         |
| Agent UI | 32 个，涵盖对话、流式响应、工具审批、任务与产物 |
| 图标     | 90 枚原创 SVG，可调线宽、副面透明度和强调色     |
| Skills   | 两份本地技能，用于搭建界面和接入智能体          |

## 安装

在已有 React 项目中使用相同版本的 React 和 React DOM。安装 npm 发布版时运行以下命令。

```sh
npm install f1glass-ui
```

试用未发布版本时，先在仓库中运行 `npm ci` 和 `npm pack`。把生成的压缩包放在应用的 package.json 旁，执行 `npm install ./f1glass-ui-0.4.0.tgz`。后续命令两种安装方式通用。

## 组合组件

从主入口或按组件名从子路径导入。玻璃外观只需在应用入口引入一次 CSS，无需 Tailwind。`asChild` 把行为、属性和 ref 传给唯一子元素。

```tsx
'use client'
import { Button } from 'f1glass-ui/button'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from 'f1glass-ui/dialog'
import 'f1glass-ui/styles.css'

export function Settings() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>设置</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>工作区</DialogTitle>
          <DialogDescription>管理通知偏好。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button>完成</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

`DialogContent` 默认创建 Portal 和遮罩。自己控制层级时，在 `DialogPortal` 内放置 `DialogOverlay` 和 `<DialogContent portalled={false}>`。可用 `open` 与 `onOpenChange` 控制状态，或用 `defaultOpen` 初始化。保留标题提供无障碍名称。

`TabsList`、`TabsTrigger`、`TabsContent` 等子组件也支持这种写法。已有的 `items`、`options`、`title` 和 `trigger` 简写仍可使用。组件页的“子组件”列出各部分的属性。

## 无样式入口

直接使用 `f1glass-ui/headless` 时，由应用决定外观和弹层的挂载位置。以下示例不需要引入组件库的 CSS。可根据 `[data-state="active"]`、`:focus-visible` 和 `:disabled` 设置样式。

```tsx
'use client'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'f1glass-ui/headless'

export function Session() {
  return (
    <Tabs defaultValue="practice">
      <TabsList aria-label="比赛时段">
        <TabsTrigger value="practice">练习赛</TabsTrigger>
        <TabsTrigger value="race">正赛</TabsTrigger>
      </TabsList>
      <TabsContent value="practice">周五 · 14:00</TabsContent>
      <TabsContent value="race">周日 · 15:00</TabsContent>
    </Tabs>
  )
}
```

已有页面可用主入口的 `<Headless>` 包裹任意一组组件。它不增加 DOM 层级，会停用范围内的 F1 类名和玻璃特效，包括弹层。`<F1Provider unstyled>` 也可以保留本地化设置。通过 `className`、`data-slot` 和原生状态属性设置样式，嵌套 `<F1Provider unstyled={false}>` 可以恢复默认外观。

## 添加可编辑的 TSX

先安装包，再在应用目录运行内置命令。它从已安装的版本复制组件和相关依赖，不需要启动官网。

```sh
npx f1glass-ui list
npx f1glass-ui add dialog button --dry-run
npx f1glass-ui add dialog button
```

有 `src/` 时默认写入 `src/components/ui/`，否则写入 `components/ui/`。用 `--dir` 自定义路径，`add --all` 复制全部组件。已有同名文件会保留。把示例的导入路径改成 `./components/ui/dialog` 和 `./components/ui/button` 即可修改本地实现。共享交互、光学效果和图标仍通过 `f1glass-ui` 提供。

使用 shadcn 的项目也可从本站的 [registry](http://127.0.0.1:5173/r/registry.json) 按 URL 添加组件。npm 对应版本发布后，在本机文档服务运行时可执行 `npx shadcn@latest add http://127.0.0.1:5173/r/dialog.json`。

## 创建玻璃面板

```tsx
'use client'
import { useState } from 'react'
import { F1Provider, Panel, Preference, Switch } from 'f1glass-ui'
import { Cloud } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'

export default function Workspace() {
  const [sync, setSync] = useState(true)
  return (
    <F1Provider locale="zh" theme="dark" glass="liquid">
      <Panel title="工作区" code="Preferences">
        <Preference icon={<Cloud />} label="自动同步">
          <Switch aria-label="自动同步" checked={sync} onCheckedChange={setSync} />
        </Preference>
      </Panel>
    </F1Provider>
  )
}
```

把面板放在有纹理的背景上可以看到折射。按住或拖动开关、滑块时，透镜会放大。设置 `glass="frosted"` 只保留模糊，设置 `glass="solid"` 使用不透明面板。浏览器不支持 GPU 透镜时保留 CSS 控件。[设计说明](docs/design.zh-CN.md)记录了光学实现、无障碍设置与原始 MIT 授权。

对话框、抽屉等浮层默认带有进出场动画，传入 `animated={false}` 可关闭。可在[对话框预览](http://127.0.0.1:5173/components/dialog/#preview)中切换动画，复制或下载对应代码。

- 在入口引入一次 `f1glass-ui/styles.css`，其中已包含设计变量。可选的 `f1glass-ui/fonts.css` 加载随包提供的 Geist 和 Chakra Petch 拉丁字体。中文使用系统字体。
- 为现有设计系统单独使用变量时，可只引入 `f1glass-ui/tokens.css`。
- 通过 `tokens={{ '--f1-accent': '#ed2423', '--f1-blur': '18px' }}` 作用于局部区域，Provider 会向浮层同步配置。
- SVG 从 `f1glass-ui/icons` 具名导入，例如 `<Cloud size={24} strokeWidth={1.7} depth={0.15} />`。图标页还支持下载独立 SVG。

## 接入智能体

```tsx
'use client'
import {
  AgentChat,
  AgentChatMessages,
  AgentChatPrompt,
  AgentChatStatus,
  type AgentTransport,
} from 'f1glass-ui/agent'
import 'f1glass-ui/styles.css'

const local: AgentTransport = async function* (text, { signal }) {
  for (const delta of ['收到「', text, '」']) {
    if (signal.aborted) return
    yield delta
  }
}

export function Preview() {
  return (
    <AgentChat transport={local}>
      <AgentChatMessages />
      <AgentChatStatus />
      <AgentChatPrompt />
    </AgentChat>
  )
}
```

只传 `transport` 可使用默认布局。在自定义子组件中调用 `useAgentChatContext()` 可以访问当前会话。完全自行渲染时可单独使用 `useAgentChat`。

模型、工具、鉴权和请求处理由接入方负责。传输函数可以返回字符串或异步文本增量。`useAgentChat` 支持主动重试和取消。实际执行前应在服务端核对请求标识和授权。[本地工作流示例](http://127.0.0.1:5173/docs/agent/)可以试用允许、拒绝、停止和 CSV 导出。

## 安装项目技能

在已经安装组件包的项目目录中执行以下命令。

```sh
npx --no-install f1glass-skills list
npx --no-install f1glass-skills add all
```

安装器保留已有的同名目录，默认位置为 `.agents/skills/`。可将 `all` 替换为单个技能名，或通过 `--dir` 指定目录。在支持项目技能的编程助手中试用以下请求。

- [`$f1glass-ui`](skills/f1glass-ui/references/zh-CN.md) 创建双语设置抽屉，包含密度选择、玻璃开关和键盘导航。
- [`$f1glass-agent`](skills/f1glass-agent/references/zh-CN.md) 接入现有的文本流，处理取消，并在导出文件前请求授权。

## 本地查看

在源码仓库中使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

打开 Vite 打印的本机地址。默认端口下，[中文首页](http://127.0.0.1:5173/)和[英文首页](http://127.0.0.1:5173/en/)共享相同示例。按 **⌘K** 或 **Ctrl+K** 搜索。

[基础组件](http://127.0.0.1:5173/components/) · [Agent UI](http://127.0.0.1:5173/agents/) · [图标库](http://127.0.0.1:5173/icons/) · [主题编辑器](http://127.0.0.1:5173/themes/) · [Skills](http://127.0.0.1:5173/skills/)

在[材质对照](http://127.0.0.1:5173/docs/design/#glass)中拖动透镜，观察文字边缘的折射。打开[按钮预览](http://127.0.0.1:5173/components/button/)，点击水滴菜单切换材质，链接与示例代码会同步更新。

## 验收与打包

```sh
npm run verify
npm run bundle:site
npm run preview
```

`dist/` 存放组件库与类型，`site/` 存放双语静态官网。`release/0.4.0/` 包含经过校验的站点 ZIP、起步项目、SVG 图标与技能压缩包、组件包和校验清单。站点使用支持目录索引的独立域名根路径。[维护说明](docs/operations.zh-CN.md)介绍构建、域名元数据和回滚。构建过程不会发布站点或更改 DNS。

新版本通过 GitHub Actions 验收并按版本标签发布。首次上传与后续 OIDC 配置见[发布指南](docs/publishing.zh-CN.md)。项目目前保留 `UNLICENSED` 标记，第三方字体和光学代码的许可随包提供。
