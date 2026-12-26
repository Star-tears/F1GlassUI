import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import {
  Input,
  NumberInput,
  PasswordInput,
  Checkbox,
  Switch,
  RadioGroup,
  CheckboxGroup,
  Slider,
  SegmentedControl,
  Combobox,
  MultiSelect,
  Select,
  FileUpload,
  OTPInput,
  SceneSelector,
  Rating,
} from 'f1glass-ui'
const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta', disabled: true },
  { value: 'c', label: 'Charlie' },
]
describe('fields', () => {
  it('applies the slider width to the shared field so the native and optical tracks stay aligned', () => {
    render(<Slider label="Volume" defaultValue={60} style={{ width: 190 }} />)
    const input = screen.getByRole('slider')
    expect(input.closest('label')).toHaveStyle({ width: '190px' })
    expect(input.style.width).toBe('')
    expect(input.parentElement?.style.getPropertyValue('--position')).toBe('60%')
  })
  it('binds hints, invalid fields and password reveal', async () => {
    const user = userEvent.setup()
    render(
      <>
        <Input label="Call sign" required hint="Hint" error="Taken" />
        <PasswordInput label="Key" />
      </>,
    )
    const input = screen.getByRole('textbox', { name: /Call sign/ })
    expect(input).toHaveAccessibleDescription('Taken')
    expect(input).toBeInvalid()
    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(screen.getByLabelText('Key')).toHaveAttribute('type', 'text')
  })
  it('submits checked values and skips disabled items', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Switch label="Sync" name="syncField" defaultChecked />
        <Checkbox label="Master" name="master" indeterminate />
        <RadioGroup label="Mode" name="mode" options={options} defaultValue="a" />
        <CheckboxGroup label="Allowed" name="allowed" options={options} defaultValue={['c']} />
        <Rating label="Stars" name="stars" />
      </form>,
    )
    expect(screen.getByRole('checkbox', { name: 'Master' })).toBePartiallyChecked()
    const syncField = screen.getByRole('switch')
    await user.click(syncField)
    expect(syncField).not.toBeChecked()
    await user.click(screen.getByRole('radio', { name: 'Charlie' }))
    await user.click(screen.getByRole('radio', { name: '3 stars' }))
    await user.click(screen.getByRole('checkbox', { name: 'Alpha' }))
    expect(screen.getByRole('checkbox', { name: 'Beta' })).toBeDisabled()
    const data = new FormData(container.querySelector('form')!)
    expect(data.get('mode')).toBe('c')
    expect(data.get('stars')).toBe('3')
    expect(data.getAll('allowed')).toEqual(['a', 'c'])
    expect(data.has('syncField')).toBe(false)
  })
  it('moves the plate by keyboard and bypasses disabled options', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<SegmentedControl label="Scene" options={options} onValueChange={onChange} />)
    await user.tab()
    await user.keyboard('{ArrowRight}')
    await waitFor(() => expect(screen.getByRole('radio', { name: 'Charlie' })).toBeChecked())
    expect(onChange).toHaveBeenCalledWith('c')
  })
  it('lets a scene be chosen by its label', async () => {
    const user = userEvent.setup()
    render(
      <SceneSelector label="Sky" options={options.map((o) => ({ ...o, image: o.value + '.webp' }))} />,
    )
    await user.click(screen.getByRole('radio', { name: 'Charlie' }))
    expect(screen.getByRole('radio', { name: 'Charlie' })).toBeChecked()
  })
  it('honors limits and decimal steps', async () => {
    const user = userEvent.setup()
    render(
      <>
        <NumberInput label="Step" defaultValue={0.2} step={0.1} max={0.3} />
        <Slider label="Gain" min={-1} max={1} step={0.1} defaultValue={-0.4} />
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Increase' }))
    expect(screen.getByRole('spinbutton')).toHaveValue(0.3)
    expect(screen.getByRole('button', { name: 'Increase' })).toBeDisabled()
    fireEvent.change(screen.getByRole('slider'), { target: { value: '0.8' } })
    expect(screen.getByRole('slider')).toHaveValue('0.8')
  })
  it('filters, selects and submits search results', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Combobox label="Member" name="member" options={options} />
      </form>,
    )
    const input = screen.getByRole('combobox')
    await user.type(input, 'har')
    expect(screen.getByRole('listbox')).toHaveAttribute('data-animated', 'true')
    expect(screen.getAllByRole('option')).toHaveLength(1)
    await user.keyboard('{Enter}')
    expect(input).toHaveValue('Charlie')
    expect(new FormData(container.querySelector('form')!).get('member')).toBe('c')
  })
  it.each([Select, Combobox, MultiSelect])('can disable motion on an option list', async (Picker) => {
    const user = userEvent.setup()
    render(<Picker label="Team" animated={false} options={options} />)
    const trigger = screen.getByRole('combobox')
    await user.click(trigger)
    expect(screen.getByRole('listbox')).toHaveAttribute('data-animated', 'false')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
  })
  it('keeps multi selection open and can remove a value', async () => {
    const user = userEvent.setup()
    render(<MultiSelect label="Team" options={options} />)
    const input = screen.getByRole('combobox')
    await user.click(input)
    await user.click(screen.getByRole('option', { name: 'Alpha' }))
    await user.click(screen.getByRole('option', { name: 'Charlie' }))
    await user.click(screen.getByRole('option', { name: 'Alpha' }))
    await user.keyboard('{Escape}')
    expect(input).toHaveValue('Charlie')
  })
  it('uses native forms for list selection', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <form>
        <Select label="Team" name="team" options={options} />
      </form>,
    )
    await user.click(screen.getByRole('combobox'))
    const list = screen.getByRole('listbox')
    expect(list).toHaveAttribute('data-f1-pointer')
    await user.keyboard('{ArrowDown}')
    expect(list).not.toHaveAttribute('data-f1-pointer')
    await user.click(screen.getByRole('option', { name: 'Charlie' }))
    expect(new FormData(container.querySelector('form')!).get('team')).toBe('c')
  })
  it('does not upload files and normalizes pasted codes', async () => {
    const user = userEvent.setup(),
      onFiles = vi.fn(),
      onComplete = vi.fn()
    render(
      <>
        <FileUpload label="Attach" onFiles={onFiles} />
        <OTPInput label="Code" length={4} onComplete={onComplete} />
      </>,
    )
    const file = new File(['track'], 'track.csv', { type: 'text/csv' })
    await user.upload(screen.getByLabelText('Attach'), file)
    expect(onFiles).toHaveBeenCalledWith([file])
    await user.click(screen.getByLabelText('Code'))
    await user.paste('45 8-2')
    expect(onComplete).toHaveBeenCalledWith('4582')
  })
})

it('tracks the dragged plate without submitting intermediate, disabled or cancelled choices', () => {
  const commit = vi.fn()
  const { container } = render(
    <form>
      <SegmentedControl name="color" label="Color" options={options} onValueChange={commit} />
    </form>,
  )
  const group = screen.getByRole('radiogroup')
  const radios = screen.getAllByRole('radio')
  radios.forEach((item, i) =>
    vi.spyOn(item, 'getBoundingClientRect').mockReturnValue({ left: i * 100, width: 100 } as DOMRect),
  )
  const pointer = (el: HTMLElement, type: string, x: number) => {
    const e = new MouseEvent(type, {
      bubbles: true,
      clientX: x,
      button: 0,
      buttons: type === 'pointerup' ? 0 : 1,
    })
    Object.defineProperties(e, { isPrimary: { value: true }, pointerId: { value: 1 } })
    fireEvent(el, e)
  }
  const read = () => new FormData(container.querySelector('form')!).get('color')
  pointer(radios[0], 'pointerdown', 50)
  pointer(group, 'pointermove', 150)
  expect(group.style.getPropertyValue('--f1-drag-index')).toBe('1.0000')
  expect(read()).toBe('a')
  pointer(group, 'pointerup', 150)
  expect(read()).toBe('a')
  pointer(radios[0], 'pointerdown', 50)
  pointer(group, 'pointermove', 250)
  pointer(group, 'pointercancel', 250)
  expect(group).not.toHaveAttribute('data-dragging')
  expect(commit).not.toHaveBeenCalled()
  pointer(radios[0], 'pointerdown', 50)
  pointer(group, 'pointermove', 226)
  expect(group.style.getPropertyValue('--f1-drag-index')).toBe('1.7600')
  expect(read()).toBe('a')
  pointer(group, 'pointerup', 226)
  expect(radios[2]).toBeChecked()
  expect(read()).toBe('c')
  expect(commit).toHaveBeenCalledExactlyOnceWith('c')
})
