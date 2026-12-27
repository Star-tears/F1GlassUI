'use client'
import { useLiquidGlass, useSlot, useLabels, useValue, type Selection } from '../runtime.js'
import { useState, useRef, type ReactNode, useId, type FormEvent } from 'react'
import { IconButton } from './icon-button.js'
import { ArrowUp, Stop, Paperclip } from '../icons.js'

export interface PromptInputProps extends Selection<string> {
  onSend: (text: string) => void | Promise<void>
  onStop?: () => void
  onAttach?: (files: File[]) => void
  onSendError?: (error: unknown) => void
  running?: boolean
  disabled?: boolean
  placeholder?: string
  label?: string
  maxLength?: number
  tools?: ReactNode
  children?: ReactNode
  className?: string
  accept?: string
}
export function PromptInput({
  value,
  defaultValue = '',
  onValueChange,
  onSend,
  onStop,
  onSendError,
  onAttach,
  accept,
  disabled,
  running = false,
  label,
  placeholder,
  maxLength,
  tools,
  children,
  className,
}: PromptInputProps) {
  const slot = useSlot()

  const [text, set] = useValue(value, defaultValue, onValueChange)
  const [pending, setPending] = useState(false),
    [failed, setFailed] = useState(false)
  const t = useLabels(),
    id = useId(),
    lock = useRef(false)
  const file = useRef<HTMLInputElement>(null),
    input = useRef<HTMLTextAreaElement>(null)
  const busy = pending || running
  async function submit(e: FormEvent) {
    e.preventDefault()
    const prompt = text.trim()
    if (!prompt || busy || disabled || lock.current) return
    lock.current = true
    setPending(true)
    setFailed(false)
    try {
      await onSend(prompt)
      set('')
    } catch (error) {
      setFailed(true)
      onSendError?.(error)
    } finally {
      lock.current = false
      setPending(false)
    }
  }
  return (
    <form
      ref={useLiquidGlass<HTMLFormElement>()}
      {...slot('prompt-input', 'f1-prompt f1-cut', className)}
      onSubmit={submit}
    >
      {children}
      <textarea
        {...slot('prompt-text', 'f1-prompt-text')}
        aria-label={label ?? t('消息', 'Message')}
        rows={2}
        ref={input}
        value={text}
        placeholder={placeholder ?? t('输入消息…', 'Write a message…')}
        disabled={disabled}
        readOnly={pending}
        maxLength={maxLength}
        aria-describedby={failed ? id : undefined}
        onChange={(e) => set(e.currentTarget.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
            e.preventDefault()
            e.currentTarget.form?.requestSubmit()
          }
        }}
      />
      {failed && (
        <div {...slot('hint', 'f1-hint')} id={id} role="alert">
          {t('发送失败，草稿已保留。', 'Send failed. Your draft is still here.')}
        </div>
      )}
      <div {...slot('prompt-tools', 'f1-prompt-tools')}>
        {onAttach && (
          <>
            <input
              type="file"
              accept={accept}
              hidden
              multiple
              ref={file}
              onChange={(e) => {
                const list = Array.from(e.currentTarget.files ?? [])
                if (list.length) onAttach(list)
                e.currentTarget.value = ''
              }}
            />
            <IconButton
              size="sm"
              label={t('添加附件', 'Attach files')}
              variant="ghost"
              disabled={disabled || busy}
              onClick={() => file.current?.click()}
            >
              <Paperclip />
            </IconButton>
          </>
        )}
        {tools}
        <span {...slot('prompt-spacer', 'f1-prompt-spacer')}>
          {maxLength && text.length + '/' + maxLength}
        </span>
        {busy && onStop ? (
          <IconButton
            shape="cut"
            label={t('停止生成', 'Stop generation')}
            variant="contrast"
            onClick={onStop}
          >
            <Stop fill="currentColor" />
          </IconButton>
        ) : (
          <IconButton
            shape="cut"
            type="submit"
            label={t('发送', 'Send')}
            variant="primary"
            disabled={disabled || busy || !text.trim()}
          >
            <ArrowUp />
          </IconButton>
        )}
      </div>
    </form>
  )
}
