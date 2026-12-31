import type { ButtonProps, GlassMode, Locale, Theme } from 'f1glass-ui'
import type { ComponentName } from './catalog'
import type { ExampleRecord } from './registry'

export const materialPreviews = new Set<ComponentName>([
  'Button',
  'IconButton',
  'ButtonGroup',
  'Toggle',
  'Form',
  'Input',
  'SearchInput',
  'PasswordInput',
  'NumberInput',
  'DatePicker',
  'TimePicker',
  'DateRangePicker',
  'ColorPicker',
  'Switch',
  'Slider',
  'Select',
  'Combobox',
  'MultiSelect',
  'SegmentedControl',
  'Card',
  'Panel',
  'Preference',
  'Navbar',
  'SceneIndex',
  'Dialog',
  'Drawer',
  'Popover',
  'DropdownMenu',
  'CommandPalette',
  'AgentChat',
  'PromptInput',
  'ModelPicker',
  'SkillPicker',
  'AgentCard',
])

export function supportsCut(
  key: ComponentName,
): key is 'Button' | 'IconButton' | 'CopyButton' | 'Toggle' {
  return key === 'Button' || key === 'IconButton' || key === 'CopyButton' || key === 'Toggle'
}

// The source remains a standalone TSX module when copying a non-default preview.
// The image behind the example belongs to the documentation, not the consumer.
export function previewSource(
  entry: ExampleRecord,
  locale: Locale,
  glass: GlassMode,
  theme?: Theme,
  animated = true,
  shape: ButtonProps['shape'] = 'rect',
) {
  let code = entry.code[locale]
  if (!animated) code = code.replace('animated={true}', 'animated={false}')
  if (shape !== 'rect') code = code.replaceAll('shape="rect"', `shape="${shape}"`)
  if (glass === 'liquid' && !theme) return code
  const name = entry.key + 'Example'
  const header = "import { F1Provider } from 'f1glass-ui'"
  const app = code
    .replace("'use client'", "'use client'\n" + header)
    .replace('export default function ' + name, 'function ' + name)
  const props = ['glass="' + glass + '"', 'locale="' + locale + '"']
  if (theme) props.push('theme="' + theme + '"')
  return (
    app.trimEnd() +
    '\n\nexport default function Preview() {\n  return (\n    <F1Provider ' +
    props.join(' ') +
    '>\n      <' +
    name +
    ' />\n    </F1Provider>\n  )\n}\n'
  )
}
