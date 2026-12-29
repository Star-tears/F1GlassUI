import pkg from '../package.json'

export const siteOrigin = new URL(pkg.homepage).origin
// Only these public labels may cross the browser/Worker boundary.
export const endpoint = '/api/site-events'
export const sources = [
  'github',
  'npm',
  'readme',
  'google',
  'bing',
  'baidu',
  'duckduckgo',
  'yahoo',
  'x',
  'reddit',
  'linkedin',
  'facebook',
  'youtube',
  'wechat',
  'weibo',
  'zhihu',
  'juejin',
  'xiaohongshu',
  'bilibili',
  'hackernews',
  'producthunt',
  'v2ex',
  'discord',
  'telegram',
  'chatgpt',
  'perplexity',
  'newsletter',
  'direct',
  'other',
] as const
export const media = [
  'referral',
  'organic',
  'social',
  'email',
  'cpc',
  'readme',
  'none',
  'other',
] as const
export const campaigns = [
  'homepage',
  'readme',
  'launch',
  'release',
  'tutorial',
  'showcase',
  'docs',
  'smoke',
  'none',
  'other',
] as const
export const events = [
  'entry',
  'page_view',
  'install_copy',
  'code_copy',
  'theme_copy',
  'icon_copy',
  'theme_download',
  'icon_download',
  'icons_download',
  'example_download',
  'package_download',
  'starter_download',
  'skills_download',
  'github_click',
  'registry_click',
] as const

export type Action = (typeof events)[number]
export type Channel = {
  source: (typeof sources)[number]
  medium: (typeof media)[number]
  campaign: (typeof campaigns)[number]
}
export type SiteEvent = Channel & { action: Action; page: string }
