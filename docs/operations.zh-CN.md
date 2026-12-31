# 构建、验收与回滚

[English](operations.md) · **简体中文** · [项目首页](../README.zh-CN.md)

## npm 发布

查看[首次上传与 GitHub Actions 可信发布](publishing.zh-CN.md)。拉取请求会验证并打包。推送到 `main` 还会在验证通过后部署官网。推送匹配包版本的 `v*` 标签会触发实际上传。

## 本地开发

使用 Node.js 24 与 npm。仓库使用一个依赖锁，库和官网共享类型与 React 实例。

| 操作        | 命令                                  | 结果                                                       |
| ----------- | ------------------------------------- | ---------------------------------------------------------- |
| 初始化      | `npm ci`                              | 按照锁文件安装依赖                                         |
| 官网开发    | `npm run dev`                         | 生成组件索引与下载资源，启动本地 Vite                      |
| 类型与交互  | `npm run check`、`npm test`           | TypeScript 和 Vitest                                       |
| 构建        | `npm run build`                       | `dist/` 组件、渲染器和类型声明， `site/` 静态官网          |
| 核对静态站  | `npm run verify:site`                 | 逐页检查路由、语言、片段、API、资源与下载包                |
| 验证消费端  | `npm run verify:package`              | 在临时目录安装生成的 .tgz 并编译双语示例                   |
| React 18    | `npm run verify:package -- --react18` | 在 React 18.3.1 和对应类型下重跑                           |
| 发布演练    | `npm run verify:publish`              | 检查构建生成的 .tgz、导出、可执行文件权限和 npm dry run    |
| 完整验收    | `npm run verify`                      | 格式、类型、单测、构建、静态站、两套 React 集成及 npm 演练 |
| 生成 npm 包 | `npm pack`                            | prepack 在打包前重新编译库、声明和可编辑 TSX               |
| 打包交付    | `npm run bundle:site`                 | 压缩、逐文件回读并生成 SHA256SUMS                          |
| 本地预览    | `npm run preview`                     | 默认地址 `http://127.0.0.1:4173/`                          |

`verify:package` 会使用 npm 拉取依赖或读取本机缓存。它在临时目录中安装两份 Skills，验证重复安装会保留本地修改，最后删除该临时目录。该步骤不会修改用户级技能目录。

## 组件和文档链路

- `src/index.ts` 是公共入口，`src/agent.ts` 是 Agent 子入口，`src/icons.tsx` 是 SVG 图标入口。`src/headless.ts` 提供无样式控件和行为，`src/runtime.ts` 供可编辑的组件共享配置和光学实现。库中使用带 .js 后缀的相对导入，TypeScript 输出 ESM 和声明。
- 每个组件家族在 `src/ui/<名称>.tsx` 中维护。`scripts/component-sources.ts` 检查依赖关系，生成 `dist/registry.json`。CLI 和 `/r/<名称>.json` 从中读取同一份 TSX，按需带上本地依赖。添加组件时在主入口或 Agent 入口导出，并补上对应目录记录和示例。交互组件的具体模块保留 `use client`，使用通配导出的聚合入口不要加这个指令。
- `scripts/verify-package.mjs` 在消费端按组件路径检查 ESM 导出，编译 CLI 复制的源码和示例，同时验证无样式入口的构建产物未带入玻璃渲染器。
- `src/tokens.css` 提供主题变量。`src/styles.css` 聚合分组样式。字体按需加载。开发官网也使用公共组件。
- `web/catalog.ts` 将公共组件映射为分类、名称、路径和双语简介。基础示例放在 `web/demos/basic.tsx`，Agent 示例放在 `web/demos/agent.tsx`。首页直接从 `web/demos/button.tsx` 加载默认示例。保留它在 `basic.tsx` 中的再导出，让在线预览和组件目录共用同一份源码。
- `scripts/resources.ts` 从示例函数提取独立源码和导入，从 TypeScript 提取参数与引用类型。新增示例请使用导出函数 `NameDemo`、具名导入和 `t('中文', 'English')` 字符串字面量。将示例依赖的状态和常量放在示例内部。
- 在开发服务运行期间修改示例或类型后，执行 `npm run build:lib && npm run resources` 更新下载物和静态示例。正式构建会自动重建。
- 生成结果位于 `web/public/registry/`、`web/public/r/`、`web/public/downloads/` 和 `web/public/llms*.txt`。这些目录和文件在下次构建时会被替换。
- `scripts/prerender.tsx` 逐页写出中英文 HTML。英文默认使用根路径，中文在 `/zh/` 下。旧版 `/en/` 链接会跳转到对应的英文页面。组件的示例以转义的 JSON 内联，首屏可以直接读取服务端标记。

## Ego Browser 验收

先构建并在 4173 端口开启预览。执行 `ego-browser skill` 阅读本机版本用法。在本次任务的 Ego Browser 空间里使用一个可导航的测试页，以下代码中的 `page` 为该页，路径按本地检出位置替换。

```js
const {
  checkFirstLayout,
  checkPages,
  checkTransitions,
  checkOverlayMotion,
  checkTabOverflow,
  checkRectShapes,
} = await import('file:///absolute/path/to/F1GlassUI/scripts/verify-browser.mjs')
console.log(await checkFirstLayout(page))
console.log(await checkFirstLayout(page, { width: 390, height: 844 }))
const result = await checkPages(page, {
  locale: 'zh',
  theme: 'dark',
  width: 1366,
  height: 900,
})
console.log(result)
for (const locale of ['zh', 'en']) {
  console.log(await checkTransitions(page, { locale, width: 1366 }))
  console.log(await checkOverlayMotion(page, { locale }))
  console.log(await checkTabOverflow(page, { locale, width: 390, height: 844 }))
  console.log(await checkRectShapes(page, { locale, width: 390, height: 844 }))
}
```

检查英文和窄屏时传入 `locale: 'en'`、`theme: 'light'`、`width: 320`、`height: 720`。测试只访问本机预览，检查渲染错误、资源、边界与 axe 规则。它依赖本地构建产物和开发依赖。

`checkFirstLayout` 在禁用浏览器缓存的情况下直接打开首页、文档和分享链接。从样式生效的第一帧到页面完成接管和入场动画，逐帧检查导航、标题、按钮、列表项和预览区，报告超过一个 CSS 像素的位置或尺寸变化。

每次运行 `checkTransitions` 都会从首页出发，通过站内链接依次切换 107 次，核对目标、动画段数、顶栏与文档侧栏是否持续挂载，并捕获页面异常。减少动态效果模式下应记录零段动画。

`checkOverlayMotion` 分别检查默认、`animated={false}` 和系统减少动态效果三种情况，确认浮层的进出场过渡以及 Esc 关闭后的卸载。检查对话框、命令面板和抽屉的装饰线只在默认入场时播放一次。

`checkTabOverflow` 在 Tabs、Artifact 和 Drawer 中逐帧检查按压、回弹及键盘切换时的横向和纵向溢出，同时检查焦点轮廓。选中线应一直与当前选项同步，两种动效设置下都应即时切换。

`checkRectShapes` 打开每个支持 `shape` 的组件的矩形预览，检查外框、按钮点击区域、选中项对齐、预览边界和下载源码。

另行手测键盘搜索、焦点恢复、中英文切换和浏览器前进后退，确认属性编辑和代码同步。对授权示例分别尝试拒绝、停止、允许及下载。自动检查无法替代真实屏幕阅读器和不同浏览器引擎下的评估。

## 官网自动部署

推送到 `main` 后，GitHub Actions 会验证项目、把 `site/` 和接收统计事件的 Worker 一起归档，再将同一份产物部署到 [Cloudflare 上的官网](https://f1glass-ui.sky-crafting.com/zh/)。如果已有更新的主线提交，旧任务会跳过部署。拉取请求、手动验证和 npm 版本标签不会部署官网。

仓库变量 `SITE_URL` 填写不带末尾斜杠的 HTTPS 地址，用于生成规范链接和站点地图。GitHub 的 `website` 环境只允许 `main` 部署。将 `CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_API_TOKEN` 保存在该环境的 Secrets 中，令牌只授予 `f1glass-ui` 的 Individual Workers Editor 权限。请勿将这两个值提交到 Git。

完成下方构建后，可以执行 `npm run verify:worker` 在本机检查待上传内容。部署失败时查看 CI 的 deploy 任务。需要回滚时，在 Cloudflare 恢复上一版部署，并在下次部署前撤回主线上的对应改动。

## 官网渠道与使用统计

在项目目录中使用有 Analytics Engine 读取权限的 Cloudflare 账号。部署令牌只用于部署。执行 `npm run analytics` 查看最近 7 天的渠道和操作次数。执行 `npm run analytics -- 30 --pages --countries` 可按页面和国家或地区细分最近 30 天的事件。加上 `--sql` 可以只打印查询语句。结果按采样权重计算，最多显示前 1000 组，默认排除 `smoke` 测试。

分享链接示例为 `https://f1glass-ui.sky-crafting.com/zh/?utm_source=juejin&utm_medium=social&utm_campaign=launch`。来源、媒介和活动名只接受 `web/metrics.ts` 中的标签，未知值归为 `other`。未指定来源时匹配常见来源域名，来源缺失或站内来源记为 `direct`。GitHub 与 npm 共用 README，来源域名缺失时保留 `readme`。请勿在参数中填写个人信息。

首次加载或刷新记录一次 `entry`，站内切换页面记录 `page_view`，两者相加为页面浏览量。渠道只随当前文档内的导航保留。复制成功才记录 `install_copy`、`code_copy`、`theme_copy` 或 `icon_copy`。下载和外链仅统计点击，不能据此确认安装。此处没有独立访客计数，统计口径与 Cloudflare Web Analytics 有差异。

仅正式域名上报。页脚可关闭，浏览器的 DNT、GPC 和自动化信号也会关闭上报。Worker 按地址限流，事件中不写入 IP、用户标识、原始来源网址、输入文本或复制内容。[Analytics Engine](https://developers.cloudflare.com/analytics/analytics-engine/limits/) 保留三个月。表 `f1glass_site_events` 的 `blob1` 到 `blob6` 依次表示操作、页面、媒介、活动、国家或地区和渠道，`index1` 把这些标签组合成采样键。仅部署静态包时没有统计接口。

## 静态托管准备

默认产物使用根相对链接。构建时设置官网地址即可生成规范链接和站点地图。自定义域名在 Cloudflare 单独绑定，日常部署无需修改 DNS。

```sh
SITE_URL=https://f1glass-ui.sky-crafting.com npm run build
npm run verify:site
npm run bundle:site
```

托管时提供 `site/` 内的内容，或在站点根目录解压 `release/0.4.1/f1glass-ui-site-0.4.1.zip`。静态服务需要支持各目录的 `index.html` 和根目录的 `404.html`。带内容哈希的 `assets/` 可以长缓存，HTML、示例索引与下载物使用重新验证。支持 `_headers` 的静态服务可以读取构建自带的缓存配置。

官网的 `downloads/` 包含安装包、起步工程、图标、Skills 和示例素材。`r/` 包含可安装的组件源码。私有 GitHub 权限不会自动延伸到独立的静态托管目录，验收期间应将访问限制在本地或受控环境中。对外开放前确认下载范围及授权。

## 阶段与回滚

```sh
git tag --list 'stage-*' --sort=version:refname
git log --oneline --decorate
```

| 标签                       | 主要内容                           |
| -------------------------- | ---------------------------------- |
| `stage-01-foundation`      | 核心样式、主题与操作               |
| `stage-02-forms`           | 表单与选择                         |
| `stage-03-navigation`      | 导航、数据、弹层                   |
| `stage-04-agent`           | 对话和工具交互                     |
| `stage-05-skills`          | 项目 Skills 与安装 CLI             |
| `stage-06-registry`        | 双语示例和机器可读资源             |
| `stage-07-home`            | 第一版首页                         |
| `stage-08-glass`           | 通用组件库视觉、叠层玻璃和业务示例 |
| `stage-09-guides`          | 指南、主题和起步项目               |
| `stage-10-static`          | 静态生成和可访问性修复             |
| `stage-11-controls`        | 组合式表单与展示控件               |
| `stage-12-workflows`       | 任务、引用、技能选择与重试         |
| `stage-13-developer-tools` | 属性调试、语言状态、字体与类型     |
| `stage-14-verified`        | 0.1.0 验收基线                     |
| `stage-15-liquid`          | 组件透镜、折射底板和弹簧动画       |
| `stage-16-icons`           | 自绘图标与 SVG 浏览器              |
| `stage-17-motion`          | 动画导航与历史恢复                 |
| `stage-18-home`            | 居中首页和可操作示例               |
| `stage-19-docs`            | 仓库英文默认与中英文文档           |
| `stage-20-verified`        | 0.2.0 版本的组件与静态站验收       |

阶段标签保留当时的工程状态，早期里程碑可能只有库或部分官网。要在不改变当前分支的情况下查看指定阶段，可创建独立工作树。

```sh
git worktree add --detach ../F1GlassUI-review v0.1.0
cd ../F1GlassUI-review
npm ci
npm run dev
```

需要将某次改动撤回主线时，可先通过 `git show <commit>` 检查范围，再用 `git revert <commit>` 生成新的反向提交。复核和运行相应阶段的检查后再推送。已部署的静态站可以恢复到之前保存的完整站点归档。
