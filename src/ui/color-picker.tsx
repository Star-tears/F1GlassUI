'use client'
import { forwardRef } from 'react'
import { type InputProps, Input } from './input.js'

export const ColorPicker = forwardRef<HTMLInputElement, InputProps>(function ColorPicker(props, ref) {
  return <Input data-slot="color-picker" {...props} ref={ref} type="color" />
})
