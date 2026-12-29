import type * as UI from 'f1glass-ui'
import type * as AI from 'f1glass-ui/agent'
import type { Locale } from 'f1glass-ui'
import pkg from '../package.json'
import { siteOrigin } from './metrics'
export const version = pkg.version
export const github = 'https://github.com/Star-tears/F1GlassUI'
export const archive = 'f1glass-ui-' + version + '.tgz'
export const install = 'npm install f1glass-ui'
export const installArchive = 'npm install ./' + archive
export const installDialog = 'npx shadcn@latest add ' + siteOrigin + '/r/dialog.json'

export const groups = {
  actions: ['基础操作', 'Actions'],
  fields: ['表单输入', 'Form fields'],
  choices: ['选择控件', 'Selection'],
  display: ['数据展示', 'Data display'],
  navigation: ['导航', 'Navigation'],
  feedback: ['状态反馈', 'Feedback'],
  overlays: ['浮层', 'Overlays'],
  chat: ['对话与输入', 'Chat & input'],
  activity: ['运行与上下文', 'Runs & context'],
  tools: ['工具与审批', 'Tools & approvals'],
  output: ['输出与产物', 'Output & artifacts'],
} as const
export type Group = keyof typeof groups
type Entry = [group: Group, zh: string, descriptionZh: string, descriptionEn: string]
const metadata = {
  Button: [
    'actions',
    '按钮',
    '触发主要操作。用 variant 区分动作层级，异步提交时用 loading 阻止重复点击。',
    'Trigger an action. Set its visual priority with variant and lock repeated submissions with loading.',
  ],
  IconButton: [
    'actions',
    '图标按钮',
    '用单个图标节省工具栏空间。label 为屏幕阅读器提供完整的操作名称。',
    'Keep tools compact and give every icon a descriptive label for screen readers.',
  ],
  ButtonGroup: [
    'actions',
    '按钮组',
    '把相关操作收进同一块玻璃底板。设置 orientation 切换横向工具栏和纵向控制条。',
    'Group related actions on one frosted surface. Change orientation to build a vertical control rail.',
  ],
  Toggle: [
    'actions',
    '切换按钮',
    '表达可持续的按下状态。用 pressed 和 onPressedChange 接入外部状态。',
    'Keep an action pressed until it is toggled again. Control it with pressed and onPressedChange.',
  ],
  CopyButton: [
    'actions',
    '复制按钮',
    '复制指定文本，并报告成功或失败。浏览器剪贴板需要安全上下文或本机地址。',
    'Copy text and announce success or failure. Use HTTPS or localhost for clipboard access.',
  ],
  Link: [
    'actions',
    '链接',
    '使用原生链接导航。保留新窗口、键盘和复制地址等浏览器操作。',
    'Navigate with a native anchor and keep browser actions such as open in a new tab and copy address.',
  ],
  Form: [
    'fields',
    '表单',
    '使用原生校验收集 FormData，异步提交期间锁定字段。提交失败时保留输入内容。',
    'Validate fields natively and submit FormData. Disable editing while pending and preserve input on failure.',
  ],
  Input: [
    'fields',
    '输入框',
    '单行输入，支持前后缀、提示和错误关联。onValueChange 直接返回字符串。',
    'Collect one line of text with optional adornments, hint and error messages. onValueChange receives a string.',
  ],
  SearchInput: [
    'fields',
    '搜索框',
    '内置搜索图标，保留浏览器的搜索与清除行为。输入内容可用于即时过滤。',
    'Filter a list as the query changes, with a search icon and the native search field behavior.',
  ],
  PasswordInput: [
    'fields',
    '密码框',
    '在输入框内切换字符可见性。通过 autoComplete 指定登录或新建密码的场景。',
    'Reveal or mask a password. Set autoComplete to match the sign-in or account creation flow.',
  ],
  NumberInput: [
    'fields',
    '数字输入',
    '使用增减按钮精确调整数值。min、max 和 step 指定边界及步长。',
    'Adjust a numeric value with step buttons. Set min, max and step to match your range.',
  ],
  Textarea: [
    'fields',
    '多行输入',
    '输入多行内容，支持原生长度限制、行数和校验消息。',
    'Collect longer text with native row and length limits and an associated validation message.',
  ],
  OTPInput: [
    'fields',
    '验证码输入',
    '一个可粘贴、可自动填充的原生输入框。完成指定位数后触发 onComplete。',
    'Use one native input for paste and one-time-code autofill. onComplete fires when all digits are present.',
  ],
  FileUpload: [
    'fields',
    '文件选择',
    '支持拖放与键盘选择。onFiles 只返回本地 File 列表，传输由应用负责。',
    'Pick or drop files. onFiles returns local File objects and leaves transfer to the host app.',
  ],
  DatePicker: [
    'fields',
    '日期选择',
    '使用系统日期面板，输入值为 YYYY-MM-DD，可设置最早和最晚日期。',
    'Open the system date picker and read YYYY-MM-DD values with optional date bounds.',
  ],
  DateRangePicker: [
    'fields',
    '日期范围',
    '选择本地开始和结束日期。两端互相限制，使用字段名后缀 .start 和 .end 提交。',
    'Choose a bounded local date range. Dates constrain each other and submit with .start and .end field names.',
  ],
  TimePicker: [
    'fields',
    '时间选择',
    '复用系统时间控件，返回本地时间字符串。可通过 step 调整秒数间隔。',
    'Read a local time string through the native control. The step attribute defines intervals in seconds.',
  ],
  ColorPicker: [
    'fields',
    '颜色选择',
    '打开系统颜色面板，把选中的十六进制颜色映射到主题变量。',
    'Map the hex color from the native picker to a theme token.',
  ],
  Checkbox: [
    'choices',
    '复选框',
    '单个布尔选择，支持部分选中状态。onCheckedChange 返回布尔值。',
    'Toggle an independent option, including a mixed state. onCheckedChange receives a boolean.',
  ],
  CheckboxGroup: [
    'choices',
    '复选框组',
    '在一组互不排斥的选项中选择多项。返回选中值数组，支持同名表单提交。',
    'Choose several options and receive an array of values. Submit them under a shared field name.',
  ],
  RadioGroup: [
    'choices',
    '单选组',
    '在互斥选项中选择一项。方向键移动时跳过禁用项。',
    'Choose a single option. Arrow keys skip disabled items.',
  ],
  Switch: [
    'choices',
    '开关',
    '适用于立即生效的开关设置。标签可放在斜切滑块的左侧或右侧。',
    'Change a setting immediately with an angled thumb. Place the label on either side.',
  ],
  Slider: [
    'choices',
    '滑块',
    '用拖动和方向键调整连续数值，formatValue 可以补充单位。',
    'Adjust a value by dragging or using the arrow keys. Include a unit through formatValue.',
  ],
  Rating: [
    'choices',
    '评分',
    '用一组原生单选项评分，支持键盘和表单提交。',
    'Collect a star rating with native radio inputs, keyboard selection and form submission.',
  ],
  Select: [
    'choices',
    '下拉选择',
    '从预设选项中选择一项。支持键盘搜索、禁用选项和表单值。',
    'Pick one option with keyboard typeahead, disabled choices and native form values.',
  ],
  Combobox: [
    'choices',
    '可搜索选择',
    '输入名称或关键词缩小选项范围，用方向键和回车确认。',
    'Filter by name or keyword, then choose with the arrow keys and Enter.',
  ],
  Listbox: [
    'choices',
    '列表框',
    '在可见的选项中选择一项。方向键聚焦，输入首字母定位，回车或空格确认。',
    'Expose the options directly. Move with arrows, type a prefix to find an item and commit with Enter or Space.',
  ],
  MultiSelect: [
    'choices',
    '多选下拉框',
    '搜索并反复选择多个选项。按 Esc 关闭面板，保留已选项。',
    'Search and toggle multiple options. Escape closes the list and preserves the selection.',
  ],
  SegmentedControl: [
    'choices',
    '分段选择',
    '横向拖动、点击或按方向键切换模式。主模式用白底红线，次级设置用纯色。',
    'Switch modes by dragging, clicking or using arrow keys. Use contrast for main modes and accent for secondary settings.',
  ],
  SceneSelector: [
    'choices',
    '场景选择',
    '通过图像预览选择场景。选中项带勾选角标，适合光照、视角和主题切换。',
    'Choose a lighting preset, view or theme from image previews with a visible check mark.',
  ],
  Badge: [
    'display',
    '徽标',
    '用短标签传达状态，支持语义色、实色填充和状态点。',
    'Identify a state with a short label, semantic color, optional dot or solid fill.',
  ],
  Chip: [
    'display',
    '可移除标签',
    '标示选中的筛选条件或条目，可在标签末端提供移除按钮。',
    'Represent a selected filter or item with an optional remove action.',
  ],
  Image: [
    'display',
    '图片',
    '为图片保留尺寸并支持切角、裁切和加载失败时的替代内容。',
    'Reserve media space with optional clipped corners, fitting and fallback content on failure.',
  ],
  ScrollShadow: [
    'display',
    '滚动阴影',
    '通过边缘渐隐提示区域还有内容。滚动到底部后自动移除底部遮罩。',
    'Fade the edges of a scrollable region to indicate additional content. The fade disappears at the boundary.',
  ],
  Avatar: [
    'display',
    '头像',
    '显示用户或助手的图像。资源加载失败时用姓名首字母或自定义内容代替。',
    'Identify a person or assistant. Fall back to initials or custom content if the image fails.',
  ],
  AvatarGroup: [
    'display',
    '头像组',
    '叠放多个头像，超过 limit 的部分以数量展示。',
    'Stack avatars and summarize overflow with a count after the visible limit.',
  ],
  Card: [
    'display',
    '卡片',
    '提供玻璃、实色和描边三种表面。默认切去左上与右下两角。',
    'Group content on glass, a solid fill or an outline. Two opposing corners are cut by default.',
  ],
  Panel: [
    'display',
    '面板',
    '带红色顶线与双斜杠标题的内容容器，可追加头部操作和底部工具。',
    'Frame controls beneath a red rule and double-slash heading, with optional header actions and a footer.',
  ],
  Preference: [
    'display',
    '设置行',
    '将图标、名称、说明和右侧控件对齐。为嵌入的控件单独设置可访问名称。',
    'Align an icon, a label, supporting text and a control. Give the embedded field its own accessible name.',
  ],
  Divider: [
    'display',
    '分隔线',
    '按水平或垂直方向分隔内容。横向分隔线可以添加小标题。',
    'Separate content horizontally or vertically. Horizontal dividers can carry a short heading.',
  ],
  Kbd: [
    'display',
    '快捷键',
    '标出单个键名或组合键。快捷键监听由调用方实现。',
    'Show a key or shortcut. The host app handles the actual key binding.',
  ],
  Table: [
    'display',
    '数据表格',
    '以稳定的行键渲染结构化数据。为列设置 sortBy 可开启不修改原数组的排序。',
    'Render keyed rows with custom cells. Supply sortBy for sorting that preserves the original array.',
  ],
  Timeline: [
    'display',
    '时间线',
    '按顺序展示事件、时间与说明，适合更新历史和操作记录。',
    'Arrange events, timestamps and descriptions as a history or activity feed.',
  ],
  Calendar: [
    'display',
    '日历',
    '按本地日期选择一天。方向键逐日或逐周移动，Page Up 和 Page Down 切换月份。',
    'Select a local date. Use arrows for days and weeks, or Page Up and Page Down for months.',
  ],
  Navbar: [
    'navigation',
    '导航栏',
    '响应容器宽度，空间不足时折叠链接。展开后可按 Esc 收起并返回菜单按钮。',
    'Collapse links to fit a narrow container. Escape closes the menu and returns focus to its button.',
  ],
  Tabs: [
    'navigation',
    '标签页',
    '在同一区域切换关联内容，支持斜切和下划线两种外观以及手动激活模式。',
    'Switch related panels in place. Choose angled plates or an underline, with optional manual activation.',
  ],
  Accordion: [
    'navigation',
    '折叠面板',
    '逐项展开详细信息。设置 multiple 后可以同时打开多项。',
    'Reveal detailed content on demand. Enable multiple to keep several sections open.',
  ],
  Breadcrumbs: [
    'navigation',
    '面包屑',
    '展示当前页面在站点中的路径，最后一项自动标注为当前页面。',
    'Expose the path to this page. The last crumb is marked as the current page.',
  ],
  Pagination: [
    'navigation',
    '分页',
    '浏览从 1 开始的页码。total 表示总页数，compact 可收起中间页码。',
    'Navigate one-based pages. total counts pages, and compact collapses the page buttons.',
  ],
  Steps: [
    'navigation',
    '步骤条',
    '展示流程进展。current 从 0 开始，传入 onStepChange 可直接跳转。',
    'Mark progress through a flow. current is zero-based. Pass onStepChange to enable direct navigation.',
  ],
  SceneIndex: [
    'navigation',
    '场景序号',
    '将当前位置、标题和翻页控件合成一个底板。序号从 1 开始，首尾循环。',
    'Combine position, title and navigation on one plate. One-based indices wrap at both ends.',
  ],
  Alert: [
    'feedback',
    '提示条',
    '提示成功、警告或错误状态，可提供关闭操作。错误会作为即时通知播报。',
    'Present a success, warning or error message with optional dismissal. Errors are announced as alerts.',
  ],
  Toast: [
    'feedback',
    '轻提示',
    '通过 ToastProvider 与 useToast 发送短暂通知。支持队列上限、手动关闭和操作按钮。',
    'Send brief notifications with ToastProvider and useToast. Limit the queue or include a dismissible action.',
  ],
  Progress: [
    'feedback',
    '进度条',
    '带三段式前缘的加载条。传入数值时显示进度，省略 value 时显示等待动画。',
    'Show progress with a striped leading edge. Omit value for an indeterminate task.',
  ],
  CircularProgress: [
    'feedback',
    '环形进度',
    '在紧凑区域展示比例。省略 value 时显示等待动画，可使用 diameter 与 thickness 调节尺寸。',
    'Show a compact percentage, or omit value for an indeterminate wait. Set diameter and thickness to fit.',
  ],
  Spinner: [
    'feedback',
    '加载指示',
    '在局部区域标示进行中的操作，label 用于描述等待内容。',
    'Mark an operation in progress and describe the wait with an accessible label.',
  ],
  Skeleton: [
    'feedback',
    '骨架屏',
    '用接近最终内容的尺寸预留加载空间，减少布局移动。',
    'Reserve space while content loads. Match the dimensions to the expected result.',
  ],
  EmptyState: [
    'feedback',
    '空状态',
    '为空列表或无搜索结果提供解释和可继续操作的入口。',
    'Explain an empty list or search result and offer an action to continue.',
  ],
  Dialog: [
    'overlays',
    '对话框',
    '需要用户集中处理一项任务时使用。打开时限制焦点，关闭后回到触发器。',
    'Focus on one task, trap focus while open and restore it to the trigger on close.',
  ],
  Drawer: [
    'overlays',
    '侧边抽屉',
    '桌面端从右侧滑入，窄屏铺满视口。独立滚动区让底部操作始终可见。',
    'Slide in from the right and fill narrow screens. The body scrolls independently from the actions.',
  ],
  Popover: [
    'overlays',
    '气泡面板',
    '在触发器旁展示交互内容。浮层随可用空间自动调整方向。',
    'Place interactive content next to a trigger. The surface adjusts to available space.',
  ],
  Tooltip: [
    'overlays',
    '工具提示',
    '鼠标悬停或键盘聚焦时提供补充说明。操作名称仍需直接标在触发器上。',
    'Add context on hover or focus. Keep the action name accessible on the trigger itself.',
  ],
  DropdownMenu: [
    'overlays',
    '下拉菜单',
    '集中放置上下文操作，支持方向键、快捷键提示、分隔和危险操作标识。',
    'Collect contextual actions with keyboard navigation, shortcut hints, dividers and danger styling.',
  ],
  CommandPalette: [
    'overlays',
    '命令面板',
    '按名称、分组和关键词查找操作。可选快捷键，方向键移动，回车执行。',
    'Find commands by name, group or keyword. Register an optional shortcut, navigate with arrows and press Enter.',
  ],
  AgentChat: [
    'chat',
    '智能体对话',
    '组合消息、状态和输入框。传入 transport 返回纯文本或异步文本增量，支持停止生成。',
    'Combine messages, status and input. Return text or an async stream of deltas from a cancellable transport.',
  ],
  Conversation: [
    'chat',
    '会话列表',
    '滚动对话记录。接近底部时跟随新消息，手动向上翻阅时保留阅读位置。',
    'Follow new messages near the bottom of a scrollable log and preserve position while reading history.',
  ],
  Message: [
    'chat',
    '消息',
    '区分用户、助手、系统和工具消息，可插入头像、时间和操作区。',
    'Distinguish user, assistant, system and tool messages with optional avatars, times and actions.',
  ],
  PromptInput: [
    'chat',
    '对话输入框',
    '回车发送，Shift + Enter 换行。支持中文输入法、停止、附件和发送失败后保留草稿。',
    'Send with Enter or insert a new line with Shift + Enter. Supports IME input, stop, files and draft recovery.',
  ],
  PromptSuggestions: [
    'chat',
    '建议提问',
    '提供一组快捷问题，交由调用方决定填入输入框还是直接发送。',
    'Offer suggested prompts. Use onSelect to prefill a draft or send a chosen question.',
  ],
  AttachmentList: [
    'chat',
    '附件列表',
    '列出文件名与大小，可移除单个附件。组件只展示文件信息。',
    'Display names and sizes of attached files with optional removal by index.',
  ],
  SkillPicker: [
    'chat',
    '技能选择',
    '按名称、标识符或描述筛选技能，选择后返回技能 ID，不会自动安装或调用。',
    'Filter skills by name, ID or description. Choosing one returns its ID without installing or running it.',
  ],
  ModelPicker: [
    'chat',
    '模型选择',
    '在应用定义的模型列表中切换。选中值可以传给宿主的请求函数。',
    'Choose among app-defined model IDs and pass the selected value to the host transport.',
  ],
  MessageActions: [
    'chat',
    '消息操作',
    '为回复提供复制、重新生成和有用性反馈，回调可按需传入。',
    'Attach copy, retry and optional positive or negative feedback to a reply.',
  ],
  BranchSwitcher: [
    'chat',
    '版本切换',
    '浏览同一问题的多个回复版本。序号从 1 开始，在边界禁用翻页。',
    'Browse alternative replies with a one-based index and disabled boundary actions.',
  ],
  AgentCard: [
    'activity',
    '智能体名片',
    '展示一个智能体的名称、职责和当前运行状态，可嵌入额外操作。',
    'Identify an agent by name, responsibility and current state, with room for extra actions.',
  ],
  AgentStatus: [
    'activity',
    '运行状态',
    '用文字和图标区分待命、运行、等待、完成、停止和异常六种状态。',
    'Represent idle, running, waiting, done, stopped and error states with both text and an icon.',
  ],
  ThinkingIndicator: [
    'activity',
    '等待回复',
    '在首个回复到达前，用简短的可见状态和轻量动效提供反馈。',
    'Show a brief status with subtle motion while waiting for the first response.',
  ],
  AgentHandoff: [
    'activity',
    '任务移交',
    '展示移交双方、任务状态和交接说明。实际调度由宿主应用处理。',
    'Identify the sending and receiving agents, state and handoff notes. Your app handles dispatch.',
  ],
  TaskQueue: [
    'activity',
    '任务队列',
    '列出并发任务，为进行中的任务提供停止操作，为失败或中断的任务提供重试。',
    'List background tasks with stop actions for running work and retry actions for failed or interrupted work.',
  ],
  TaskList: [
    'activity',
    '任务清单',
    '逐项展示任务状态、耗时和面向用户的简短说明。',
    'Show each task with its state, elapsed time and a short user-facing detail.',
  ],
  RunTrace: [
    'activity',
    '执行记录',
    '在一个可折叠区域中展示对用户可见的步骤和完成数。',
    'Summarize completed steps and let users expand a record of visible operations.',
  ],
  ContextMeter: [
    'activity',
    '上下文用量',
    '显示已用和可用的上下文容量，接近限额时改变提示色。',
    'Compare consumed context with the limit and highlight approaching capacity.',
  ],
  TokenUsage: [
    'activity',
    'Token 统计',
    '分列显示输入、输出和总用量。实际计数从你的服务端取得。',
    'Display input, output and total token counts supplied by your service.',
  ],
  McpServers: [
    'tools',
    'MCP 服务列表',
    '查看服务状态和可用工具数量。开关发出变更请求，宿主应用负责连接和鉴权。',
    'Show server states and tool counts. Toggle callbacks request changes and the host owns connections and authentication.',
  ],
  ToolCall: [
    'tools',
    '工具调用',
    '展示工具名称、状态、耗时和脱敏后的输入输出，按需展开。',
    'Expand a tool name, state and duration to inspect redacted inputs and results.',
  ],
  ToolApproval: [
    'tools',
    '工具授权',
    '在执行前收集一次明确决定。每次请求使用唯一 requestId，服务端负责校验和执行。',
    'Collect an explicit decision for one requestId. Use a unique ID and check authorization on the server.',
  ],
  AgentQuestion: [
    'tools',
    '补充提问',
    '让用户从一组选择中补充信息。新问题可使用新的 React key 重置选择。',
    'Collect one answer from a set of options. Set a new React key for each question.',
  ],
  PlanReview: [
    'tools',
    '计划审核',
    '在继续执行前展示待办步骤，保留明确同意或拒绝的入口。',
    'Present planned steps and collect explicit approval or rejection before continuing.',
  ],
  StreamingText: [
    'output',
    '流式文本',
    '显示持续更新的纯文本和输入光标。流结束后关闭 streaming。',
    'Render text deltas with a live cursor. Turn off streaming when the response is complete.',
  ],
  CodeBlock: [
    'output',
    '代码块',
    '显示可滚动、可复制的源码，支持文件名和自定义高亮内容。',
    'Show scrollable, copyable source code with an optional filename and custom syntax highlighting.',
  ],
  Terminal: [
    'output',
    '终端输出',
    '展示命令、输出和退出码。命令只按文本渲染。',
    'Present command text, output and exit status. Commands are rendered as inert text.',
  ],
  DiffViewer: [
    'output',
    '代码差异',
    '逐行标记统一差异中的增删，并统计变更行数。',
    'Highlight additions and removals in a unified diff and summarize their line counts.',
  ],
  Artifact: [
    'output',
    '产物预览',
    '切换可信 React 预览与源码。外部返回的源码仅作为文本显示。',
    'Switch between a trusted React preview and its source. Keep external code as text.',
  ],
  FileTree: [
    'output',
    '文件树',
    '逐级展开文件夹并选择文件。只展示宿主传入的结构，不访问文件系统。',
    'Expand folders and select files in a host-supplied hierarchy. No filesystem access is needed.',
  ],
  Citation: [
    'output',
    '行内引用',
    '用编号关联一条来源。点击或用键盘打开标题、摘要和原始链接。',
    'Connect a numbered reference to its title, excerpt and original link with a keyboard-accessible popover.',
  ],
  Sources: [
    'output',
    '来源列表',
    '显示带编号的来源和摘要。长列表可以展开，链接在新窗口打开。',
    'List numbered sources with excerpts. Expand longer lists and open links in a new tab.',
  ],
} satisfies Partial<Record<keyof typeof UI, Entry>>
// Parts (e.g. DialogTitle) share a page with their component family.
export type ComponentName = keyof typeof metadata
export type AgentName = Extract<ComponentName, keyof typeof AI>
export type BasicName = Exclude<ComponentName, AgentName>
export type PageItem = {
  key: ComponentName
  slug: string
  group: Group
  agent: boolean
  name: string
  path: string
  description: Record<Locale, string>
}
export const catalog: PageItem[] = (Object.keys(metadata) as ComponentName[]).map((key) => {
  const [group, name, zh, en] = metadata[key]
  const agent = ['chat', 'activity', 'tools', 'output'].includes(group)
  const slug = key
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase()
  return {
    key,
    name,
    slug,
    group,
    agent,
    path: (agent ? '/agents/' : '/components/') + slug + '/',
    description: { zh, en },
  }
})
export const basics = catalog.filter((x) => !x.agent)
export const agents = catalog.filter((x) => x.agent)
export const byKey = Object.fromEntries(catalog.map((e) => [e.key, e])) as Record<
  ComponentName,
  PageItem
>
export const guides = [
  ['/docs/', '快速开始', 'Quick start'],
  ['/docs/installation/', '安装与集成', 'Installation'],
  ['/docs/design/', '设计原则', 'Design language'],
  ['/themes/', '主题编辑器', 'Theme editor'],
  ['/docs/accessibility/', '无障碍与键盘', 'Accessibility'],
  ['/docs/agent/', '接入智能体', 'Agent integration'],
  ['/skills/', '开发者技能', 'Skills'],
] as const
export const nav = [
  ['/docs/', '文档', 'Docs'],
  ['/components/', '组件', 'Components'],
  ['/icons/', '图标', 'Icons'],
  ['/agents/', 'Agent UI', 'Agent UI'],
  ['/skills/', 'Skills', 'Skills'],
  ['/themes/', '主题', 'Themes'],
] as const
export const routes = [
  '/',
  '/components/',
  '/icons/',
  '/agents/',
  ...guides.map((x) => x[0]),
  ...catalog.map((i) => i.path),
]
export const href = (path: string, locale: Locale) => (locale === 'zh' ? '/zh' + path : path)
export function parseURL(url: string) {
  const normalized = url.replace(/\/index\.html$/, '/').replace(/\/*$/, '/')
  const locale: Locale = normalized.startsWith('/zh/') ? 'zh' : 'en'
  // Accept old /en/ links as well as the canonical unprefixed English routes.
  return { locale, path: normalized.replace(/^\/(?:zh|en)\//, '/') }
}
