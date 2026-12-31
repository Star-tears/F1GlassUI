'use client'
import { useLabels, type Selection, type Choice, type ControlShape } from '../runtime.js'
import { Select } from './select.js'

export function ModelPicker({
  models,
  label,
  ...props
}: Selection<string> & {
  models: readonly Choice[]
  shape?: ControlShape
  label?: string
  animated?: boolean
  disabled?: boolean
  className?: string
}) {
  const t = useLabels()
  return <Select label={label ?? t('模型', 'Model')} options={models} {...props} />
}
