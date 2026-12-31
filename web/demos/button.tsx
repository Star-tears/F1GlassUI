import { useState } from 'react'
import { Star, Check, Save } from 'f1glass-ui/icons'
import { Button } from 'f1glass-ui'
import { useText } from '../i18n'
import type { ButtonDemoProps } from './index'

export function ButtonDemo({ shape }: ButtonDemoProps = {}) {
  const t = useText()
  const [ready, set] = useState(false)
  const [starred, setStarred] = useState(false)
  return (
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
      <Button
        shape={shape}
        size="lg"
        style={{ minWidth: t('9em', '11.75em') }}
        onClick={() => set(!ready)}
      >
        {ready ? <Check /> : <Save />}
        {ready ? t('已保存', 'Saved') : t('保存更改', 'Save changes')}
      </Button>
      <Button
        shape={shape}
        size="lg"
        variant="glass"
        aria-pressed={starred}
        title={starred ? t('取消收藏', 'Remove from favorites') : t('添加收藏', 'Add to favorites')}
        onClick={() => setStarred((active) => !active)}
      >
        <Star fill={starred ? 'currentColor' : 'none'} />
        {t('收藏', 'Favorite')}
      </Button>
    </div>
  )
}
