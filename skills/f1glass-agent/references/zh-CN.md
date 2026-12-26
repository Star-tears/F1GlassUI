# 接入智能体界面

[English](../SKILL.md) · **简体中文**

组件库渲染文本增量和交互状态。服务端负责鉴权、模型调用、工具执行和持久化。优先复用应用现有的请求协议。

从 0.3.0 起，`AgentChat` 可组合 `AgentChatMessages`、`AgentChatStatus` 和 `AgentChatPrompt`。在子组件里用 `useAgentChatContext` 共享会话。如需完全自定义界面，可从 `f1glass-ui/headless` 导入 `useAgentChat`。

```tsx
import { F1Provider } from 'f1glass-ui'
import { AgentChat, type AgentTransport } from 'f1glass-ui/agent'
import 'f1glass-ui/styles.css'

const transport: AgentTransport = async function* (prompt, { signal }) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
    signal,
  })
  if (!response.ok || !response.body) throw new Error('服务不可用')
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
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
    <F1Provider locale="zh">
      <AgentChat transport={transport} />
    </F1Provider>
  )
}
```

示例接收 UTF-8 纯文本流。SSE、逐行 JSON 和 SDK 事件应先按协议解析，再返回新增的可见文本。当前问题与 `history` 分开传入，并把 `signal` 转发到请求。

- 用 `useAgentChat(transport)` 获取消息、发送、停止、重试、运行状态和错误。自定义界面可以组合 `Conversation`、`Message`、`PromptInput`。长流使用 `onSend={text => { void send(text) }}`，分别传入 `running` 和 `onStop`。
- 用 `RunTrace` 或 `TaskList` 显示用户可见的进度，用 `ToolCall` 呈现已脱敏的参数与结果。
- 每个 `ToolApproval` 或 `PlanReview` 使用不可复用的 `requestId`。`onDecide(decision, requestId)` 接收 `allow` 或 `deny`。宿主在执行前核对身份、请求、范围与处理状态，拒绝过期决定，并在服务确认后显示成功。
- `CodeBlock` 和 `Terminal` 只展示字符串。`Artifact` 的预览只接收可信的 React 元素。不要把密钥、隐私数据和原始工具载荷传给预览。

测试流中断、停止后再次发送、重复授权、拒绝、卸载、键盘与输入法行为。具体接口以 `dist/agent-*.d.ts` 为准。
