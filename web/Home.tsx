import { useState, useEffect, useRef, type ComponentType } from 'react'
import {
  AgentStatus,
  Artifact,
  Badge,
  Button,
  CodeBlock,
  Conversation,
  Message,
  MessageActions,
  PromptInput,
  PromptSuggestions,
  ToolCall,
  StreamingText,
  useAgentChat,
  type AgentTransport,
} from 'f1glass-ui'
import {
  ArrowRight,
  ArrowUpRight,
  Assistant,
  BookOpen,
  CodeFile,
  Download,
  Prism,
  Swatches,
} from 'f1glass-ui/icons'
import { agents, catalog, byKey, type PageItem } from './catalog'
import { ButtonDemo } from './demos/button'
import type { DemoProps } from './demos'
import type { ExampleRecord } from './registry'
import { Hero, Showcase } from './Landing'
import { useText } from './i18n'
import { useLocation, usePath } from './shell'

function Lookup() {
  const t = useText(),
    url = usePath(),
    { locale } = useLocation()
  const [{ example, Sample }, pick] = useState<{ example: PageItem; Sample: ComponentType<DemoProps> }>({
    example: byKey.Button,
    Sample: ButtonDemo,
  })
  const [matched, setMatch] = useState(true)
  const transport: AgentTransport = async function* (text, { signal }) {
    const clean = text.trim().toLowerCase()
    const hit =
      catalog.find((x) => x.key.toLowerCase() === clean || x.name === clean) ??
      catalog
        .filter((x) => clean.includes(x.key.toLowerCase()) || clean.includes(x.name))
        .sort((a, b) => b.key.length - a.key.length)[0]
    if (hit) {
      // Keep all other interactive demos off the homepage's initial dependency graph.
      const demo = hit.key === 'Button' ? ButtonDemo : (await import('./demos')).demoFor(hit.key)
      if (signal.aborted) return
      pick({ example: hit, Sample: demo })
    }
    setMatch(!!hit)
    const result = hit
      ? hit.key + ' · ' + hit.description[locale]
      : t(
          '找不到这个组件。试试 Button、开关 或 ToolApproval。',
          'No matching component. Try Button, Switch or ToolApproval.',
        )
    for (const char of result) {
      if (signal.aborted) return
      await new Promise((resolve) => setTimeout(resolve, locale === 'zh' ? 30 : 15))
      yield char
    }
  }
  const { messages, state, send, stop, running } = useAgentChat(transport)
  const prompts = [
    t('怎样使用开关？', 'How do I use Switch?'),
    t('介绍 ToolApproval', 'Explain ToolApproval'),
    t('配置 Tabs', 'Configure Tabs'),
  ]
  const component = example.key
  const [record, store] = useState<ExampleRecord>()
  useEffect(() => {
    const abort = new AbortController()
    if (matched)
      fetch('/registry/' + example.slug + '.json', { signal: abort.signal })
        .then((r) => (r.ok ? r.json() : undefined))
        .then((data) => {
          if (!abort.signal.aborted) store(data)
        })
        .catch(() => {})
    return () => abort.abort()
  }, [example, matched])
  return (
    <div className="agent-layout">
      <div className="feature-window interactive-chat">
        <div className="window-bar">
          <span>
            <Assistant />
            {t('组件助手', 'Component assistant')}
          </span>
          <Badge tone="positive" dot>
            {t('本地演示', 'Local demo')}
          </Badge>
        </div>
        {!messages.length ? (
          <div className="welcome">
            <div className="assistant-mark">
              <Assistant size={33} />
            </div>
            <h3>{t('想用哪个组件？', 'What are you building?')}</h3>
            <p>
              {t(
                '输入组件名，查询 API 和使用示例。',
                'Enter a component name to look up its API and example.',
              )}
            </p>
            <PromptSuggestions items={prompts} onSelect={(prompt) => void send(prompt)} />
          </div>
        ) : (
          <Conversation>
            {messages.map((m, i) => (
              <Message
                key={m.id}
                from={m.role}
                actions={
                  m.role === 'assistant' && (!running || i < messages.length - 1) ? (
                    <MessageActions text={m.text} />
                  ) : undefined
                }
              >
                <StreamingText
                  streaming={m.role === 'assistant' && running && i === messages.length - 1}
                >
                  {m.text}
                </StreamingText>
              </Message>
            ))}
          </Conversation>
        )}
        <PromptInput
          maxLength={160}
          placeholder={t('询问组件用法…', 'Ask about a component…')}
          onSend={(text) => {
            void send(text)
          }}
          running={running}
          onStop={stop}
          tools={
            <span className="input-source">
              <BookOpen size={15} />
              F1GlassUI
            </span>
          }
        />
      </div>
      <div className="agent-output">
        <div className="feature-window">
          <div className="window-bar">
            <span>{t('工具调用', 'Tool call')}</span>
            <a
              href={url('/agents/tool-call/')}
              aria-label={t('查看工具调用文档', 'Tool call documentation')}
            >
              <ArrowUpRight />
            </a>
          </div>
          <ToolCall
            name="find_component"
            state={state === 'idle' ? 'done' : state}
            input={JSON.stringify({
              query: messages.filter((m) => m.role === 'user').at(-1)?.text ?? 'Button',
            })}
            output={
              running
                ? undefined
                : matched
                  ? JSON.stringify({
                      name: component,
                      module: 'f1glass-ui' + (example.agent ? '/agent' : ''),
                    })
                  : '[]'
            }
            defaultOpen
          />
        </div>
        <div className="feature-window">
          <div className="window-bar">
            <span>{t('组件预览', 'Component preview')}</span>
            <AgentStatus state={state === 'idle' ? 'done' : state} />
          </div>
          {matched ? (
            <div className="inline-artifact">
              <Artifact
                key={component}
                title={component + '.tsx'}
                language="tsx"
                code={
                  record?.key === component
                    ? record.code[locale]
                    : 'import { ' +
                      component +
                      " } from 'f1glass-ui" +
                      (example.agent ? '/agent' : '') +
                      "'"
                }
              >
                <div className="agent-live">
                  <Sample shape="rect" />
                </div>
                <a className="text-link" href={url(example.path)}>
                  {t('打开交互示例', 'Open live example')}
                  <ArrowRight />
                </a>
              </Artifact>
            </div>
          ) : (
            <p className="no-output">{t('无匹配结果', 'No matches')}</p>
          )}
        </div>
      </div>
    </div>
  )
}

function AgentShowcase() {
  const t = useText(),
    url = usePath(),
    { locale } = useLocation()
  return (
    <section className="wrap agent-section home-section">
      <div className="feature-lead">
        <div>
          <span className="micro-heading">
            <Assistant />
            Agent UI
          </span>
          <h2>{t('从对话到工具调用', 'From chat to action')}</h2>
        </div>
        <div>
          <p>
            {t(
              agents.length +
                ' 个智能体组件，覆盖流式对话、工具授权和产物预览。试着查询一个组件，查看调用过程与结果。',
              agents.length +
                ' building blocks for chat, tool approvals and artifacts. Try a lookup and follow the call through to the result.',
            )}
          </p>
          <a className="text-link" href={url('/agents/')}>
            {t('探索 Agent UI', 'Explore Agent UI')}
            <ArrowRight />
          </a>
        </div>
      </div>
      <Lookup key={locale} />
    </section>
  )
}
function Extras() {
  const t = useText(),
    url = usePath()
  return (
    <section aria-label={t('开发资源', 'Developer resources')} className="wrap home-extras home-section">
      <div className="resource-panel">
        <div className="home-theme-render" aria-hidden>
          <span className="tint-dots">
            <i />
            <i />
            <i />
            <i />
          </span>
          <Prism size={76} />
        </div>
        <span className="micro-heading">
          <Swatches />
          {t('主题', 'Themes')}
        </span>
        <h2>{t('调出你的玻璃质感', 'Tune the glass')}</h2>
        <p>
          {t(
            '实时调整颜色、模糊、倾角与切角，导出 CSS 或 React 配置。',
            'Tune color, blur, slant and corners, then export CSS or React settings.',
          )}
        </p>
        <a className="text-link" href={url('/themes/')}>
          {t('打开主题编辑器', 'Open theme editor')}
          <ArrowUpRight />
        </a>
      </div>
      <div className="resource-panel">
        <span className="micro-heading">
          <CodeFile />
          Skills
        </span>
        <h2>{t('在编辑器中使用', 'Use in your editor')}</h2>
        <p>
          {t(
            '安装组件包后，在项目目录执行以下命令，让编程助手了解组件与 Agent 接入方式。',
            'After installing the library, run this in your project to add both UI and agent skills.',
          )}
        </p>
        <CodeBlock code="npx --no-install f1glass-skills add all" language="Shell" />
        <div className="resource-actions">
          <a className="text-link" href={url('/skills/')}>
            {t('查看 Skills 指南', 'Skills guide')}
            <ArrowRight />
          </a>
          <Button variant="ghost" size="sm" asChild>
            <a download href="/downloads/skills.zip">
              <Download />
              {t('下载', 'Download')}
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
export function Home() {
  const landing = useRef<HTMLElement>(null)
  useEffect(() => {
    const panels = landing.current!.querySelectorAll('.show-tile, .home-theme-render')
    if (!window.IntersectionObserver) {
      panels.forEach((panel) => panel.setAttribute('data-art', ''))
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          entry.target.setAttribute('data-art', '')
          observer.unobserve(entry.target)
        }
      },
      { rootMargin: '40px 120px' },
    )
    panels.forEach((panel) => observer.observe(panel))
    return () => observer.disconnect()
  }, [])
  return (
    <main ref={landing} id="main" className="landing">
      <Hero />
      <Showcase />
      <AgentShowcase />
      <Extras />
    </main>
  )
}
