'use client'
import { forwardRef, useState, useRef, type ReactNode, type FormHTMLAttributes } from 'react'
import { useSlot, useLabels } from '../runtime.js'

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {
  onValues?: (values: FormData) => void | Promise<void>
  onSubmitError?: (error: unknown) => void
  errorMessage?: ReactNode
  disabled?: boolean
}
/** Native validation runs before onValues. Include a named submitter in the snapshot. */
export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { children, className, onValues, onSubmit, onSubmitError, errorMessage, disabled, ...props },
  ref,
) {
  const slot = useSlot()

  const inFlight = useRef(false)
  const [pending, setPending] = useState(false),
    [failed, setFailed] = useState(false)
  const t = useLabels()
  return (
    <form
      ref={ref}
      {...props}
      {...slot('form', 'f1-form', className)}
      aria-busy={pending || undefined}
      onSubmit={async (e) => {
        if (inFlight.current || disabled) {
          e.preventDefault()
          return
        }
        onSubmit?.(e)
        if (e.defaultPrevented || !onValues) return
        e.preventDefault()
        const data = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter ?? undefined)
        inFlight.current = true
        setPending(true)
        setFailed(false)
        try {
          await onValues(data)
        } catch (error) {
          setFailed(true)
          onSubmitError?.(error)
        } finally {
          inFlight.current = false
          setPending(false)
        }
      }}
    >
      <fieldset {...slot('form-content', 'f1-form-content')} disabled={disabled || pending}>
        {children}
      </fieldset>
      {failed && (
        <div {...slot('form-error', 'f1-form-error')} role="alert">
          {errorMessage ?? t('提交失败，请重试。', 'Submission failed. Please try again.')}
        </div>
      )}
    </form>
  )
})
