'use client'
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from 'react'
import {
  createPart,
  useLiquidGlass,
  useSlot,
  useLabels,
  useValue,
  clamp,
  Slot,
  type Selection,
} from '../runtime.js'
import { IconButton } from './icon-button.js'
import { ChevronLeft, ChevronRight, More } from '../icons.js'

type Preset = Selection<number> & { total: number; compact?: boolean; children?: never }
export type PaginationProps = Omit<HTMLAttributes<HTMLElement>, 'defaultValue'> & { label?: string } & (
    Preset | { children: ReactNode }
  )

export const Pagination = forwardRef<HTMLElement, PaginationProps>(function Pagination(
  { label, className, ...props },
  ref,
) {
  const slot = useSlot()
  const t = useLabels()
  const root = {
    ref,
    'aria-label': label ?? t('分页', 'Pagination'),
    ...slot('pagination', 'f1-pagination', className),
  }
  if (!('total' in props)) return <nav {...root} {...props} />
  const { total, compact, value, defaultValue, onValueChange, ...rest } = props
  return (
    <nav {...root} {...rest}>
      <PageButtons
        total={total}
        compact={compact}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
      />
    </nav>
  )
})

export const PaginationContent = /* @__PURE__ */ createPart(
  'ul',
  'pagination-content',
  'f1-pagination-content',
)
export const PaginationItem = /* @__PURE__ */ createPart('li', 'pagination-item')
export type PaginationLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  asChild?: boolean
  isActive?: boolean
}
export const PaginationLink = forwardRef<HTMLAnchorElement, PaginationLinkProps>(function PaginationLink(
  { asChild, isActive, className, ...props },
  ref,
) {
  const slot = useSlot()
  const Root = asChild ? Slot : 'a'
  return (
    <Root
      {...slot('pagination-link', 'f1-plain f1-page f1-skew', className)}
      ref={useLiquidGlass(ref, 'tint')}
      aria-current={isActive ? 'page' : undefined}
      {...props}
    />
  )
})
export const PaginationPrevious = forwardRef<HTMLAnchorElement, PaginationLinkProps>(
  function PaginationPrevious({ children, ...props }, ref) {
    const t = useLabels()
    return (
      <PaginationLink
        data-slot="pagination-previous"
        ref={ref}
        aria-label={t('上一页', 'Previous page')}
        {...props}
      >
        {children ?? <ChevronLeft aria-hidden />}
      </PaginationLink>
    )
  },
)
export const PaginationNext = forwardRef<HTMLAnchorElement, PaginationLinkProps>(function PaginationNext(
  { children, ...props },
  ref,
) {
  const t = useLabels()
  return (
    <PaginationLink
      data-slot="pagination-next"
      ref={ref}
      aria-label={t('下一页', 'Next page')}
      {...props}
    >
      {children ?? <ChevronRight aria-hidden />}
    </PaginationLink>
  )
})
export function PaginationEllipsis(props: React.ComponentPropsWithoutRef<typeof More>) {
  return <More aria-hidden data-slot="pagination-ellipsis" {...props} />
}

function PageNumber(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  const slot = useSlot()
  return (
    <button
      ref={useLiquidGlass<HTMLButtonElement>(undefined, 'tint')}
      type="button"
      {...slot('pagination-button', 'f1-plain f1-page f1-skew')}
      {...props}
    />
  )
}
function PageButtons({ total, value, defaultValue = 1, onValueChange, compact }: Preset) {
  const [selected, set] = useValue(value, defaultValue, onValueChange)
  const t = useLabels()
  const last = Math.max(1, Math.trunc(total))
  const page = clamp(Math.trunc(selected), 1, last)
  const pages =
    last <= 7
      ? Array.from({ length: last }, (_, i) => i + 1)
      : [1, ...Array.from({ length: 3 }, (_, i) => clamp(page - 1, 2, last - 3) + i), last]
  return (
    <>
      <IconButton
        label={t('上一页', 'Previous page')}
        variant="ghost"
        size="sm"
        disabled={page === 1}
        onClick={() => set(page - 1)}
      >
        <ChevronLeft />
      </IconButton>
      {compact ? (
        <span>
          {page} / {last}
        </span>
      ) : (
        pages.map((n, i) => (
          <span key={n}>
            {i > 0 && pages[i - 1] + 1 < n && <PaginationEllipsis />}
            <PageNumber
              aria-label={t('第 ' + n + ' 页', 'Page ' + n)}
              aria-current={page === n ? 'page' : undefined}
              onClick={() => set(n)}
            >
              {n}
            </PageNumber>
          </span>
        ))
      )}
      <IconButton
        label={t('下一页', 'Next page')}
        variant="ghost"
        size="sm"
        disabled={page === last}
        onClick={() => set(page + 1)}
      >
        <ChevronRight />
      </IconButton>
    </>
  )
}
