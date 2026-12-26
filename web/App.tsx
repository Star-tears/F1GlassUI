import { Fragment } from 'react'
import { Button, type Locale } from 'f1glass-ui'
import { Shell } from './shell'
import { guides, href } from './catalog'
import type { ExampleRecord } from './registry'

export type AppProps = { locale: Locale; path: string; example?: ExampleRecord }
export async function createApp({ locale, path, example }: AppProps) {
  const guide = guides.some(([route]) => route === path)
  let page
  if (path === '/') {
    const { Home } = await import('./Home')
    page = <Home />
  } else if (path === '/icons/') {
    const { IconLibrary } = await import('./IconLibrary')
    page = <IconLibrary />
  } else if (path === '/components/' || path === '/agents/') {
    const { Library } = await import('./library')
    page = <Library agent={path === '/agents/'} />
  } else if (example) {
    const { Detail } = await import('./detail')
    page = <Detail entry={example} />
  } else if (guide) {
    const { Guide } = await import('./guides')
    page = <Guide />
  } else {
    page = (
      <main id="main" className="wrap missing">
        <h1>404</h1>
        <Button asChild>
          <a href={href('/', locale)}>{locale === 'zh' ? '回到首页' : 'Back home'}</a>
        </Button>
      </main>
    )
  }
  let content = <Fragment key={path}>{page}</Fragment>
  if (example || guide) {
    const { DocsLayout } = await import('./docs-ui')
    content = <DocsLayout>{content}</DocsLayout>
  }
  return (
    <Shell locale={locale} path={path}>
      {content}
    </Shell>
  )
}
