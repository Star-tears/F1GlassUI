import { createElement, useState, type ElementType, type ReactElement } from 'react'
import { Reset, Volume } from 'f1glass-ui/icons'
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  CircularProgress,
  IconButton,
  Input,
  Progress,
  Select,
  Slider,
  Switch,
  Toggle,
} from 'f1glass-ui'
import { AgentStatus, StreamingText, ToolCall } from 'f1glass-ui/agent'
import type { ComponentName } from './catalog'
import { useText } from './i18n'
import { Code, Heading } from './docs-ui'

type Value = number | boolean | string
type Option = readonly string[] | boolean | { start: number; min: number; max: number }
type Definition = {
  component: ElementType
  fields: Record<string, Option>
  props?: Record<string, Value>
  children?: string | { preview: ReactElement; code: string }
}
const size = ['md', 'sm', 'lg']
const shape = ['rect', 'skew']
const tone = ['neutral', 'positive', 'info', 'warning', 'negative', 'accent']
const state = ['running', 'waiting', 'done', 'idle', 'stopped', 'error']
const progress = {
  value: { start: 64, min: 0, max: 100 },
  showValue: true,
  tone: ['accent', ...tone.slice(0, -1)],
}
function definitions(t: ReturnType<typeof useText>): Partial<Record<ComponentName, Definition>> {
  return {
    Button: {
      component: Button,
      fields: {
        variant: ['primary', 'glass', 'outline', 'ghost', 'contrast'],
        shape: ['rect', 'skew', 'cut'],
        size,
        loading: false,
        disabled: false,
        block: false,
      },
      children: t('保存更改', 'Save changes'),
    },
    IconButton: {
      component: IconButton,
      fields: {
        variant: ['glass', 'primary', 'outline', 'ghost', 'contrast'],
        shape: ['rect', 'cut', 'skew'],
        size,
        loading: false,
        disabled: false,
      },
      props: { label: t('提示音', 'Sound alerts') },
      children: { preview: <Volume />, code: '<Volume />' },
    },
    Toggle: {
      component: Toggle,
      fields: { size, shape, disabled: false, defaultPressed: true },
      children: t('显示网格', 'Show grid'),
    },
    Input: {
      component: Input,
      fields: { size, shape, required: false, disabled: false, readOnly: false },
      props: { label: t('项目名称', 'Project name'), defaultValue: 'Studio' },
    },
    Switch: {
      component: Switch,
      fields: { size, labelSide: ['right', 'left'], defaultChecked: true, disabled: false },
      props: { label: t('自动保存', 'Autosave') },
    },
    Checkbox: {
      component: Checkbox,
      fields: { size, defaultChecked: true, indeterminate: false, disabled: false },
      props: { label: t('记住选择', 'Remember selection') },
    },
    Avatar: { component: Avatar, fields: { size }, props: { name: 'Ari Chen' } },
    Badge: {
      component: Badge,
      fields: { tone, shape, solid: false, dot: true },
      children: t('预览', 'Preview'),
    },
    Chip: { component: Chip, fields: { tone, shape }, props: { label: 'TypeScript' } },
    Progress: { component: Progress, fields: progress, props: { label: t('进度', 'Progress') } },
    CircularProgress: {
      component: CircularProgress,
      fields: {
        ...progress,
        diameter: { start: 60, min: 42, max: 122 },
        thickness: { start: 6, min: 2, max: 16 },
      },
      props: { label: t('进度', 'Progress') },
    },
    Card: {
      component: Card,
      fields: { material: ['glass', 'solid', 'outline'], cut: true },
      children: t('工作区设置', 'Workspace settings'),
    },
    Alert: {
      component: Alert,
      fields: { tone: ['info', 'positive', 'warning', 'negative', 'neutral'] },
      props: { title: t('通知', 'Notice') },
      children: t('有一条新的项目更新。', 'A project update is available.'),
    },
    AgentStatus: { component: AgentStatus, fields: { state } },
    ToolCall: {
      component: ToolCall,
      fields: { state, defaultOpen: true },
      props: { name: 'list_projects', input: '{}' },
    },
    StreamingText: {
      component: StreamingText,
      fields: { streaming: true },
      children: t('正在读取项目列表', 'Reading the project list'),
    },
  }
}
export function useConfiguration(name: ComponentName) {
  const t = useText()
  return definitions(t)[name]
}
export function Configure({ name, model }: { name: string; model: Definition }) {
  const t = useText()
  const [changes, update] = useState<Record<string, Value>>({})
  const [resetKey, reset] = useState(0)
  const fields = Object.entries(model.fields)
  const values = Object.fromEntries<Value>(
    fields.map(([k, v]) => [
      k,
      changes[k] ?? (typeof v === 'boolean' ? v : 'start' in v ? v.start : v[0]),
    ]),
  )
  function set(key: string, value: Value) {
    update((prev) => ({ ...prev, [key]: value }))
  }
  const props = { ...model.props, ...values }
  const args = Object.entries(props)
    .map(([key, v]) => {
      const val = typeof v === 'string' ? JSON.stringify(v) : '{' + String(v) + '}'
      return '  ' + key + '=' + val
    })
    .join('\n')
  const child =
    typeof model.children === 'string'
      ? { preview: model.children, code: model.children }
      : model.children
  const code = '<' + name + '\n' + args + (child ? '\n>\n  ' + child.code + '\n</' + name + '>' : '\n/>')
  return (
    <section className="config-editor">
      <Heading id="variants">{t('调整属性', 'Configure props')}</Heading>
      <div className="config-shell">
        <div className="config-head">
          <span>{t('实时预览', 'Live preview')}</span>
          <IconButton
            size="sm"
            variant="ghost"
            label={t('恢复默认属性', 'Reset props')}
            onClick={() => {
              update({})
              reset((x) => x + 1)
            }}
          >
            <Reset />
          </IconButton>
        </div>
        <div className="config-result" data-surface={name === 'Card' || undefined}>
          {createElement(
            model.component,
            { key: resetKey + '-' + JSON.stringify(values), ...props },
            child?.preview,
          )}
        </div>
        <div className="config-fields">
          {fields.map(([key, setting]) => {
            if (typeof setting === 'boolean')
              return (
                <Switch
                  key={key}
                  label={key}
                  checked={Boolean(values[key])}
                  onCheckedChange={(v) => set(key, v)}
                />
              )
            if ('start' in setting)
              return (
                <Slider
                  key={key}
                  label={key}
                  min={setting.min}
                  max={setting.max}
                  value={Number(values[key])}
                  onValueChange={(v) => set(key, v)}
                />
              )
            return (
              <Select
                key={key}
                label={key}
                options={setting.map((value) => ({ value, label: value }))}
                value={String(values[key])}
                onValueChange={(v) => set(key, v)}
              />
            )
          })}
        </div>
      </div>
      <Code>{code}</Code>
    </section>
  )
}
