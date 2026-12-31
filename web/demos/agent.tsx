import { useState } from 'react'
import { Button, Slider, Badge, Avatar } from 'f1glass-ui'
import {
  AgentCard,
  AgentHandoff,
  Citation,
  FileTree,
  McpServers,
  SkillPicker,
  TaskQueue,
  ThinkingIndicator,
  type QueuedTask,
  AgentChat,
  AgentChatMessages,
  AgentChatStatus,
  AgentChatPrompt,
  AgentQuestion,
  AgentStatus,
  Artifact,
  AttachmentList,
  BranchSwitcher,
  CodeBlock,
  ContextMeter,
  Conversation,
  DiffViewer,
  Message,
  MessageContent,
  MessageHeader,
  MessageBody,
  MessageActions,
  ModelPicker,
  PlanReview,
  PromptInput,
  PromptSuggestions,
  RunTrace,
  Sources,
  StreamingText,
  TaskList,
  Terminal,
  TokenUsage,
  ToolApproval,
  ToolCall,
  type AgentTransport,
  type RunState,
} from 'f1glass-ui/agent'
import { useText } from '../i18n'
import type { DemoProps } from './index'

export function AgentChatDemo() {
  const t = useText()
  const transport: AgentTransport = async function* (prompt, { signal }) {
    const reply =
      t('本地演示 · 已收到「', 'Local demo · Received “') +
      prompt +
      t('」。这是逐字显示的本地回复。', '”. This message streams locally.')
    for (const char of reply) {
      if (signal.aborted) return
      await new Promise((resolve) => setTimeout(resolve, 32))
      yield char
    }
  }
  return (
    <AgentChat
      key={t('zh', 'en')}
      transport={transport}
      initial={[
        {
          id: 'hello',
          role: 'assistant',
          text: t('你好！发一条消息，试试流式回复。', 'Send a message to try streaming.'),
        },
      ]}
    >
      <AgentChatMessages name="Atlas" />
      <AgentChatStatus />
      <AgentChatPrompt placeholder={t('试着发送消息…', 'Send a message…')} />
    </AgentChat>
  )
}
export function ConversationDemo() {
  const t = useText()
  return (
    <Conversation>
      <Message from="user">{t('项目里有几个文件？', 'How many files are in this project?')}</Message>
      <Message from="assistant" name="Atlas">
        {t('共 12 个文件，包括 3 份设计稿。', '12 files, including 3 design drafts.')}
      </Message>
    </Conversation>
  )
}
export function MessageDemo() {
  const t = useText()
  return (
    <Message from="assistant" asChild>
      <article>
        <Avatar name="Atlas" size="sm" />
        <MessageContent>
          <MessageHeader>
            <strong>Atlas</strong>
            <span>14:03</span>
          </MessageHeader>
          <MessageBody>
            {t('整理完成，发现 3 份待审阅的设计稿。', 'Found three design drafts ready for review.')}
          </MessageBody>
        </MessageContent>
      </article>
    </Message>
  )
}
export function PromptInputDemo() {
  const t = useText()
  const [last, set] = useState('')
  return (
    <div style={{ display: 'grid', gap: 10, width: '100%' }}>
      <PromptInput
        onSend={set}
        placeholder={t('输入测试消息…', 'Write a test message…')}
        maxLength={180}
      />
      <small role="status" style={{ overflowWrap: 'anywhere' }}>
        {last && t('本地消息 · ', 'Local message · ') + last}
      </small>
    </div>
  )
}
export function PromptSuggestionsDemo() {
  const t = useText()
  const [draft, set] = useState('')
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <PromptSuggestions
        items={[t('汇总项目', 'Summarize project'), t('查看待办', 'List tasks')]}
        onSelect={set}
      />
      <PromptInput value={draft} onValueChange={set} onSend={() => set('')} />
    </div>
  )
}
export function AttachmentListDemo() {
  const t = useText()
  const files = [
    { name: 'tasks.csv', size: 40234 },
    { name: 'projects.json', size: 2190 },
  ]
  const [list, set] = useState(files)
  return list.length ? (
    <AttachmentList files={list} onRemove={(i) => set(list.filter((_, n) => n !== i))} />
  ) : (
    <Button shape="rect" onClick={() => set(files)}>
      {t('恢复样例', 'Restore sample')}
    </Button>
  )
}
export function ModelPickerDemo({ animated = true, shape }: DemoProps = {}) {
  return (
    <ModelPicker
      shape={shape}
      animated={animated}
      defaultValue="small"
      models={[
        { value: 'small', label: 'Atlas Mini' },
        { value: 'large', label: 'Atlas Pro' },
      ]}
    />
  )
}
export function MessageActionsDemo() {
  const t = useText()
  const [version, set] = useState(1)
  const [vote, record] = useState<'up' | 'down' | null>(null)
  return (
    <Message
      from="assistant"
      actions={
        <MessageActions
          text={t('分析报告', 'Analysis') + ' · v' + version}
          onRetry={() => set(version + 1)}
          onFeedback={record}
        />
      }
    >
      {t('分析报告', 'Analysis')} · v{version} {vote && t('已记录反馈', 'Feedback recorded')}
    </Message>
  )
}
export function BranchSwitcherDemo() {
  const t = useText()
  const [v, set] = useState(1)
  const answers = [
    t('按名称排序', 'Sort by name'),
    t('按日期排序', 'Sort by date'),
    t('按项目分组', 'Group by project'),
  ]
  return (
    <div>
      <p>{answers[v - 1]}</p>
      <BranchSwitcher total={answers.length} value={v} onValueChange={set} />
    </div>
  )
}
export function AgentCardDemo() {
  const t = useText()
  return (
    <AgentCard name="Atlas" role={t('数据分析师', 'Data analyst')} state="running">
      <ContextMeter used={4096} limit={8192} />
    </AgentCard>
  )
}
export function AgentStatusDemo() {
  const states: RunState[] = ['idle', 'running', 'waiting', 'done', 'error', 'stopped']
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      {states.map((state) => (
        <AgentStatus key={state} state={state} />
      ))}
    </div>
  )
}
export function TaskListDemo() {
  const t = useText()
  return (
    <TaskList
      items={[
        { label: t('读取项目文件', 'Read project files'), state: 'done', duration: '0.3 s' },
        { label: t('整理待办事项', 'Organize tasks'), state: 'running' },
        { label: t('生成报告', 'Create report'), state: 'idle' },
      ]}
    />
  )
}
export function RunTraceDemo() {
  const t = useText()
  return (
    <RunTrace
      defaultOpen
      items={[
        { label: t('载入数据', 'Load data'), state: 'done', duration: '120 ms' },
        { label: t('汇总项目', 'Summarize project'), state: 'done', duration: '31 ms' },
        { label: t('导出结果', 'Export results'), state: 'waiting' },
      ]}
    />
  )
}
export function ContextMeterDemo() {
  const t = useText()
  const [n, set] = useState(3500)
  return (
    <div style={{ display: 'grid', gap: 24, width: '100%' }}>
      <ContextMeter used={n} limit={8192} />
      <Slider label={t('调整用量', 'Change usage')} max={8192} value={n} onValueChange={set} />
    </div>
  )
}
export function TokenUsageDemo() {
  return <TokenUsage input={3480} output={582} />
}
export function ToolCallDemo() {
  return (
    <ToolCall
      name="read_tasks"
      state="done"
      duration="98 ms"
      input='{"file":"tasks.csv"}'
      output='{"count":12,"completed":7}'
      defaultOpen
    />
  )
}
export function ToolApprovalDemo() {
  const t = useText()
  const [id, setId] = useState(1)
  const [status, set] = useState('')
  return (
    <div>
      <ToolApproval
        title={t('允许读取任务文件？', 'Allow reading tasks?')}
        description="tasks.csv · 39 KB"
        requestId={String(id)}
        onDecide={(choice) => set(choice)}
      />
      {status && (
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setId(id + 1)
            set('')
          }}
        >
          {t('新建请求', 'New request')}
        </Button>
      )}
    </div>
  )
}
export function AgentQuestionDemo() {
  const t = useText()
  const [answer, set] = useState('')
  return (
    <div>
      <AgentQuestion
        question={t('选择报告格式', 'Choose a report format')}
        options={[
          { label: 'CSV', value: 'CSV' },
          { label: 'JSON', value: 'JSON' },
        ]}
        onAnswer={set}
      />
      {answer && <p role="status">report.{answer.toLowerCase()}</p>}
    </div>
  )
}
export function PlanReviewDemo() {
  const t = useText()
  const [decision, set] = useState('')
  return (
    <div>
      <PlanReview
        requestId="plan-07"
        title={t('生成项目周报', 'Create weekly report')}
        steps={[t('检查本地数据', 'Check local data'), t('按项目统计进度', 'Compare project progress')]}
        onDecide={set}
      />
      {decision && <small>{t('这是本地演示，未执行任何操作。', 'Local demo. No actions ran.')}</small>}
    </div>
  )
}
export function StreamingTextDemo() {
  const t = useText()
  const [length, set] = useState(9)
  const text = t(
    '正在整理项目更新和本周的待办事项。',
    'Organizing project updates and tasks for this week.',
  )
  return (
    <div style={{ display: 'grid', gap: 16, width: '100%' }}>
      <StreamingText streaming={length < text.length}>{text.slice(0, length)}</StreamingText>
      <Slider
        label={t('显示字符', 'Visible characters')}
        value={length}
        min={1}
        max={text.length}
        onValueChange={set}
      />
    </div>
  )
}
export function CodeBlockDemo() {
  return <CodeBlock language="tsx" code={'<Button>Start</Button>'} />
}
export function TerminalDemo() {
  return <Terminal command="npm run check" output="tsc --noEmit" exitCode={0} />
}
export function DiffViewerDemo() {
  return (
    <DiffViewer
      filename="theme.css"
      diff={'  :root {\n-   --f1-blur: 16px;\n+   --f1-blur: 24px;\n  }'}
    />
  )
}
export function ArtifactDemo() {
  return (
    <Artifact
      title="Status.tsx"
      code={'<Badge shape="rect" tone="positive" dot>Ready</Badge>'}
      language="tsx"
    >
      <Badge shape="rect" tone="positive" dot>
        Ready
      </Badge>
    </Artifact>
  )
}
export function SourcesDemo() {
  const t = useText()
  return (
    <Sources
      limit={1}
      items={[
        { title: 'React', href: 'https://react.dev/', excerpt: t('组件与状态', 'Components and state') },
        {
          title: 'MDN',
          href: 'https://developer.mozilla.org/',
          excerpt: t('浏览器接口', 'Browser APIs'),
        },
      ]}
    />
  )
}
export function SkillPickerDemo() {
  const t = useText()
  return (
    <SkillPicker
      defaultValue="f1glass-ui"
      skills={[
        {
          id: 'f1glass-ui',
          name: 'f1glass-ui',
          description: t('设计主题和页面控件', 'Themes and everyday controls'),
        },
        {
          id: 'f1glass-agent',
          name: 'f1glass-agent',
          description: t('对话与工具授权', 'Chat and approval workflows'),
        },
      ]}
    />
  )
}
export function AgentHandoffDemo() {
  const t = useText()
  return (
    <AgentHandoff from="Atlas" to="Echo" state="done">
      {t('已将摘要发送到审阅队列。', 'The summary is ready for review.')}
    </AgentHandoff>
  )
}
export function ThinkingIndicatorDemo() {
  const t = useText()
  return <ThinkingIndicator label={t('正在整理资料', 'Organizing sources')} />
}
export function TaskQueueDemo() {
  const t = useText()
  const [tasks, set] = useState<QueuedTask[]>([
    { id: 'report', label: t('生成报告', 'Report'), state: 'running' },
    { id: 'assets', label: t('导出文件', 'Export'), state: 'error' },
  ])
  function update(id: string, state: RunState) {
    set((old) => old.map((task) => (task.id === id ? { ...task, state } : task)))
  }
  return (
    <TaskQueue
      tasks={tasks}
      onRetry={(id) => update(id, 'running')}
      onStop={(id) => update(id, 'stopped')}
    />
  )
}
export function McpServersDemo() {
  const t = useText()
  const [servers, set] = useState([
    { id: 'docs', name: t('文档索引', 'Docs index'), enabled: true, tools: 3 },
    { id: 'design', name: t('设计资源', 'Design files'), enabled: false, tools: 5 },
  ])
  return (
    <McpServers
      servers={servers}
      onToggle={(id, enabled) => set((old) => old.map((s) => (s.id === id ? { ...s, enabled } : s)))}
    />
  )
}
export function CitationDemo() {
  const t = useText()
  return (
    <p>
      {t('组件可以通过属性组合。', 'Compose components with props.')}
      <Citation
        index={1}
        source={{
          title: 'React',
          href: 'https://react.dev/',
          excerpt: t('阅读 React 组件介绍。', 'Read the React component guide.'),
        }}
      />
    </p>
  )
}
export function FileTreeDemo() {
  return (
    <FileTree
      label="Project"
      defaultExpanded={['src']}
      defaultValue="app"
      items={[
        {
          id: 'src',
          name: 'src',
          children: [
            { id: 'app', name: 'App.tsx', badge: 'M' },
            { id: 'style', name: 'theme.css' },
          ],
        },
        { id: 'readme', name: 'README.md' },
      ]}
    />
  )
}
