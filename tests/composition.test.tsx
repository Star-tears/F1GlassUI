import { createRef, useState } from 'react'
import { renderToString } from 'react-dom/server'
import { describe, it, vi, expect } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as UI from 'f1glass-ui'
import * as Bare from 'f1glass-ui/headless'
import { Button } from 'f1glass-ui/button'
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from 'f1glass-ui/dialog'
import { catalog } from '../web/catalog'
import { demoFor } from '../web/demos'

describe('headless entry and optional skin', () => {
  it('selects button geometry independently of variant, size and the rendered element', () => {
    render(
      <>
        <Button>Apply</Button>
        <UI.IconButton label="Play" variant="primary" />
        <Button asChild shape="cut" variant="outline">
          <a href="#details">Details</a>
        </Button>
        <UI.IconButton label="Previous" size="lg" shape="skew" />
      </>,
    )
    expect(screen.getByRole('button', { name: 'Apply' })).toHaveAttribute('data-shape', 'skew')
    expect(screen.getByRole('button', { name: 'Play' })).toHaveAttribute('data-shape', 'cut')
    const link = screen.getByRole('link', { name: 'Details' })
    expect(link).toHaveAttribute('data-shape', 'cut')
    expect(link).not.toHaveAttribute('shape')
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveAttribute('data-shape', 'skew')
  })
  it('keeps rectangular decoration on the plate and preserves the original controls', async () => {
    const user = userEvent.setup()
    const input = createRef<HTMLInputElement>()
    const options = [
      { label: 'One', value: 'one' },
      { label: 'Two', value: 'two' },
    ]
    const { container } = render(
      <UI.F1Provider tokens={{ '--f1-cap-gap': '3px', '--f1-cap-width': '0px' }}>
        <Button asChild shape="rect" block>
          <a href="#details">Details</a>
        </Button>
        <UI.Input shape="rect" ref={input} label="Name" />
        <UI.Select label="Option" options={options} shape="rect" />
        <UI.ButtonGroup label="Tools" shape="rect">
          <UI.IconButton label="Previous" />
          <UI.Toggle>Favorite</UI.Toggle>
        </UI.ButtonGroup>
        <UI.SegmentedControl label="Mode" options={options} shape="rect" />
      </UI.F1Provider>,
    )
    const link = screen.getByRole('link', { name: 'Details' })
    expect(link).toHaveClass('f1-block')
    expect(link).toHaveAttribute('data-shape', 'rect')
    expect(link.childElementCount).toBe(0)
    expect(input.current).toBe(screen.getByLabelText('Name'))
    expect(input.current?.parentElement).toHaveAttribute('data-shape', 'rect')
    expect(screen.getByRole('combobox')).toHaveAttribute('data-shape', 'rect')
    expect(screen.getByRole('group')).toHaveAttribute('data-shape', 'rect')
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveAttribute('data-shape', 'cut')
    expect(screen.getByRole('radiogroup')).toHaveAttribute('data-shape', 'rect')
    expect(container.querySelector('[shape]')).toBeNull()
    await user.click(screen.getByRole('radio', { name: 'Two' }))
    expect(screen.getByRole('radio', { name: 'Two' })).toBeChecked()
    await user.keyboard('{ArrowLeft}')
    expect(screen.getByRole('radio', { name: 'One' })).toBeChecked()
  })
  it('places an icon beside the label without splitting slotted links or full-width actions', () => {
    const icon = <svg aria-hidden />
    render(
      <>
        <Button shape="rect">{icon}Save</Button>
        <Button asChild shape="rect">
          <a href="#next">Next{icon}</a>
        </Button>
        <Button shape="rect" block>
          {icon}Submit
        </Button>
        <Button shape="rect" loading>
          {icon}Sending
        </Button>
        <UI.IconButton shape="rect" label="Sound">
          {icon}
        </UI.IconButton>
      </>,
    )
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute('data-icon-side', 'start')
    const next = screen.getByRole('link', { name: 'Next' })
    expect(next).toHaveAttribute('data-icon-side', 'end')
    expect(next.children).toHaveLength(1)
    for (const name of ['Submit', 'Sending', 'Sound']) {
      expect(screen.getByRole('button', { name })).not.toHaveAttribute('data-icon-side')
    }
  })
  it('keeps the entire catalog free of F1 classes and optical canvases when opted out', () => {
    for (const { key } of catalog) {
      const Example = demoFor(key)
      const html = renderToString(
        <UI.Headless>
          <Example />
        </UI.Headless>,
      )
      expect(html, key).not.toMatch(/class="[^"]*\bf1-|<canvas\b|data-f1-glass=/)
    }
  })
  it('uses the native form contract without a styled wrapper or a provider', async () => {
    const user = userEvent.setup()
    const changed = vi.fn()
    const checked = vi.fn()
    const submit = vi.fn()
    const ref = createRef<HTMLInputElement>()
    const { container } = render(
      <form
        onSubmit={(event) => {
          event.preventDefault()
          submit(new FormData(event.currentTarget))
        }}
      >
        <Bare.Label htmlFor="account">Name</Bare.Label>
        <Bare.Input ref={ref} id="account" name="account" onValueChange={changed} />
        <Bare.Switch name="sync" aria-label="Sync" onCheckedChange={checked} />
        <Bare.Checkbox name="mode" aria-label="Mode" indeterminate />
        <Bare.Toggle>Preview</Bare.Toggle>
        <Bare.Button type="submit">Save</Bare.Button>
      </form>,
    )
    expect(container.querySelector('[class], canvas, [style]')).toBeNull()
    expect(ref.current).toBe(screen.getByLabelText('Name'))
    expect(screen.getByRole('checkbox')).toBePartiallyChecked()
    await user.type(screen.getByLabelText('Name'), 'Alex')
    expect(changed).toHaveBeenLastCalledWith('Alex')
    await user.click(screen.getByRole('switch'))
    expect(checked).toHaveBeenCalledWith(true)
    await user.click(screen.getByText('Preview'))
    expect(screen.getByText('Preview')).toHaveAttribute('data-state', 'on')
    expect(submit).not.toHaveBeenCalled()
    await user.click(screen.getByText('Save'))
    expect(Object.fromEntries(submit.mock.calls[0][0])).toEqual({ account: 'Alex', sync: 'on' })
  })
  it('supports an explicit, unstyled portal and returns focus on Escape', async () => {
    const user = userEvent.setup()
    render(
      <Bare.Dialog>
        <Bare.DialogTrigger asChild>
          <Bare.Button>Show</Bare.Button>
        </Bare.DialogTrigger>
        <Bare.DialogPortal>
          <Bare.DialogOverlay className="scrim" />
          <Bare.DialogContent className="surface">
            <Bare.DialogTitle>Preferences</Bare.DialogTitle>
            <Bare.DialogDescription>Change preferences</Bare.DialogDescription>
            <Bare.DialogClose>Back</Bare.DialogClose>
          </Bare.DialogContent>
        </Bare.DialogPortal>
      </Bare.Dialog>,
    )
    const trigger = screen.getByRole('button', { name: 'Show' })
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Preferences' })
    expect(dialog.className).toBe('surface')
    expect(dialog).toHaveAccessibleDescription('Change preferences')
    expect(document.body.querySelector('[class*="f1-"]')).toBeNull()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
  })
  it('preserves external classes and attributes and allows a nested glass opt-in', async () => {
    const user = userEvent.setup()
    render(
      <UI.F1Provider unstyled locale="zh" theme="light" className="app">
        <UI.Card asChild className="feature">
          <section aria-label="Profile" className="host">
            <UI.CardTitle asChild>
              <h2>Title</h2>
            </UI.CardTitle>
            <UI.Switch label="Live" />
            <Dialog title="Details" trigger={<Button className="action">Info</Button>} />
          </section>
        </UI.Card>
        <UI.F1Provider unstyled={false}>
          <Button>Styled</Button>
        </UI.F1Provider>
      </UI.F1Provider>,
    )
    const card = screen.getByRole('region')
    expect(card).toHaveAttribute('data-slot', 'card')
    expect(card).toHaveClass('host', 'feature')
    expect(screen.getByRole('heading')).toHaveAttribute('data-slot', 'card-title')
    expect(card.querySelector('[class*="f1-"], canvas')).toBeNull()
    expect(screen.getByText('Info').className).toBe('action')
    expect(screen.getByText('Styled')).toHaveClass('f1-button')
    await user.click(screen.getByText('Info'))
    const dialog = screen.getByRole('dialog')
    expect(dialog).not.toHaveAttribute('data-f1-glass')
    expect(dialog.className).toBe('')
    expect(dialog.querySelector('[class*="f1-"]')).toBeNull()
    await user.click(within(dialog).getByRole('button', { name: '关闭' }))
  })
})

describe('composable families', () => {
  it('forwards native refs and child events without duplicating the trigger', async () => {
    const ref = createRef<HTMLButtonElement>()
    const content = createRef<HTMLDivElement>()
    const click = vi.fn()
    const focus = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <UI.F1Provider theme="dark" tokens={{ '--f1-accent': 'coral' }}>
        <Dialog animated={false}>
          <DialogTrigger asChild className="trigger" ref={ref}>
            <Button className="button" onClick={click}>
              Open
            </Button>
          </DialogTrigger>
          <DialogContent ref={content} className="custom" style={{ width: 360 }} onOpenAutoFocus={focus}>
            <UI.DialogHeader>
              <DialogTitle>Confirm</DialogTitle>
              <DialogDescription>Details</DialogDescription>
            </UI.DialogHeader>
            <UI.DialogBody>Content</UI.DialogBody>
            <UI.DialogFooter>
              <DialogClose asChild>
                <Button>Done</Button>
              </DialogClose>
            </UI.DialogFooter>
          </DialogContent>
        </Dialog>
      </UI.F1Provider>,
    )
    expect(container.querySelectorAll('button')).toHaveLength(1)
    const trigger = screen.getByRole('button')
    expect(ref.current).toBe(trigger)
    expect(trigger).toHaveClass('f1-button', 'trigger', 'button')
    await user.click(trigger)
    expect(click).toHaveBeenCalledOnce()
    expect(focus).toHaveBeenCalledOnce()
    const modal = screen.getByRole('dialog', { name: 'Confirm' })
    expect(content.current).toBe(modal)
    expect(modal).toHaveAccessibleDescription('Details')
    expect(modal).toHaveAttribute('data-slot', 'dialog-content')
    expect(modal).toHaveAttribute('data-f1-theme', 'dark')
    expect(modal.style.getPropertyValue('--f1-accent')).toBe('coral')
    expect(modal.style.width).toBe('360px')
    expect(modal).toHaveAttribute('data-animated', 'false')
    expect(document.querySelector('[data-slot="dialog-overlay"]')).toHaveAttribute(
      'data-animated',
      'false',
    )
    await user.click(screen.getByText('Done'))
    await waitFor(() => expect(trigger).toHaveFocus())
    expect(content.current).toBeNull()
  })
  it('accepts a caller-owned portal, custom overlay, controlled state and focus target', async () => {
    const user = userEvent.setup()
    const initialFocus = createRef<HTMLInputElement>()
    function Example() {
      const [open, set] = useState(false)
      return (
        <UI.Drawer open={open} onOpenChange={set}>
          <UI.DrawerTrigger>Expand</UI.DrawerTrigger>
          <UI.DrawerPortal>
            <UI.DrawerOverlay className="mine" />
            <UI.DrawerContent portalled={false} aria-describedby={undefined} initialFocus={initialFocus}>
              <UI.DrawerTitle>Settings</UI.DrawerTitle>
              <UI.DrawerClose>Hide</UI.DrawerClose>
              <input aria-label="Initial" ref={initialFocus} />
            </UI.DrawerContent>
          </UI.DrawerPortal>
        </UI.Drawer>
      )
    }
    render(<Example />)
    await user.click(screen.getByText('Expand'))
    expect(document.querySelectorAll('.f1-backdrop')).toHaveLength(1)
    expect(document.querySelector('.mine')).toHaveAttribute('data-kind', 'drawer')
    expect(screen.getByRole('dialog')).toHaveClass('f1-drawer')
    expect(initialFocus.current).toHaveFocus()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('supports keyboard-driven tabs and exposes controlled state on the trigger', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(
      <UI.Tabs value="one" onValueChange={change} activationMode="manual">
        <UI.TabsList aria-label="Section">
          <UI.TabsTrigger value="one">One</UI.TabsTrigger>
          <UI.TabsTrigger value="two" disabled>
            Two
          </UI.TabsTrigger>
          <UI.TabsTrigger value="three">Three</UI.TabsTrigger>
        </UI.TabsList>
        <UI.TabsContent value="one">Selected</UI.TabsContent>
        <UI.TabsContent value="three">Other</UI.TabsContent>
      </UI.Tabs>,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(screen.getByText('Three')).toHaveFocus())
    await user.keyboard('{Enter}')
    expect(change).toHaveBeenCalledWith('three')
    expect(screen.getByText('One')).toHaveAttribute('data-state', 'active')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Selected')
  })
  it('allows multiple independent disclosures and custom trigger elements', async () => {
    const user = userEvent.setup()
    render(
      <UI.Accordion type="multiple" defaultValue={['x']}>
        <UI.AccordionItem value="x">
          <UI.AccordionTrigger>First</UI.AccordionTrigger>
          <UI.AccordionContent>First content</UI.AccordionContent>
        </UI.AccordionItem>
        <UI.AccordionItem value="y">
          <UI.AccordionTrigger asChild>
            <button type="button">Second</button>
          </UI.AccordionTrigger>
          <UI.AccordionContent>Second content</UI.AccordionContent>
        </UI.AccordionItem>
      </UI.Accordion>,
    )
    await user.click(screen.getByText('Second'))
    expect(screen.getAllByRole('region')).toHaveLength(2)
    expect(screen.getByText('Second content')).toBeVisible()
  })
  it('registers composed Select and RadioGroup values with their native form', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    const { container } = render(
      <form>
        <UI.RadioGroup aria-label="Mode" name="mode" defaultValue="a">
          <UI.RadioGroupItem value="a">Alpha</UI.RadioGroupItem>
          <UI.RadioGroupItem value="b" disabled>
            Beta
          </UI.RadioGroupItem>
          <UI.RadioGroupItem value="c">Gamma</UI.RadioGroupItem>
        </UI.RadioGroup>
        <UI.Select name="quality" animated={false} onValueChange={change}>
          <UI.SelectTrigger aria-label="Quality">
            <UI.SelectValue placeholder="Choose" />
          </UI.SelectTrigger>
          <UI.SelectContent>
            <UI.SelectGroup>
              <UI.SelectLabel>Quality</UI.SelectLabel>
              <UI.SelectItem value="lo">Low</UI.SelectItem>
              <UI.SelectItem value="hi">High</UI.SelectItem>
            </UI.SelectGroup>
          </UI.SelectContent>
        </UI.Select>
      </form>,
    )
    await user.click(screen.getByText('Alpha'))
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('radio', { name: 'Gamma' })).toBeChecked()
    const trigger = screen.getByRole('combobox')
    await user.click(trigger)
    expect(screen.getByRole('listbox')).toHaveAttribute('data-animated', 'false')
    await user.click(screen.getByRole('option', { name: 'High' }))
    expect(trigger).toHaveTextContent('High')
    expect(change).toHaveBeenCalledExactlyOnceWith('hi')
    expect(Object.fromEntries(new FormData(container.querySelector('form')!))).toEqual({
      mode: 'c',
      quality: 'hi',
    })
  })
  it('lets a menu item cancel selection, then closes on a second item', async () => {
    const user = userEvent.setup()
    const capture = vi.fn()
    render(
      <UI.DropdownMenu>
        <UI.DropdownMenuTrigger asChild onPointerDownCapture={capture}>
          <Button>Tools</Button>
        </UI.DropdownMenuTrigger>
        <UI.DropdownMenuContent aria-label="Tools">
          <UI.DropdownMenuItem onSelect={(e) => e.preventDefault()}>Keep open</UI.DropdownMenuItem>
          <UI.DropdownMenuSeparator />
          <UI.DropdownMenuItem danger>Remove</UI.DropdownMenuItem>
        </UI.DropdownMenuContent>
      </UI.DropdownMenu>,
    )
    await user.click(screen.getByRole('button'))
    expect(capture).toHaveBeenCalledOnce()
    await user.click(screen.getByText('Keep open'))
    expect(screen.getByRole('menu')).toBeVisible()
    await user.click(screen.getByText('Remove'))
    expect(screen.queryByRole('menu')).toBeNull()
  })
  it('supports semantic table children, headings and custom cards', () => {
    render(
      <UI.Card asChild>
        <article>
          <UI.CardHeader>
            <UI.CardTitle>Cars</UI.CardTitle>
          </UI.CardHeader>
          <UI.CardContent>
            <UI.Table aria-label="Cars">
              <UI.TableHeader>
                <UI.TableRow>
                  <UI.TableHead>Car</UI.TableHead>
                </UI.TableRow>
              </UI.TableHeader>
              <UI.TableBody>
                <UI.TableRow>
                  <UI.TableCell>A</UI.TableCell>
                </UI.TableRow>
              </UI.TableBody>
            </UI.Table>
          </UI.CardContent>
        </article>
      </UI.Card>,
    )
    expect(screen.getByRole('article')).toHaveClass('f1-card')
    expect(screen.getByRole('table')).toHaveAccessibleName('Cars')
    expect(screen.getByRole('cell')).toHaveTextContent('A')
  })
  it('shares a transport between a custom message renderer and prompt', async () => {
    const user = userEvent.setup()
    const transport = vi.fn((prompt: string) => 'Reply to ' + prompt)
    function State() {
      return <output>{UI.useAgentChatContext().state}</output>
    }
    render(
      <UI.AgentChat transport={transport}>
        <UI.AgentChatMessages empty="No messages">
          {(turn) => (
            <p>
              {turn.role} · {turn.text}
            </p>
          )}
        </UI.AgentChatMessages>
        <State />
        <UI.AgentChatPrompt label="Ask" />
      </UI.AgentChat>,
    )
    expect(screen.getByText('No messages')).toBeVisible()
    await user.type(screen.getByRole('textbox', { name: 'Ask' }), 'hello{Enter}')
    expect(await screen.findByText('assistant · Reply to hello')).toBeVisible()
    expect(transport).toHaveBeenCalledOnce()
    expect(screen.getByRole('status')).toHaveTextContent('done')
    expect(screen.getAllByRole('textbox')).toHaveLength(1)
  })
})

describe('custom content and state', () => {
  it('binds named checkbox parts across custom markup and respects disabled items', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    const itemRef = createRef<HTMLInputElement>()
    const { container } = render(
      <form>
        <UI.CheckboxGroup
          aria-label="Channels"
          name="channels"
          defaultValue={['email']}
          onValueChange={change}
        >
          <UI.CheckboxGroupItem value="email">Email</UI.CheckboxGroupItem>
          <div>
            <UI.CheckboxGroupItem value="push" ref={itemRef}>
              Push
            </UI.CheckboxGroupItem>
          </div>
          <UI.CheckboxGroupItem value="sms" disabled>
            SMS
          </UI.CheckboxGroupItem>
        </UI.CheckboxGroup>
      </form>,
    )
    await user.click(screen.getByText('Push'))
    await user.click(screen.getByText('SMS'))
    expect(itemRef.current).toBeChecked()
    expect(change).toHaveBeenCalledExactlyOnceWith(['email', 'push'])
    expect(new FormData(container.querySelector('form')!).getAll('channels')).toEqual(['email', 'push'])
  })
  it('publishes a single normalized value for the bar, indicator and label', () => {
    function meter(value?: number) {
      return (
        <UI.Progress label="Work" value={value} max={4}>
          <UI.ProgressTrack>
            <UI.ProgressIndicator className="fill" />
          </UI.ProgressTrack>
          <UI.ProgressValue />
        </UI.Progress>
      )
    }
    const { rerender, container } = render(meter(3))
    const bar = screen.getByRole('progressbar')
    const fill = container.querySelector('.fill')
    expect(bar).toHaveTextContent('75%')
    expect(fill).toHaveStyle({ width: '75%' })
    rerender(meter(6))
    expect(bar).toHaveAttribute('data-state', 'complete')
    expect(fill).toHaveAttribute('data-value', '4')
    rerender(meter())
    expect(bar).toHaveAttribute('data-state', 'indeterminate')
    expect(fill).toHaveAttribute('data-pending')
    expect(bar).not.toHaveAttribute('aria-valuenow')
  })
  it('keeps fallback content and accessible names on composed avatars', () => {
    render(
      <UI.Avatar name="Sky Chen">
        <UI.AvatarFallback>SC</UI.AvatarFallback>
      </UI.Avatar>,
    )
    expect(screen.getByRole('img', { name: 'Sky Chen' })).toHaveTextContent('SC')
  })
  it('lets the host supply native or router links inside breadcrumbs and pagination', () => {
    render(
      <>
        <UI.Breadcrumbs>
          <UI.BreadcrumbList>
            <UI.BreadcrumbItem>
              <UI.BreadcrumbLink asChild>
                <a href="/home">Home</a>
              </UI.BreadcrumbLink>
            </UI.BreadcrumbItem>
            <UI.BreadcrumbSeparator />
            <UI.BreadcrumbItem>
              <UI.BreadcrumbPage>Notes</UI.BreadcrumbPage>
            </UI.BreadcrumbItem>
          </UI.BreadcrumbList>
        </UI.Breadcrumbs>
        <UI.Pagination>
          <UI.PaginationContent>
            <UI.PaginationItem>
              <UI.PaginationPrevious href="?p=1" />
            </UI.PaginationItem>
            <UI.PaginationItem>
              <UI.PaginationLink isActive href="?p=2">
                2
              </UI.PaginationLink>
            </UI.PaginationItem>
            <UI.PaginationItem>
              <UI.PaginationNext href="?p=3" />
            </UI.PaginationItem>
          </UI.PaginationContent>
        </UI.Pagination>
      </>,
    )
    expect(screen.getByText('Notes')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByText('2')).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Next page' })).toHaveAttribute('href', '?p=3')
    expect(screen.getAllByRole('link')).toHaveLength(4)
  })
  it('lets a host own the message element with no generated avatar or byline', () => {
    render(
      <UI.Message asChild from="tool">
        <section aria-label="Tool reply">
          <UI.MessageContent>
            <UI.MessageBody>Done</UI.MessageBody>
          </UI.MessageContent>
        </section>
      </UI.Message>,
    )
    expect(screen.getByRole('region')).toHaveAttribute('data-from', 'tool')
    expect(screen.getByText('Done')).toHaveAttribute('data-slot', 'message-body')
    expect(screen.queryByRole('img')).toBeNull()
  })
})

describe('portal composition', () => {
  it('lets a nested consumer style and position content without losing provider tokens', async () => {
    const user = userEvent.setup()
    const ref = createRef<HTMLDivElement>()
    const target = createRef<HTMLDivElement>()
    function Example() {
      const [open, setOpen] = useState(false)
      return (
        <UI.F1Provider theme="light" tokens={{ '--f1-blur': '4px' }}>
          <div ref={target} />
          <UI.Popover open={open} onOpenChange={setOpen} animated={false}>
            <UI.PopoverTrigger asChild>
              <Button>Open editor</Button>
            </UI.PopoverTrigger>
            {open && (
              <UI.PopoverContent
                ref={ref}
                container={target.current}
                style={{ width: 200 }}
                className="local"
                aria-label="Editor"
              >
                <UI.PopoverClose asChild>
                  <Button>Finish editing</Button>
                </UI.PopoverClose>
              </UI.PopoverContent>
            )}
          </UI.Popover>
        </UI.F1Provider>
      )
    }
    render(<Example />)
    await user.click(screen.getByText('Open editor'))
    const editor = await screen.findByRole('dialog', { name: 'Editor' })
    expect(ref.current).toBe(editor)
    expect(target.current).toContainElement(editor)
    expect(editor).toHaveClass('local', 'f1-popover')
    expect(editor.style.getPropertyValue('--f1-blur')).toBe('4px')
    expect(editor.style.width).toBe('200px')
    expect(editor).toHaveAttribute('data-animated', 'false')
    await user.click(screen.getByText('Finish editing'))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('accepts a shared tooltip provider and a custom trigger', async () => {
    const user = userEvent.setup()
    render(
      <UI.TooltipProvider delayDuration={0}>
        <UI.Tooltip animated={false}>
          <UI.TooltipTrigger asChild>
            <a href="#docs">Learn</a>
          </UI.TooltipTrigger>
          <UI.TooltipContent side="right">Read guide</UI.TooltipContent>
        </UI.Tooltip>
      </UI.TooltipProvider>,
    )
    await user.tab()
    expect(await screen.findByRole('tooltip')).toHaveTextContent('Read guide')
    expect(screen.getByRole('link')).toHaveAccessibleDescription('Read guide')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('tooltip')).toBeNull()
  })
  it('supports a custom toast viewport and caller-owned close control', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    const { container } = render(
      <UI.ToastProvider viewport={<UI.ToastViewport className="app-shelf" />}>
        <UI.Toast defaultOpen onOpenChange={change} className="notice">
          <UI.ToastTitle>Uploaded</UI.ToastTitle>
          <UI.ToastDescription>File sent</UI.ToastDescription>
          <UI.ToastClose asChild>
            <Button>Dismiss notice</Button>
          </UI.ToastClose>
        </UI.Toast>
      </UI.ToastProvider>,
    )
    const shelf = container.querySelector<HTMLElement>('.app-shelf')!
    expect(shelf.querySelector('.notice')).toHaveTextContent('File sent')
    await user.click(within(shelf).getByRole('button', { name: 'Dismiss notice' }))
    expect(change).toHaveBeenCalledExactlyOnceWith(false)
    expect(shelf.querySelector('.notice')).toBeNull()
  })
})
