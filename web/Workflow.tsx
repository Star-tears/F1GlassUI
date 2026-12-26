import { useEffect, useState } from 'react'
import { Download, Reset } from 'f1glass-ui/icons'
import {
  AgentStatus,
  Artifact,
  Badge,
  Button,
  Message,
  Progress,
  ToolApproval,
  ToolCall,
  Table,
  type RunState,
} from 'f1glass-ui'
import { useText } from './i18n'

const tasks = [
  { project: 'Studio', done: 9, total: 12 },
  { project: 'Design', done: 4, total: 6 },
  { project: 'Docs', done: 5, total: 5 },
]
const raw = [
  'project,completed,total',
  ...tasks.map((x) => [x.project, x.done, x.total].join(',')),
].join('\n')

export function Workflow() {
  const t = useText()
  const [round, advance] = useState(1)
  const [phase, set] = useState<'waiting' | 'denied' | 'running' | 'stopped' | 'done'>('waiting')
  const requestId = 'read-tasks-' + round
  const state: RunState = phase === 'denied' ? 'stopped' : phase
  useEffect(() => {
    if (phase !== 'running') return
    const task = window.setTimeout(() => set('done'), 1600)
    return () => window.clearTimeout(task)
  }, [phase])
  return (
    <div className="workflow">
      <div className="workflow-head">
        <Badge tone="info">{t('本地演示', 'Local demo')}</Badge>
        <AgentStatus state={state} />
      </div>
      <Message from="user">
        {t('汇总三个项目的任务进度，生成 CSV。', 'Summarize all three projects in a CSV.')}
      </Message>
      {phase === 'waiting' ? (
        <ToolApproval
          title={t('允许读取示例任务清单？', 'Read the sample task list?')}
          description={t(
            '数据内置在页面中。本次授权仅用于生成预览。',
            'Sample data lives on this page. Your choice applies to this preview only.',
          )}
          requestId={requestId}
          onDecide={(answer, id) => {
            if (id === requestId) set(answer === 'allow' ? 'running' : 'denied')
          }}
        />
      ) : null}
      {phase === 'denied' && (
        <Message from="assistant">
          {t('请求已拒绝，未生成文件。', 'Request declined. No file was created.')}
        </Message>
      )}
      {(phase === 'running' || phase === 'stopped' || phase === 'done') && (
        <ToolCall
          name="summarize_tasks"
          state={state}
          input={'{"source":"sample","format":"csv"}'}
          output={phase === 'done' ? raw : undefined}
        />
      )}
      {phase === 'running' && (
        <>
          <Progress label={t('生成报表', 'Preparing report')} />
          <Button size="sm" variant="outline" onClick={() => set('stopped')}>
            {t('停止', 'Stop')}
          </Button>
        </>
      )}
      {phase === 'done' && (
        <Artifact title="tasks.csv" code={raw} language="csv">
          <Table
            label={t('项目进度', 'Project progress')}
            rows={tasks}
            rowKey={(r) => r.project}
            columns={[
              { key: 'project', header: t('项目', 'Project'), cell: (r) => r.project },
              {
                key: 'done',
                header: t('已完成', 'Completed'),
                cell: (r) => r.done + ' / ' + r.total,
                align: 'right',
              },
            ]}
          />
          <Button asChild size="sm">
            <a download="tasks.csv" href={'data:text/csv;charset=utf-8,' + encodeURIComponent(raw)}>
              <Download />
              {t('下载 CSV', 'Download CSV')}
            </a>
          </Button>
        </Artifact>
      )}
      {phase !== 'waiting' && phase !== 'running' && (
        <Button
          variant="glass"
          size="sm"
          onClick={() => {
            advance((r) => r + 1)
            set('waiting')
          }}
        >
          <Reset />
          {t('再试一次', 'Try again')}
        </Button>
      )}
    </div>
  )
}
