'use client'
import { forwardRef, useState } from 'react'
import { useLabels } from '../runtime.js'
import { IconButton } from './icon-button.js'
import { Eye, EyeOff } from '../icons.js'
import { type InputProps, Input } from './input.js'

export const PasswordInput = forwardRef<HTMLInputElement, InputProps>(
  function PasswordInput(props, ref) {
    const [shown, set] = useState(false),
      t = useLabels()
    return (
      <Input
        data-slot="password-input"
        {...props}
        ref={ref}
        type={shown ? 'text' : 'password'}
        suffix={
          <IconButton
            label={shown ? t('隐藏密码', 'Hide password') : t('显示密码', 'Show password')}
            aria-pressed={shown}
            disabled={props.disabled}
            size="sm"
            variant="ghost"
            type="button"
            onClick={() => set(!shown)}
          >
            {shown ? <EyeOff /> : <Eye />}
          </IconButton>
        }
      />
    )
  },
)
