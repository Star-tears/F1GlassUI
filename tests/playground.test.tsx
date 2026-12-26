import { afterEach, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { byKey } from '../web/catalog'
import { Shell } from '../web/shell'
import { Detail } from '../web/detail'
import type { ExampleRecord } from '../web/registry'

const code =
  "'use client'\nimport { Button } from 'f1glass-ui'\nexport default function ButtonExample(){ return <Button>Save</Button> }"
const entry: ExampleRecord = {
  ...byKey.Button,
  module: 'f1glass-ui',
  assets: [],
  definitions: {},
  props: [],
  code: { zh: code, en: code },
}
function mount(search = '', example = entry) {
  history.replaceState(null, '', '/en' + example.path + search)
  return render(
    <Shell path={example.path} locale="en">
      <Detail entry={example} />
    </Shell>,
  )
}
function download() {
  const file = screen.getByRole('link', { name: 'Download TSX example' }).getAttribute('href')!
  return decodeURIComponent(file.split('utf-8,')[1])
}
afterEach(() => history.replaceState(null, '', '/'))

it('keeps the preview, permalink, code tab and TSX download in sync', async () => {
  const user = userEvent.setup()
  const { container } = mount()
  const tools = within(container.querySelector<HTMLElement>('.playground')!)
  expect(download()).toBe(code)
  await user.click(tools.getByRole('button', { name: 'Preview material · Liquid' }))
  await user.click(screen.getByRole('radio', { name: 'Frosted' }))
  await user.keyboard('{Escape}')
  await user.click(tools.getByRole('button', { name: 'Toggle preview theme' }))
  const live = container.querySelector('.live-glass')
  expect(live).toHaveAttribute('data-f1-glass', 'frosted')
  expect(live).toHaveAttribute('data-f1-theme', 'light')
  expect(location.search).toContain('glass=frosted')
  expect(location.search).toContain('previewTheme=light')
  await user.click(tools.getByRole('button', { name: 'Code' }))
  expect(download()).toContain('<F1Provider glass="frosted" locale="en" theme="light">')
  expect(container.querySelector('.playground pre')!.textContent).toEqual(download())
  await user.click(tools.getByRole('button', { name: 'Preview' }))
  await user.click(tools.getByRole('button', { name: 'Reset preview' }))
  expect(location.search).toBe('')
  expect(download()).toBe(code)
})
it('accepts only the supported settings from shared links', () => {
  const { container } = mount('?glass=unknown&previewTheme=invalid')
  expect(container.querySelector('.live-glass')).toHaveAttribute('data-f1-glass', 'liquid')
  expect(download()).toBe(code)
})
it('shares and resets overlay motion across the live preview, code and download', async () => {
  const user = userEvent.setup()
  const source =
    "export default function DialogExample(){return <Dialog title='Test' animated={true} />}"
  const { container } = mount('?animated=false&glass=solid', {
    ...entry,
    ...byKey.Dialog,
    props: [{ name: 'animated', type: 'boolean', required: false }],
    code: { zh: source, en: source },
  })
  const tools = within(container.querySelector<HTMLElement>('.playground')!)
  const toggle = tools.getByRole('switch', { name: 'Enter and exit animations' })
  expect(toggle).not.toBeChecked()
  await user.click(tools.getByRole('button', { name: 'Open dialog' }))
  expect(screen.getByRole('dialog')).toHaveAttribute('data-animated', 'false')
  await user.keyboard('{Escape}')
  await user.click(tools.getByRole('button', { name: 'Code' }))
  expect(download()).toContain('animated={false}')
  expect(download()).toContain('glass="solid"')
  expect(container.querySelector('.playground pre')!.textContent).toEqual(download())
  await user.click(toggle)
  expect(location.search).not.toContain('animated')
  expect(download()).toContain('animated={true}')
  await user.click(toggle)
  expect(location.search).toContain('animated=false')
  await user.click(tools.getByRole('button', { name: 'Preview' }))
  await user.click(tools.getByRole('button', { name: 'Reset preview' }))
  expect(toggle).toBeChecked()
  expect(download()).toBe(source)
})
