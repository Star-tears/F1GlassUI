'use client'
import { createPart, useSlot, useLabels, useValue } from '../runtime.js'
import { forwardRef, type TableHTMLAttributes, type ReactNode, useMemo, type Key, type Ref } from 'react'
import { ArrowUp, ArrowDown, ArrowUpDown } from '../icons.js'

export interface TableColumn<T> {
  key: string
  header: ReactNode
  cell: (row: T, index: number) => ReactNode
  sortBy?: (row: T) => string | number
  align?: 'left' | 'center' | 'right'
}
export type SortOrder = { key: string; direction: 'ascending' | 'descending' }
export interface DataTableProps<T> {
  columns: readonly TableColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T) => Key
  label: string
  sort?: SortOrder
  defaultSort?: SortOrder
  onSortChange?: (sort: SortOrder) => void
  empty?: ReactNode
  className?: string
}
export interface TableRootProps extends TableHTMLAttributes<HTMLTableElement> {
  label?: string
  wrapperClassName?: string
}
export type TableProps<T = unknown> = DataTableProps<T> | TableRootProps

export const TableHeader = /* @__PURE__ */ createPart('thead', 'table-header')
export const TableBody = /* @__PURE__ */ createPart('tbody', 'table-body')
export const TableFooter = /* @__PURE__ */ createPart('tfoot', 'table-footer')
export const TableRow = /* @__PURE__ */ createPart('tr', 'table-row')
export const TableHead = /* @__PURE__ */ createPart('th', 'table-head')
export const TableCell = /* @__PURE__ */ createPart('td', 'table-cell')
export const TableCaption = /* @__PURE__ */ createPart('caption', 'table-caption')

const TableRoot = forwardRef<HTMLTableElement, TableRootProps>(function TableRoot(
  { label, wrapperClassName, className, ...props },
  ref,
) {
  const slot = useSlot()
  const name = label ?? props['aria-label']
  return (
    <div
      {...slot('table-container', 'f1-table-wrap', wrapperClassName)}
      tabIndex={name ? 0 : undefined}
      role={name ? 'region' : undefined}
      aria-label={name}
    >
      <table ref={ref} {...slot('table', 'f1-table', className)} aria-label={name} {...props} />
    </div>
  )
})

// Keep the row type inferred from rows when using the sortable preset.
export const Table = forwardRef(function Table<T>(props: TableProps<T>, ref: Ref<HTMLTableElement>) {
  if ('columns' in props) return <DataTable {...props} tableRef={ref} />
  return <TableRoot {...props} ref={ref} />
}) as <T = unknown>(props: TableProps<T> & { ref?: Ref<HTMLTableElement> }) => React.JSX.Element

function DataTable<T>({
  tableRef,
  columns,
  rows,
  rowKey,
  label,
  sort,
  defaultSort,
  onSortChange,
  empty,
  className,
}: DataTableProps<T> & { tableRef: Ref<HTMLTableElement> }) {
  const slot = useSlot()

  const t = useLabels()
  const [order, setOrder] = useValue<SortOrder | undefined>(sort, defaultSort, (v) => {
    if (v) onSortChange?.(v)
  })
  const sorted = useMemo(() => {
    const get = columns.find((c) => order?.key === c.key)?.sortBy
    if (!get) return rows
    return [...rows].sort((a, b) => {
      const left = get(a),
        right = get(b)
      const diff =
        typeof left === 'number' && typeof right === 'number'
          ? left - right
          : String(left).localeCompare(String(right), 'en', { numeric: true })
      return order?.direction === 'descending' ? -diff : diff
    })
  }, [rows, columns, order])
  return (
    <TableRoot wrapperClassName={className} label={label} ref={tableRef}>
      <TableHeader>
        <TableRow>
          {columns.map((c) => {
            const direction = c.key === order?.key ? order.direction : undefined
            const Icon =
              direction === 'ascending' ? ArrowUp : direction === 'descending' ? ArrowDown : ArrowUpDown
            return (
              <TableHead key={c.key} scope="col" aria-sort={direction} style={{ textAlign: c.align }}>
                {c.sortBy ? (
                  <button
                    type="button"
                    {...slot('button', 'f1-plain')}
                    onClick={() =>
                      setOrder({
                        key: c.key,
                        direction: direction === 'ascending' ? 'descending' : 'ascending',
                      })
                    }
                  >
                    {c.header}
                    <Icon aria-hidden />
                  </button>
                ) : (
                  c.header
                )}
              </TableHead>
            )
          })}
        </TableRow>
      </TableHeader>
      <TableBody>
        {sorted.length ? (
          sorted.map((row, i) => (
            <TableRow key={rowKey(row)}>
              {columns.map((c) => (
                <TableCell key={c.key} style={{ textAlign: c.align }}>
                  {c.cell(row, i)}
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={columns.length}>{empty ?? t('暂无数据', 'No data')}</TableCell>
          </TableRow>
        )}
      </TableBody>
    </TableRoot>
  )
}
