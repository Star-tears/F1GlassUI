import type { Locale } from 'f1glass-ui'
import { agents, basics, catalog, guides, nav } from './catalog'
export function pageMeta(path: string, locale: Locale) {
  const zh = locale === 'zh'
  const item = catalog.find((i) => i.path === path)
  const guide = [...guides, ...nav].find(([route]) => route === path)
  const label = item ? (zh ? item.key + ' ' + item.name : item.key) : guide?.[zh ? 1 : 2]
  const title =
    path === '/' ? 'F1GlassUI · F1-inspired Liquid Glass Components' : (label ?? '404') + ' · F1GlassUI'
  const summary = zh
    ? '融入 F1 竞速美学的 Liquid Glass 组件库，包含 ' +
      basics.length +
      ' 个基础组件和 ' +
      agents.length +
      ' 个 Agent 组件，提供双语示例、主题编辑器和开发者 Skills。'
    : 'An F1-inspired Liquid Glass library with ' +
      basics.length +
      ' UI components, ' +
      agents.length +
      ' agent components, bilingual examples, a theme editor and coding assistant skills.'
  const description = item?.description[locale] ?? (label ? label + ' · ' : '') + summary
  return { title, description }
}
