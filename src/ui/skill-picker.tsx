'use client'
import { useState } from 'react'
import { useSlot, useLabels, type Selection } from '../runtime.js'
import { SearchInput } from './search-input.js'
import { Listbox } from './listbox.js'
import { BookOpen } from '../icons.js'

export interface SkillOption {
  id: string
  name: string
  description?: string
  disabled?: boolean
}
export interface SkillPickerProps extends Selection<string> {
  skills: readonly SkillOption[]
  label?: string
  disabled?: boolean
  className?: string
}
export function SkillPicker({ skills, label, className, disabled, ...props }: SkillPickerProps) {
  const slot = useSlot()

  const [query, set] = useState(''),
    t = useLabels()
  const title = label ?? t('选择技能', 'Choose a skill')
  const results = skills.filter((s) =>
    [s.name, s.id, s.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <div {...slot('skill-picker', 'f1-skills', className)}>
      <SearchInput
        disabled={disabled}
        aria-label={t('查找技能', 'Find a skill')}
        placeholder={t('查找技能…', 'Find a skill…')}
        value={query}
        onValueChange={set}
      />
      <Listbox
        {...props}
        disabled={disabled}
        label={title}
        options={results.map((s) => ({
          value: s.id,
          label: s.name,
          description: s.description,
          disabled: s.disabled,
          icon: <BookOpen aria-hidden />,
        }))}
      />
      {!results.length && (
        <span role="status" {...slot('hint', 'f1-hint')}>
          {t('没有匹配的技能', 'No matching skills')}
        </span>
      )}
    </div>
  )
}
