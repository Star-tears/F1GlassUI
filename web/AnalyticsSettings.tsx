import { useState } from 'react'
import { Dialog, Switch } from 'f1glass-ui'
import { analyticsEnabled, privacySignal, setAnalyticsEnabled, trackPage } from './analytics'
import { useText } from './i18n'
import { useLocation } from './shell'

export function AnalyticsSettings() {
  const t = useText()
  const { locale, path } = useLocation()
  const [signal, setSignal] = useState(false)
  const [checked, setChecked] = useState(false)
  return (
    <Dialog
      trigger={
        <button type="button" className="analytics-settings">
          {t('统计设置', 'Analytics settings')}
        </button>
      }
      onOpenChange={(open) => {
        if (open) {
          setSignal(privacySignal())
          setChecked(analyticsEnabled())
        }
      }}
      title={t('官网使用统计', 'Site usage analytics')}
      description={t(
        '我们统计访问渠道、国家或地区、浏览页面、复制操作和下载等点击。统计中不保存 IP 地址、用户标识、搜索词或剪贴板内容。数据在 Cloudflare Analytics Engine 保留三个月。',
        'We count visits by channel, country or region, page views, copies and clicks such as downloads. These events contain no IP addresses, visitor IDs, search text or clipboard contents. Cloudflare Analytics Engine keeps them for three months.',
      )}
    >
      <Switch
        label={t('允许官网使用统计', 'Allow site usage analytics')}
        checked={checked}
        disabled={signal}
        onCheckedChange={(enabled) => {
          setAnalyticsEnabled(enabled)
          setChecked(enabled)
          if (enabled) trackPage(path, locale)
        }}
      />
      <p className="analytics-note">
        {signal
          ? t(
              '浏览器已发出隐私信号，使用统计已关闭。',
              'Your browser privacy signal has disabled usage analytics.',
            )
          : t(
              '此设置只影响当前浏览器中的官网使用统计。',
              'This preference applies to usage analytics in this browser.',
            )}{' '}
        {t(
          'Cloudflare 的基础流量和性能统计独立运行。',
          'Cloudflare traffic and performance metrics run separately.',
        )}
      </p>
    </Dialog>
  )
}
