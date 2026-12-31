# 使用 F1GlassUI 构建界面

[English](../SKILL.md) · **简体中文**

先检查应用已安装的 `f1glass-ui` 版本和 React 入口。使用 `npm install f1glass-ui` 获取发布版，未发布的构建可在仓库中运行 `npm ci && npm pack` 生成安装包。使用玻璃外观时只在应用入口引入一次样式。在采用 React Server Components 的工程中，交互控件应放在客户端文件。

从 0.3.0 起，优先复用项目中已有的 `components/ui` 文件。需要修改源码时用 `npx f1glass-ui add dialog button` 添加组件。也可从 `f1glass-ui/dialog` 导入 `DialogTrigger`、`DialogContent` 和 `DialogTitle`。通过 `asChild` 连接已有触发器，并保留无障碍名称、焦点和键盘操作。自有外观可使用 `f1glass-ui/headless` 或主入口的 `Headless`。

```tsx
import { useState } from 'react'
import { F1Provider, Panel, Preference, Switch } from 'f1glass-ui'
import { Cloud } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'

export default function Preferences() {
  const [sync, setSync] = useState(true)
  return (
    <F1Provider theme="dark" locale="zh" glass="liquid">
      <Panel title="工作区设置" code="Settings">
        <Preference icon={<Cloud />} label="自动同步">
          <Switch aria-label="自动同步" checked={sync} onCheckedChange={setSync} />
        </Preference>
      </Panel>
    </F1Provider>
  )
}
```

- 用 `Tabs` 切换面板，用 `SegmentedControl` 改变一项设置。主模式可用 `contrast`，次级设置用 `accent`，每个选项提供唯一的字符串值。
- `SceneSelector` 适合图片选择，`SceneIndex` 从 1 开始并支持循环，`Steps.current` 从 0 开始。用 `Drawer` 承载设置。
- `Input` 的 `label`、`hint` 和 `error` 关联到输入框。字符串值使用 `onValueChange`，开关和复选框使用 `onCheckedChange`。图标按钮需要 `label`。
- 按用途选择底板。`Button` 默认用 `shape="skew"` 突出方向，独立的 `IconButton` 默认用 `shape="cut"` 切去左上角和右下角。发送和停止这类互相切换的操作应保持相同轮廓与尺寸。需要对齐网格时，用 `shape="rect"` 保持完整的矩形外框。按钮组和分段控件在整组上设置。用 `--f1-cap-width` 调整斜面宽度，用 `--f1-cap-gap` 调整间距。
- `F1Provider` 的 `locale` 支持 `zh` 和 `en`。业务文字由应用翻译。材质模式有 `liquid`、`frosted` 和 `solid`。自定义变量用 `tokens` 传递到浮层。
- 查看已安装包的 `dist/ui/*.d.ts` 与官网 `/registry/index.json` 核对属性。验收键盘、窄屏、减少动态效果和两种主题。
