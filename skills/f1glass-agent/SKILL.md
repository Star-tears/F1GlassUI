---
name: f1glass-agent
description: Add streaming chat, an agent activity display, tool approvals, plan review or artifact previews to a React app using F1GlassUI. Use for f1glass-ui/agent, Agent UI, 智能体对话 or 工具审批 with this library.
---

# Connect an agent interface

**English** · [简体中文](references/zh-CN.md)

Import the stylesheet once and use the existing host transport. The library renders text deltas and interactions. Authentication, model calls, tools and durable execution state belong to the host. Keep service credentials server-side.

In 0.3.0 and later, compose `AgentChat` using `AgentChatMessages`, `AgentChatStatus` and `AgentChatPrompt`. Use `useAgentChatContext` inside custom children. For a fully custom interface, import `useAgentChat` from `f1glass-ui/headless`.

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
  if (!response.ok || !response.body) throw new Error('Chat unavailable')
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read()
      if (done) break
      yield value
    }
  } finally {
    reader.releaseLock()
  }
}

export default function Chat() {
  return (
    <F1Provider locale="en">
      <AgentChat transport={transport} />
    </F1Provider>
  )
}
```

This example expects plain UTF-8 text deltas from a host-provided endpoint. For SSE, JSON lines, or an SDK stream, adapt the actual event framing and yield only new visible text. A transport receives the current prompt separately from prior `history`. Forward its abort signal and stop any pending work on cancellation.

## Compose custom runs

- `useAgentChat(transport)` exposes messages, send, stop, retry, running, state and error. Pair `Conversation`, `Message` and `PromptInput` for custom layout. With a long stream, start it using `onSend={text => { void send(text) }}` and bind `running` and `onStop` separately.
- Render concise user-visible milestones in `RunTrace` or `TaskList`. Use `ToolCall` for redacted inputs and results. Handle idle, running, waiting, done, stopped and error states explicitly.
- Pass a unique immutable `requestId` to `ToolApproval` or `PlanReview`. Show the action and target. `onDecide(decision, requestId)` receives `allow` or `deny`. The host must verify authorization, current request, scope and single-use execution before acting. Reject stale responses. Only report success after host confirmation.
- `CodeBlock` and `Terminal` display strings. `Artifact` accepts a trusted React preview as children. Treat external markup as data. Keep full tool payloads, secrets and private reasoning out of previews.

Test a split response, stop followed immediately by resend, rejected and duplicate approvals, unmount, keyboard submission, IME input and an unavailable transport. See the installed `dist/agent-*.d.ts` files for the exact interfaces.
