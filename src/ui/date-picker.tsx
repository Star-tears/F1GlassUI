'use client'
import { forwardRef } from 'react'
import { type InputProps, Input } from './input.js'

export const DatePicker = forwardRef<HTMLInputElement, InputProps>(function DatePicker(props, ref) {
  return <Input data-slot="date-picker" {...props} ref={ref} type="date" />
})
