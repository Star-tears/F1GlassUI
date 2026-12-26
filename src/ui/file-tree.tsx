'use client'
import { useState, type ReactNode } from 'react'
import { useSlot, useValue, type Selection } from '../runtime.js'
import { ChevronRight, FileText, Folder } from '../icons.js'
import { Badge } from './badge.js'

export type FileNode = { id: string; name: string; badge?: string; children?: readonly FileNode[] }
export interface FileTreeProps extends Selection<string> {
  items: readonly FileNode[]
  label: string
  defaultExpanded?: readonly string[]
  className?: string
}
/** Nested disclosures represent paths only. No filesystem or network operations. */
export function FileTree({
  items,
  label,
  className,
  defaultExpanded = [],
  value,
  defaultValue = '',
  onValueChange,
}: FileTreeProps) {
  const slot = useSlot()

  const [active, set] = useValue(value, defaultValue, onValueChange)
  const [expanded, toggle] = useState(() => new Set(defaultExpanded))
  function render(nodes: readonly FileNode[]): ReactNode {
    return (
      <ul>
        {nodes.map((n) => {
          const open = expanded.has(n.id)
          return (
            <li key={n.id}>
              {n.children ? (
                <>
                  <button
                    type="button"
                    {...slot('file-tree-item', 'f1-plain f1-file')}
                    aria-expanded={open}
                    onClick={() =>
                      toggle((old) => {
                        const next = new Set(old)
                        if (open) next.delete(n.id)
                        else next.add(n.id)
                        return next
                      })
                    }
                  >
                    <ChevronRight aria-hidden />
                    <Folder aria-hidden />
                    {n.name}
                  </button>
                  {open && render(n.children)}
                </>
              ) : (
                <button
                  type="button"
                  {...slot('file-tree-item', 'f1-plain f1-file')}
                  aria-pressed={n.id === active}
                  onClick={() => set(n.id)}
                >
                  <FileText aria-hidden />
                  {n.name}
                  {n.badge && <Badge>{n.badge}</Badge>}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    )
  }
  return (
    <div role="group" aria-label={label} {...slot('file-tree', 'f1-tree', className)}>
      {render(items)}
    </div>
  )
}
