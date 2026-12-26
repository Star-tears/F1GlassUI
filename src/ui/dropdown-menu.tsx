'use client'
import { forwardRef, type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from 'react'
import { DropdownMenuPrimitive as Primitive } from '../headless.js'
import {
  createPart,
  MenuProvider,
  useFloating,
  useMenuContent,
  useMenuTrigger,
  useSlot,
  type Choice,
  type AnimatedOverlay,
  type FloatOptions,
  type FloatingProps,
} from '../runtime.js'
import { Kbd } from './kbd.js'

export interface MenuItem extends Choice {
  shortcut?: string
  separatorBefore?: boolean
  danger?: boolean
  onSelect?: () => void
}
export type DropdownMenuProps = AnimatedOverlay & { modal?: boolean; dir?: 'ltr' | 'rtl' } & (
    | (FloatOptions & {
        trigger: ReactElement
        items: readonly MenuItem[]
        label: string
        onSelect?: (value: string) => void
      })
    | { trigger?: never; children: ReactNode }
  )
export function DropdownMenu(props: DropdownMenuProps) {
  const { animated, open, defaultOpen, onOpenChange, modal, dir } = props
  return (
    <MenuProvider animated={animated}>
      <Primitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        modal={modal}
        dir={dir}
      >
        {'items' in props ? (
          <>
            <DropdownMenuTrigger asChild>{props.trigger}</DropdownMenuTrigger>
            <DropdownMenuContent
              aria-label={props.label}
              side={props.side}
              align={props.align}
              className={props.className}
            >
              {props.items.map((item) => (
                <div key={item.value} role="none">
                  {item.separatorBefore && <DropdownMenuSeparator />}
                  <DropdownMenuItem
                    danger={item.danger}
                    disabled={item.disabled}
                    onSelect={() => {
                      item.onSelect?.()
                      props.onSelect?.(item.value)
                    }}
                  >
                    {item.icon}
                    {item.label}
                    {item.shortcut && (
                      <DropdownMenuShortcut>
                        <Kbd>{item.shortcut}</Kbd>
                      </DropdownMenuShortcut>
                    )}
                  </DropdownMenuItem>
                </div>
              ))}
            </DropdownMenuContent>
          </>
        ) : (
          props.children
        )}
      </Primitive.Root>
    </MenuProvider>
  )
}

export const DropdownMenuTrigger = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<typeof Primitive.Trigger>
>(function DropdownMenuTrigger(props, ref) {
  return (
    <Primitive.Trigger
      data-slot="dropdown-menu-trigger"
      ref={ref}
      {...props}
      {...useMenuTrigger(props)}
    />
  )
})
export const DropdownMenuPortal = Primitive.Portal
export type DropdownMenuContentProps = ComponentPropsWithoutRef<typeof Primitive.Content> & FloatingProps
export const DropdownMenuContent = forwardRef<HTMLDivElement, DropdownMenuContentProps>(
  function DropdownMenuContent(
    { container, portalled = true, animated, className, style, align = 'start', ...props },
    ref,
  ) {
    const floating = useFloating(ref, 'dropdown-menu-content', 'f1-menu f1-cut f1-dropdown', {
      className,
      style,
      animated,
    })
    const content = (
      <Primitive.Content
        align={align}
        sideOffset={6}
        collisionPadding={12}
        {...floating}
        {...props}
        {...useMenuContent(props)}
      />
    )
    return portalled ? (
      <DropdownMenuPortal container={container} forceMount={props.forceMount}>
        {content}
      </DropdownMenuPortal>
    ) : (
      content
    )
  },
)

export type DropdownMenuItemProps = ComponentPropsWithoutRef<typeof Primitive.Item> & {
  danger?: boolean
}
export const DropdownMenuItem = forwardRef<HTMLDivElement, DropdownMenuItemProps>(
  function DropdownMenuItem({ className, danger, ...props }, ref) {
    const slot = useSlot()
    return (
      <Primitive.Item
        ref={ref}
        {...slot('dropdown-menu-item', 'f1-item', className)}
        data-danger={danger || undefined}
        {...props}
      />
    )
  },
)

export const DropdownMenuGroup = /* @__PURE__ */ createPart(Primitive.Group, 'dropdown-menu-group')
export const DropdownMenuLabel = /* @__PURE__ */ createPart(
  Primitive.Label,
  'dropdown-menu-label',
  'f1-menu-label',
)
export const DropdownMenuSeparator = /* @__PURE__ */ createPart(
  Primitive.Separator,
  'dropdown-menu-separator',
  'f1-rule',
)
export const DropdownMenuShortcut = /* @__PURE__ */ createPart(
  'span',
  'dropdown-menu-shortcut',
  'f1-item-end',
)
export const DropdownMenuCheckboxItem = /* @__PURE__ */ createPart(
  Primitive.CheckboxItem,
  'dropdown-menu-checkbox-item',
  'f1-item',
)
export const DropdownMenuRadioGroup = /* @__PURE__ */ createPart(
  Primitive.RadioGroup,
  'dropdown-menu-radio-group',
)
export const DropdownMenuRadioItem = /* @__PURE__ */ createPart(
  Primitive.RadioItem,
  'dropdown-menu-radio-item',
  'f1-item',
)
export const DropdownMenuItemIndicator = /* @__PURE__ */ createPart(
  Primitive.ItemIndicator,
  'dropdown-menu-item-indicator',
  'f1-item-end',
)
export const DropdownMenuSub = Primitive.Sub
export const DropdownMenuSubTrigger = /* @__PURE__ */ createPart(
  Primitive.SubTrigger,
  'dropdown-menu-sub-trigger',
  'f1-item',
)
export const DropdownMenuSubContent = forwardRef<
  HTMLDivElement,
  ComponentPropsWithoutRef<typeof Primitive.SubContent> & { animated?: boolean }
>(function DropdownMenuSubContent({ className, style, animated, ...props }, ref) {
  const floating = useFloating(ref, 'dropdown-menu-sub-content', 'f1-menu f1-cut f1-dropdown', {
    className,
    style,
    animated,
  })
  return (
    <Primitive.SubContent
      sideOffset={4}
      collisionPadding={12}
      {...floating}
      {...props}
      {...useMenuContent(props)}
    />
  )
})
