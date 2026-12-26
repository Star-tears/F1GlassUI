'use client'
import { forwardRef } from 'react'
import { type InputProps, Input } from './input.js'

export const TimePicker = forwardRef<HTMLInputElement, InputProps>(function TimePicker(props, ref) {
  return <Input data-slot="time-picker" {...props} ref={ref} type="time" />
})
