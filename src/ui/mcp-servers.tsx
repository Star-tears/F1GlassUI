'use client'
import { useSlot, useLabels } from '../runtime.js'
import { Switch } from './switch.js'
import { Server } from '../icons.js'

export interface McpServer {
  id: string
  name: string
  enabled: boolean
  tools: number
  state?: 'online' | 'offline' | 'connecting'
  disabled?: boolean
}
export interface McpServersProps {
  servers: readonly McpServer[]
  onToggle?: (id: string, enabled: boolean) => void
  className?: string
}
export function McpServers({ servers, onToggle, className }: McpServersProps) {
  const slot = useSlot()

  const t = useLabels()
  const labels = {
    online: t('在线', 'Online'),
    offline: t('离线', 'Offline'),
    connecting: t('连接中', 'Connecting'),
  }
  return (
    <ul {...slot('mcp-servers', 'f1-server-list', className)}>
      {servers.map((s) => (
        <li key={s.id}>
          <Server aria-hidden />
          <div>
            <strong>{s.name}</strong>
            <small>
              {s.state && labels[s.state] + ' · '}
              {s.tools + t(' 个工具', s.tools === 1 ? ' tool' : ' tools')}
            </small>
          </div>
          <Switch
            disabled={s.disabled || !onToggle}
            aria-label={s.name}
            size="sm"
            checked={s.enabled}
            onCheckedChange={(enabled) => onToggle?.(s.id, enabled)}
          />
        </li>
      ))}
    </ul>
  )
}
