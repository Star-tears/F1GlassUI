'use client'
import { useLiquidGlass, useSlot, useLabels } from '../runtime.js'
import { useState, useRef, type HTMLAttributes, type ReactNode, useId } from 'react'
import { X, Menu } from '../icons.js'
import { IconButton } from './icon-button.js'

export interface NavbarProps extends HTMLAttributes<HTMLElement> {
  label: string
  brand?: ReactNode
  links: readonly { href: string; label: ReactNode }[]
  current?: string
  action?: ReactNode
}
export function Navbar({ links, label, brand, current, action, className, ...props }: NavbarProps) {
  const slot = useSlot()

  const [expanded, setExpanded] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null),
    id = useId(),
    t = useLabels()
  return (
    <nav
      ref={useLiquidGlass<HTMLElement>()}
      {...props}
      aria-label={label}
      {...slot('navbar', 'f1-navbar f1-glass', className)}
      onKeyDown={(e) => {
        props.onKeyDown?.(e)
        if (!e.defaultPrevented && expanded && e.key === 'Escape') {
          e.stopPropagation()
          setExpanded(false)
          trigger.current?.focus()
        }
      }}
    >
      <div {...slot('navbar-inner', 'f1-navbar-inner')}>
        {brand && <div {...slot('navbar-brand', 'f1-navbar-brand')}>{brand}</div>}
        <IconButton
          size="sm"
          variant="ghost"
          label={expanded ? t('收起导航', 'Collapse navigation') : t('展开导航', 'Expand navigation')}
          aria-expanded={expanded}
          aria-controls={id}
          ref={trigger}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X /> : <Menu />}
        </IconButton>
        <div {...slot('nav-links', 'f1-nav-links')} id={id} data-expanded={expanded}>
          {links.map((link) => (
            <a
              href={link.href}
              key={link.href}
              aria-current={current === link.href ? 'page' : undefined}
              onClick={() => setExpanded(false)}
            >
              {link.label}
            </a>
          ))}
        </div>
        {action && <div {...slot('nav-action', 'f1-nav-action')}>{action}</div>}
      </div>
    </nav>
  )
}
