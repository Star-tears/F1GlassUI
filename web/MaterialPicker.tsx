import { SegmentedControl, type GlassMode } from 'f1glass-ui'
import { useText } from './i18n'

export function useMaterials() {
  const t = useText()
  return { liquid: t('液态', 'Liquid'), frosted: t('磨砂', 'Frosted'), solid: t('实色', 'Solid') }
}
export function MaterialPicker({
  value,
  onChange,
  label,
}: {
  value: GlassMode
  onChange: (value: GlassMode) => void
  label: string
}) {
  const names = useMaterials()
  return (
    <SegmentedControl
      shape="rect"
      label={label}
      size="sm"
      value={value}
      options={Object.entries(names).map(([value, label]) => ({ value, label }))}
      onValueChange={(next) => onChange(next as GlassMode)}
    />
  )
}
