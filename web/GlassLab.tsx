import { useState, type CSSProperties } from 'react'
import { F1Provider, useLiquidGlass, type GlassMode } from 'f1glass-ui'
import { ArrowLeft, ArrowRight } from 'f1glass-ui/icons'
import { MaterialPicker } from './MaterialPicker'
import { useText } from './i18n'

function Lens() {
  const t = useText()
  const [position, set] = useState(47)
  const label = t('透镜位置', 'Lens position')
  return (
    <div className="lens-stage" style={{ '--offset': position / 100 } as CSSProperties}>
      <div className="lens-sample" aria-hidden>
        F1GlassUI
      </div>
      <div className="lens-body f1-glass" ref={useLiquidGlass()} aria-hidden>
        <div className="lens-handle">
          <ArrowLeft size={14} />
          <ArrowRight size={14} />
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={position}
        aria-label={label}
        aria-valuetext={position + '%'}
        onChange={(event) => set(event.currentTarget.valueAsNumber)}
      />
    </div>
  )
}

export function GlassLab() {
  const t = useText()
  const [material, set] = useState<GlassMode>('liquid')
  return (
    <div className="glass-lab">
      <F1Provider
        theme="dark"
        glass={material}
        tokens={{ '--f1-blur': material === 'liquid' ? '1.2px' : '14px' }}
      >
        <Lens />
      </F1Provider>
      <div className="lens-settings">
        <MaterialPicker label={t('材质对照', 'Material comparison')} value={material} onChange={set} />
        <span>{t('拖动透镜或使用左右方向键', 'Drag the lens or use the arrow keys')}</span>
      </div>
    </div>
  )
}
