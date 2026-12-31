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
  history.replaceState(null, '', example.path + search)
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
it('compares all button shapes without losing the pressed state or changing unrelated props', async () => {
  const user = userEvent.setup()
  const source = '<><Button shape="rect">Save</Button><Button shape="rect">Favorite</Button></>'
  const { container } = mount('', {
    ...entry,
    props: [{ name: 'shape', type: 'ControlShape', required: false }],
    code: { zh: source, en: source },
  })
  const tools = within(container.querySelector<HTMLElement>('.playground')!)
  const shapes = within(tools.getByRole('radiogroup', { name: 'Preview shape' }))
  const rect = shapes.getByRole('radio', { name: 'Rect' })
  const favorite = tools.getByRole('button', { name: 'Favorite' })
  expect(rect).toBeChecked()
  expect(container.querySelectorAll('.live-example [data-shape="rect"]')).toHaveLength(2)
  expect(download()).toBe(source)
  await user.click(favorite)
  await user.click(shapes.getByRole('radio', { name: 'Skew' }))
  expect(favorite).toHaveAttribute('aria-pressed', 'true')
  expect(favorite).toHaveAttribute('data-shape', 'skew')
  expect(location.search).toContain('shape=skew')
  expect(download()).toBe(source.replaceAll('rect', 'skew'))
  await user.click(tools.getByRole('button', { name: 'Code' }))
  await user.click(shapes.getByRole('radio', { name: 'Cut' }))
  expect(download()).toBe(source.replaceAll('rect', 'cut'))
  expect(container.querySelector('.playground pre')!.textContent).toEqual(download())
  await user.click(rect)
  expect(location.search).not.toContain('shape=')
  expect(container.querySelector('.playground pre')!.textContent).toEqual(download())
  await user.click(tools.getByRole('button', { name: 'Preview' }))
  await user.click(shapes.getByRole('radio', { name: 'Cut' }))
  await user.click(tools.getByRole('button', { name: 'Reset preview' }))
  expect(rect).toBeChecked()
  expect(location.search).toBe('')
  expect(download()).toBe(source)
})
it('offers only supported shapes for fields and keeps the entry while switching', async () => {
  const user = userEvent.setup()
  const source = '<Input shape="rect" label="Project code" />'
  const { container } = mount('?shape=cut', {
    ...entry,
    ...byKey.Input,
    props: [{ name: 'shape', type: 'ControlShape', required: false }],
    code: { zh: source, en: source },
  })
  const tools = within(container.querySelector<HTMLElement>('.playground')!)
  expect(tools.queryByRole('radio', { name: 'Cut' })).toBeNull()
  expect(tools.getByRole('radio', { name: 'Rect' })).toBeChecked()
  expect(download()).toBe(source)
  const field = tools.getByRole('textbox')
  await user.type(field, 'SKY')
  await user.click(tools.getByRole('radio', { name: 'Skew' }))
  expect(field).toHaveValue('SKY')
  expect(field.closest('.f1-input-frame')).toHaveAttribute('data-shape', 'skew')
  expect(download()).toContain('shape="skew"')
})
it('shows cut corners for a shared icon button link and restores the trapezoid demo on reset', async () => {
  const user = userEvent.setup()
  const source = '<IconButton shape="rect" label="Sound alerts" />'
  const { container } = mount('?shape=cut', {
    ...entry,
    ...byKey.IconButton,
    props: [{ name: 'shape', type: 'ControlShape | "cut"', required: false }],
    code: { zh: source, en: source },
  })
  const tools = within(container.querySelector<HTMLElement>('.playground')!)
  expect(tools.getByRole('button', { name: 'Sound alerts' })).toHaveAttribute('data-shape', 'cut')
  expect(download()).toBe(source.replace('rect', 'cut'))
  await user.click(tools.getByRole('button', { name: 'Reset preview' }))
  expect(tools.getByRole('button', { name: 'Sound alerts' })).toHaveAttribute('data-shape', 'rect')
  expect(download()).toBe(source)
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
