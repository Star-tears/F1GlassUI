import { archive, github, routes } from './catalog'
import {
  campaigns,
  endpoint,
  media,
  siteOrigin,
  sources,
  type Action,
  type Channel,
  type SiteEvent,
} from './metrics'

const domains: Record<string, Channel['source']> = {
  'github.com': 'github',
  'npmjs.com': 'npm',
  'npmjs.org': 'npm',
  'google.com': 'google',
  'google.co.jp': 'google',
  'google.co.uk': 'google',
  'bing.com': 'bing',
  'baidu.com': 'baidu',
  'duckduckgo.com': 'duckduckgo',
  'yahoo.com': 'yahoo',
  'twitter.com': 'x',
  'x.com': 'x',
  't.co': 'x',
  'reddit.com': 'reddit',
  'linkedin.com': 'linkedin',
  'facebook.com': 'facebook',
  'youtube.com': 'youtube',
  'weixin.qq.com': 'wechat',
  'weibo.com': 'weibo',
  'zhihu.com': 'zhihu',
  'juejin.cn': 'juejin',
  'xiaohongshu.com': 'xiaohongshu',
  'bilibili.com': 'bilibili',
  'news.ycombinator.com': 'hackernews',
  'producthunt.com': 'producthunt',
  'v2ex.com': 'v2ex',
  'discord.com': 'discord',
  't.me': 'telegram',
  'chatgpt.com': 'chatgpt',
  'perplexity.ai': 'perplexity',
}

function referral(referrer: string): Channel['source'] {
  if (!referrer) return 'direct'
  try {
    const url = new URL(referrer)
    if (url.origin === siteOrigin) return 'direct'
    for (const [domain, source] of Object.entries(domains)) {
      if (url.hostname === domain || url.hostname.endsWith('.' + domain)) return source
    }
  } catch {
    /* Non-URL referrers have no usable domain. */
  }
  return 'other'
}

function label<T extends string>(raw: string | null, values: readonly T[], fallback: T): T | 'other' {
  const value = raw?.trim().toLowerCase()
  if (!value) return fallback
  return values.find((item) => item === value) ?? 'other'
}

export function channelFor(url: URL, referrer: string): Channel {
  const params = url.searchParams
  const from = referral(referrer)
  const tag = label(params.get('utm_source'), sources, from)
  // GitHub and npm render the same README. Prefer its actual host when known.
  const source = tag === 'readme' && (from === 'github' || from === 'npm') ? from : tag
  const organic = ['google', 'bing', 'baidu', 'duckduckgo', 'yahoo'].includes(source)
  const medium = source === 'direct' ? 'none' : organic ? 'organic' : 'referral'
  return {
    source,
    medium: label(params.get('utm_medium'), media, medium),
    campaign: label(params.get('utm_campaign'), campaigns, 'none'),
  }
}

const preference = 'f1glass-analytics-disabled'
let disabled = false
let channel: Channel | undefined
let page = ''

export function privacySignal() {
  return (
    navigator.doNotTrack === '1' ||
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  )
}

export function analyticsEnabled() {
  if (disabled || privacySignal()) return false
  try {
    return localStorage.getItem(preference) !== '1'
  } catch {
    return true
  }
}

export function setAnalyticsEnabled(enabled: boolean) {
  disabled = !enabled
  if (disabled) {
    channel = undefined
    page = ''
  }
  try {
    if (enabled) localStorage.removeItem(preference)
    else localStorage.setItem(preference, '1')
  } catch {
    /* Keep the preference in memory if storage is blocked. */
  }
}

function send(action: Action, target: string) {
  if (!channel || !target || !analyticsEnabled()) return
  const event: SiteEvent = { ...channel, action, page: target }
  // No cookies, URL query, fragment, clipboard contents or full referrer.
  try {
    void fetch(endpoint, {
      method: 'POST',
      keepalive: true,
      credentials: 'omit',
      referrerPolicy: 'origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    }).catch(() => {})
  } catch {
    /* Analytics must never interrupt an interaction. */
  }
}

export function trackPage(path: string, locale: 'zh' | 'en') {
  if (location.origin !== siteOrigin) return
  const next = routes.includes(path) ? (locale === 'zh' ? '/zh' : '') + path : ''
  if (next === page && channel) return
  page = next
  if (!page || !analyticsEnabled()) return
  // One landing per document. SPA transitions retain the original channel,
  // including language changes and history navigation, without a visitor ID.
  if (!channel) {
    const initial = channelFor(new URL(location.href), document.referrer)
    if (navigator.webdriver && initial.campaign !== 'smoke') return
    channel = initial
    send('entry', page)
  } else {
    send('page_view', page)
  }
}

export type CopyAction = Extract<Action, `${string}_copy`>
export function onCopied(action: CopyAction) {
  return (ok: boolean) => {
    if (ok) send(action, page)
  }
}

const downloads = new Map<string, Action>([
  [archive, 'package_download'],
  ['f1glass-theme.css', 'theme_download'],
  ['f1glass-starter-en.zip', 'starter_download'],
  ['f1glass-starter-zh.zip', 'starter_download'],
  ['f1glass-icons.zip', 'icons_download'],
  ['skills.zip', 'skills_download'],
  ['f1glass-ui-skill.zip', 'skills_download'],
  ['f1glass-agent-skill.zip', 'skills_download'],
])

export function trackLink(event: MouseEvent) {
  if (!channel || event.defaultPrevented || !(event.target instanceof Element)) return
  const link = event.target.closest('a')
  if (!(link instanceof HTMLAnchorElement)) return
  if (link.hasAttribute('download')) {
    const name = link.download || link.pathname.split('/').pop() || ''
    const action = name.endsWith('Example.tsx')
      ? 'example_download'
      : name.endsWith('.svg')
        ? 'icon_download'
        : downloads.get(name)
    if (action) send(action, page)
  } else if (link.href === github) send('github_click', page)
  else if (link.origin === siteOrigin && link.pathname.startsWith('/r/')) send('registry_click', page)
}
