'use client'
import { forwardRef } from 'react'
import { useToggle, type ToggleState } from '../headless.js'
import { type ButtonProps, Button } from './button.js'

export interface ToggleProps extends ButtonProps, ToggleState {}
export const Toggle = forwardRef<HTMLButtonElement, ToggleProps>(function Toggle(
  { pressed, defaultPressed, onPressedChange, onClick, ...props },
  ref,
) {
  const toggle = useToggle({ pressed, defaultPressed, onPressedChange, onClick })
  return <Button data-slot="toggle" ref={ref} variant="glass" {...props} {...toggle} />
})
