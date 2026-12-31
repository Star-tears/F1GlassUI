import type { Locale } from 'f1glass-ui'

export const paletteKey = 'f1glass-ui:favorite-colors'

export function palette(locale: Locale) {
  const zh = locale === 'zh'
  return {
    title: zh ? '主题色板' : 'Color palette',
    colors: [
      [zh ? '竞速红' : 'Racing red', '#ED2423'],
      [zh ? '钴蓝' : 'Cobalt', '#2762D8'],
      [zh ? '翡翠绿' : 'Emerald', '#008460'],
    ],
    save: zh ? '收藏' : 'Save ',
    unsave: zh ? '取消收藏' : 'Unsave ',
    copy: zh ? '复制色值 ' : 'Copy ',
    count: (n: number) => (zh ? '已收藏 ' + n : n + ' saved'),
  }
}

export function firstComponent(locale: Locale) {
  const label = locale === 'zh' ? '桌面通知' : 'Notifications'
  const note = locale === 'zh' ? '有新评论时通知我' : 'Notify me about new comments'
  return `'use client'
import { useId } from 'react'
import {
  F1Provider, Preference, PreferenceControl,
  PreferenceDescription, PreferenceIcon, PreferenceLabel, Switch,
} from 'f1glass-ui'
import { Gauge } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'

export default function App() {
  const id = useId()
  return (
    <F1Provider locale="${locale}" theme="dark">
      <Preference shape="rect">
        <PreferenceIcon aria-hidden><Gauge /></PreferenceIcon>
        <PreferenceLabel asChild>
          <label htmlFor={id}>${label}</label>
        </PreferenceLabel>
        <PreferenceControl>
          <Switch id={id} aria-describedby={id + '-hint'} defaultChecked />
        </PreferenceControl>
        <PreferenceDescription id={id + '-hint'}>
          ${note}
        </PreferenceDescription>
      </Preference>
    </F1Provider>
  )
}`
}

export function headlessExample(locale: Locale) {
  const zh = locale === 'zh'
  return `'use client'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'f1glass-ui/headless'
import './session.css'

export default function Session() {
  return (
    <Tabs defaultValue="practice" className="session">
      <TabsList aria-label="${zh ? '比赛时段' : 'Session'}">
        <TabsTrigger value="practice">${zh ? '练习赛' : 'Practice'}</TabsTrigger>
        <TabsTrigger value="race">${zh ? '正赛' : 'Race'}</TabsTrigger>
      </TabsList>
      <TabsContent value="practice">${zh ? '周五' : 'Friday'} · 14:00</TabsContent>
      <TabsContent value="race">${zh ? '周日' : 'Sunday'} · 15:00</TabsContent>
    </Tabs>
  )
}`
}

export function paletteExample(locale: Locale) {
  const zh = locale === 'zh'
  const { colors, title, save, unsave, copy } = palette(locale)
  const rows = colors.map(([name, hex]) => `  ['${name}', '${hex}'],`).join('\n')
  return `'use client'

import { useEffect, useState } from 'react'
import { Badge, CopyButton, F1Provider, IconButton, Panel } from 'f1glass-ui'
import { Star } from 'f1glass-ui/icons'
import 'f1glass-ui/styles.css'
import './palette.css'

const colors = [
${rows}
]
const paletteKey = '${paletteKey}'

export default function Palette() {
  const [saved, setSaved] = useState<string[]>([])
  useEffect(() => {
    try {
      setSaved(localStorage.getItem(paletteKey)?.split(',').filter(Boolean) ?? [])
    } catch {
      // ${zh ? '浏览器限制存储时，仅在本页保留收藏。' : 'Keep favorites in memory if storage is unavailable.'}
    }
  }, [])
  function toggle(hex: string) {
    const next = saved.includes(hex) ? saved.filter((c) => c !== hex) : [...saved, hex]
    setSaved(next)
    try {
      localStorage.setItem(paletteKey, next.join(','))
    } catch {
      // ${zh ? '当前页面仍可使用收藏。' : 'Favorites still work on this page.'}
    }
  }
  return (
    <F1Provider locale="${locale}" theme="dark">
      <Panel
        code="F1GlassUI"
        title="${title}"
        className="quick-palette"
        action={<Badge aria-live="polite">{${zh ? "'已收藏 ' + saved.length" : "saved.length + ' saved'"}}</Badge>}
      >
        {colors.map(([name, hex]) => {
          const active = saved.includes(hex)
          return (
            <div key={hex} className="swatch-row">
              <span className="swatch-color" style={{ backgroundColor: hex }} aria-hidden />
              <div className="swatch-label">
                <strong>{name}</strong>
                <code>{hex}</code>
              </div>
              <IconButton
                label={'${save}' + name}
                title={(active ? '${unsave}' : '${save}') + name}
                size="sm"
                variant="ghost"
                aria-pressed={active}
                onClick={() => toggle(hex)}
              >
                <Star fill={active ? 'currentColor' : 'none'} />
              </IconButton>
              <CopyButton size="sm" variant="glass" label={'${copy}' + hex} text={hex} />
            </div>
          )
        })}
      </Panel>
    </F1Provider>
  )
}`
}

export function agentExample(locale: Locale) {
  return `'use client'

import { F1Provider } from 'f1glass-ui'
import { AgentChat, type AgentTransport } from 'f1glass-ui/agent'
import 'f1glass-ui/styles.css'

const transport: AgentTransport = async function* (prompt, { signal, history }) {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, history }),
    signal,
  })
  if (!res.ok || !res.body) throw new Error('Chat unavailable')

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
  try {
    while (!signal.aborted) {
      const { value, done } = await reader.read()
      if (done) break
      yield value
    }
  } finally {
    reader.releaseLock()
  }
}

export default function Chat() {
  return (
    <F1Provider locale="${locale}" theme="dark">
      <AgentChat transport={transport} />
    </F1Provider>
  )
}`
}

export function decisionExample(locale: Locale) {
  return `import { useState } from 'react'
import { ToolApproval, type Decision } from 'f1glass-ui/agent'

export default function Review({ id }: { id: string }) {
  const [decisions, set] = useState<Record<string, Decision>>({})
  return (
    <ToolApproval
      requestId={id}
      title="${locale === 'zh' ? '允许读取任务清单？' : 'Allow reading the task list?'}"
      description="tasks.csv"
      decision={decisions[id]}
      onDecide={(choice, requestId) => {
        set(old => ({ ...old, [requestId]: choice }))
      }}
    />
  )
}`
}
