import { useEffect, useState } from 'react'
import { Badge, CopyButton, F1Provider, IconButton, Panel, type Locale } from 'f1glass-ui'
import { Star } from 'f1glass-ui/icons'
import { palette, paletteKey } from './recipes'

export function QuickPalette({ locale }: { locale: Locale }) {
  const { colors, title, save, unsave, copy, count } = palette(locale)
  const [saved, setSaved] = useState<string[]>([])
  useEffect(() => {
    try {
      setSaved(localStorage.getItem(paletteKey)?.split(',').filter(Boolean) ?? [])
    } catch {
      // Storage is optional. The controls still work for this visit.
    }
  }, [])
  function toggle(hex: string) {
    const next = saved.includes(hex) ? saved.filter((c) => c !== hex) : [...saved, hex]
    setSaved(next)
    try {
      localStorage.setItem(paletteKey, next.join(','))
    } catch {
      // Keep the in-memory state in private or sandboxed contexts.
    }
  }
  return (
    <F1Provider locale={locale} theme="dark">
      <Panel
        code="F1GlassUI"
        title={title}
        className="quick-palette"
        action={<Badge aria-live="polite">{count(saved.length)}</Badge>}
      >
        {colors.map(([name, hex]) => {
          const active = saved.includes(hex)
          return (
            <div key={hex} className="swatch-row">
              <span className="swatch-color" style={{ backgroundColor: hex }} aria-hidden />
              <div className="swatch-label">
                <strong>{name}</strong>
                <code>{hex}</code>
              </div>
              <IconButton
                label={save + name}
                title={(active ? unsave : save) + name}
                size="sm"
                variant="ghost"
                aria-pressed={active}
                onClick={() => toggle(hex)}
              >
                <Star fill={active ? 'currentColor' : 'none'} />
              </IconButton>
              <CopyButton size="sm" variant="glass" label={copy + hex} text={hex} />
            </div>
          )
        })}
      </Panel>
    </F1Provider>
  )
}
