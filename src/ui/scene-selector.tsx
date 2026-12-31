'use client'
import { Check } from '../icons.js'
import { useSlot, useF1, type Choice, type ControlShape, moveRadio } from '../runtime.js'
import { type CSSProperties } from 'react'
import { type RadioOptionsProps } from './radio-group.js'
import { RadioGroupPrimitive as Radio } from '../headless.js'

export interface SceneSelectorProps extends Omit<RadioOptionsProps, 'options' | 'orientation'> {
  shape?: ControlShape
  options: readonly (Choice & { image: string })[]
}
export function SceneSelector({
  options,
  label,
  className,
  shape,
  defaultValue,
  ...props
}: SceneSelectorProps) {
  const slot = useSlot()
  const { unstyled } = useF1()

  return (
    <Radio.Root
      onKeyDownCapture={moveRadio}
      aria-label={label}
      {...slot('scene-selector', 'f1-scenes', className)}
      data-shape={shape}
      orientation="horizontal"
      defaultValue={defaultValue ?? options.find((o) => !o.disabled)?.value}
      {...props}
    >
      {options.map((o, i) => (
        <Radio.Item
          key={o.value}
          value={o.value}
          disabled={o.disabled}
          {...slot('scene', 'f1-plain f1-scene')}
          style={unstyled ? undefined : ({ '--order': i } as CSSProperties)}
        >
          <img loading="lazy" alt="" src={o.image} />
          <span {...slot('scene-choice', 'f1-scene-choice')}>
            {o.icon}
            {o.label}
          </span>
          <span {...slot('scene-check', 'f1-scene-check')}>
            <Check aria-hidden />
          </span>
        </Radio.Item>
      ))}
    </Radio.Root>
  )
}
