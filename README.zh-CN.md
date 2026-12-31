<h1 align="center">
  <a href="https://f1glass-ui.sky-crafting.com/zh/?utm_source=readme">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Star-tears/F1GlassUI/refs/heads/main/.github/assets/banner-dark.zh-CN.webp">
      <img src="https://raw.githubusercontent.com/Star-tears/F1GlassUI/refs/heads/main/.github/assets/banner-light.zh-CN.webp" alt="F1GlassUI" width="100%">
    </picture>
  </a>
</h1>

<div align="center">

[官网](https://f1glass-ui.sky-crafting.com/zh/?utm_source=readme) &nbsp;·&nbsp; [快速开始](https://f1glass-ui.sky-crafting.com/zh/docs/installation/?utm_source=readme) &nbsp;·&nbsp; [基础组件](https://f1glass-ui.sky-crafting.com/zh/components/?utm_source=readme) &nbsp;·&nbsp; [Agent UI](https://f1glass-ui.sky-crafting.com/zh/agents/?utm_source=readme) &nbsp;·&nbsp; [主题编辑器](https://f1glass-ui.sky-crafting.com/zh/themes/?utm_source=readme) &nbsp;·&nbsp; [English](README.md)

</div>

<p align="center">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-242933"></a>
  <a href="https://www.npmjs.com/package/f1glass-ui"><img alt="npm" src="https://img.shields.io/npm/v/f1glass-ui?color=e32429&amp;logo=npm&amp;logoColor=white"></a>
  <a href="https://github.com/Star-tears/F1GlassUI/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/Star-tears/F1GlassUI/ci.yml?branch=main&amp;label=CI&amp;logo=githubactions&amp;logoColor=white"></a>
  <a href="https://f1glass-ui.sky-crafting.com/zh/docs/installation/?utm_source=readme"><img alt="React 18.3.1 &amp; 19" src="https://img.shields.io/badge/React-18.3.1%20%7C%2019-087EA4?logo=react&amp;logoColor=white"></a>
</p>

**F1GlassUI** 提供 64 个基础组件、32 个 Agent 组件和 90 枚 SVG 图标。可以直接使用液态玻璃样式，也可以只引入交互逻辑，或把 TSX 源码复制到项目里修改。

## 快速开始

在 React 项目中安装组件库。React 和 React DOM 需使用相同版本，支持 18.3.1 和 19。

```sh
npm install f1glass-ui
```

先试试横幅里的「自动同步」开关。在应用入口引入一次样式即可，无需 Tailwind。

```tsx
'use client'

import { F1Provider, Preference, Switch } from 'f1glass-ui'
import { Cloud } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'

export default function SyncPreference() {
  return (
    <F1Provider locale="zh" glass="liquid">
      <Preference shape="rect" icon={<Cloud />} label="自动同步">
        <Switch aria-label="自动同步" defaultChecked />
      </Preference>
    </F1Provider>
  )
}
```

把开关放在有纹理的背景上，拖动时可以看到折射。将 `glass` 改为 `"frosted"` 或 `"solid"`，即可切换为磨砂或不透明外观。

[体验开关](https://f1glass-ui.sky-crafting.com/zh/components/switch/?utm_source=readme#preview) · [对比三种材质](https://f1glass-ui.sky-crafting.com/zh/docs/design/?utm_source=readme#glass) · [下载起步项目](https://f1glass-ui.sky-crafting.com/downloads/f1glass-starter-zh.zip)

## 交互示例

| 从这里开始                                                                       | 可以试什么                                                                                                                                |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [基础组件](https://f1glass-ui.sky-crafting.com/zh/components/?utm_source=readme) | 在[按钮预览](https://f1glass-ui.sky-crafting.com/zh/components/button/?utm_source=readme#preview)中切换矩形、斜边和切角，复制对应的 JSX。 |
| [Agent UI](https://f1glass-ui.sky-crafting.com/zh/agents/?utm_source=readme)     | 在[工具审批示例](https://f1glass-ui.sky-crafting.com/zh/docs/agent/?utm_source=readme)中允许或拒绝请求，查看导出结果。                    |
| [图标库](https://f1glass-ui.sky-crafting.com/zh/icons/?utm_source=readme)        | 调整线宽、立体感和强调色，下载独立 SVG。                                                                                                  |
| [主题编辑器](https://f1glass-ui.sky-crafting.com/zh/themes/?utm_source=readme)   | 调整颜色和模糊强度，导出 CSS 变量。                                                                                                       |

## 按需接入

展开示例查看完整代码。

<details>
<summary><strong>组合对话框与按钮</strong></summary>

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

</details>

<details>
<summary><strong>用无样式组件搭建选项卡</strong></summary>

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

</details>

<details>
<summary><strong>用 CLI 或 shadcn 添加可编辑的 TSX</strong></summary>

先安装包，再在应用目录运行内置命令。它从已安装的版本复制组件和相关依赖，不需要启动官网。

```sh
npx f1glass-ui list
npx f1glass-ui add dialog button --dry-run
npx f1glass-ui add dialog button
```

有 `src/` 时默认写入 `src/components/ui/`，否则写入 `components/ui/`。用 `--dir` 自定义路径，`add --all` 复制全部组件。已有同名文件会保留。把示例的导入路径改成 `./components/ui/dialog` 和 `./components/ui/button` 即可修改本地实现。共享交互、光学效果和图标仍通过 `f1glass-ui` 提供。

使用 shadcn 的项目也可以从[组件目录](https://f1glass-ui.sky-crafting.com/r/registry.json)安装对话框。

```sh
npx shadcn@latest add https://f1glass-ui.sky-crafting.com/r/dialog.json
```

</details>

<details>
<summary><strong>定制玻璃面板、字体和动效</strong></summary>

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
        <Preference shape="rect" icon={<Cloud />} label="自动同步">
          <Switch aria-label="自动同步" checked={sync} onCheckedChange={setSync} />
        </Preference>
      </Panel>
    </F1Provider>
  )
}
```

把面板放在有纹理的背景上可以看到折射。按住或拖动开关、滑块时，透镜会放大。设置 `glass="frosted"` 只保留模糊，设置 `glass="solid"` 使用不透明面板。浏览器不支持 GPU 透镜时保留 CSS 控件。[设计说明](docs/design.zh-CN.md)记录了光学实现、无障碍设置与原始 MIT 授权。

对话框、抽屉等浮层默认带有进出场动画，传入 `animated={false}` 可关闭。可在[对话框预览](https://f1glass-ui.sky-crafting.com/zh/components/dialog/?utm_source=readme#preview)中切换动画，复制或下载对应代码。

- 在入口引入一次 `f1glass-ui/styles.css`，其中已包含设计变量。可选的 `f1glass-ui/fonts.css` 加载随包提供的 Geist 和 Chakra Petch 拉丁字体。中文使用系统字体。
- 为现有设计系统单独使用变量时，可只引入 `f1glass-ui/tokens.css`。
- 通过 `tokens={{ '--f1-accent': '#ed2423', '--f1-blur': '18px' }}` 作用于局部区域，Provider 会向浮层同步配置。
- SVG 从 `f1glass-ui/icons` 具名导入，例如 `<Cloud size={24} strokeWidth={1.7} depth={0.15} />`。图标页还支持下载独立 SVG。

</details>

<details>
<summary><strong>为 AgentChat 接入流式回复</strong></summary>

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

模型、工具、鉴权和请求处理由接入方负责。传输函数可以返回字符串或异步文本增量。`useAgentChat` 支持主动重试和取消。实际执行前应在服务端核对请求标识和授权。[交互示例](https://f1glass-ui.sky-crafting.com/zh/docs/agent/?utm_source=readme)可以试用允许、拒绝、停止和 CSV 导出。

</details>

<details>
<summary><strong>安装项目技能</strong></summary>

在已经安装组件包的项目目录中执行以下命令。

```sh
npx --no-install f1glass-skills list
npx --no-install f1glass-skills add all
```

安装器保留已有的同名目录，默认位置为 `.agents/skills/`。可将 `all` 替换为单个技能名，或通过 `--dir` 指定目录。在支持项目技能的编程助手中试用以下请求。

- [`$f1glass-ui`](skills/f1glass-ui/references/zh-CN.md) 创建双语设置抽屉，包含密度选择、玻璃开关和键盘导航。
- [`$f1glass-agent`](skills/f1glass-agent/references/zh-CN.md) 接入现有的文本流，处理取消，并在导出文件前请求授权。

</details>

## 本地开发

在仓库根目录使用 Node.js 24 和 npm。

```sh
npm ci
npm run dev
```

打开 Vite 输出的地址，按 **⌘K** 或 **Ctrl+K** 搜索文档。运行 `npm run verify` 检查类型、测试、双语站点和 React 18、19 示例。

[设计说明](docs/design.zh-CN.md) · [构建与回滚](docs/operations.zh-CN.md) · [验收记录](docs/verification.zh-CN.md) · [版本记录](docs/changes.zh-CN.md) · [发布到 npm](docs/publishing.zh-CN.md)

## 许可

Copyright © 2026 Star-tears

原创代码、文档、示例、图标、CLI 和项目技能采用 [MIT 许可证](LICENSE)。可在商业和闭源项目中使用。复制或分发软件及其实质性部分时，请保留版权声明与许可文本。

品牌名称、Logo、专属字标和官网视觉素材单独保留权利，范围见[品牌资产说明](licenses/brand.zh-CN.txt)。改编的光学代码和第三方字体沿用[各自的许可](https://f1glass-ui.sky-crafting.com/notices.txt)。
