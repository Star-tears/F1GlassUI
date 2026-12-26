import { afterEach, describe, it, vi, expect } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Shell } from '../web/shell'
import { Guide } from '../web/guides'
import { Usage } from '../web/usage'
import { byKey } from '../web/catalog'
import type { ExampleRecord } from '../web/registry'

const entry: ExampleRecord = {
  ...byKey.Dialog,
  module: 'f1glass-ui',
  props: [],
  assets: [],
  definitions: {},
  code: { en: '<Dialog><DialogTrigger>Open</DialogTrigger></Dialog>', zh: '' },
  parts: [
    { name: 'DialogTrigger', props: [] },
    { name: 'DialogOverlay', props: [] },
  ],
}

afterEach(() => vi.unstubAllGlobals())

describe('installing and inspecting components', () => {
  it('only fetches source after opening the viewer and lets readers inspect sibling files', async () => {
    const user = userEvent.setup()
    const fetchItem = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            files: [
              { path: 'ui/dialog.tsx', content: 'export const Dialog = () => null' },
              { path: 'ui/button.tsx', content: 'export const Button = () => null' },
            ],
          }),
        ),
    )
    vi.stubGlobal('fetch', fetchItem)
    const { container } = render(<Usage entry={entry} />)
    expect(container.querySelector('pre')).toHaveTextContent(
      "import { Dialog, DialogTrigger } from 'f1glass-ui/dialog'",
    )
    expect(container.querySelector('pre')).not.toHaveTextContent('DialogOverlay')
    expect(screen.getByText('npx f1glass-ui add dialog')).toBeInTheDocument()
    expect(fetchItem).not.toHaveBeenCalled()
    await user.click(container.querySelector('summary')!)
    const select = await screen.findByRole('combobox')
    expect(fetchItem).toHaveBeenCalledWith(
      '/r/dialog.json',
      expect.objectContaining({ signal: expect.anything() }),
    )
    await user.selectOptions(select, 'ui/button.tsx')
    expect(container.querySelector('.source-files pre')).toHaveTextContent('export const Button')
  })
  it('recovers from a missing source response on reopen', async () => {
    const user = userEvent.setup()
    const fetchItem = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ files: [{ path: 'ui/dialog.tsx', content: 'export const Ready = true' }] }),
        ),
      )
    vi.stubGlobal('fetch', fetchItem)
    const { container } = render(<Usage entry={entry} />)
    const summary = container.querySelector('summary')!
    await user.click(summary)
    expect(await screen.findByRole('alert')).toHaveTextContent('Source unavailable')
    await user.click(summary)
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
    await user.click(summary)
    await waitFor(() => expect(container.querySelector('.source-files pre')).toHaveTextContent('Ready'))
  })
  it('switches the headless example by keyboard and keeps the sample free of the glass skin', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <Shell path="/docs/installation/" locale="en">
        <Guide />
      </Shell>,
    )
    const practice = screen.getByRole('tab', { name: 'Practice' })
    await user.click(practice)
    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Race' })).toHaveFocus())
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Sunday')
    expect(container.querySelector('.session-preview [class*="f1-"]')).toBeNull()
    expect(container.querySelector('pre[aria-label="Headless.tsx"]')).toHaveTextContent(
      'f1glass-ui/headless',
    )
  })
})
