import { ReactNode, useState, useMemo } from 'react'
import { clsx } from 'clsx'
import { LoadingState } from './Spinner'

// ── Types ────────────────────────────────────────────────────────────────────

export type SortDirection = 'asc' | 'desc' | null

export interface SortState {
  key: string
  direction: SortDirection
}

export interface ColumnDef<T> {
  /** Unique key — also used for sorting unless `sortKey` is given */
  key: string
  /** Column header label */
  header: string
  /**
   * Render the cell content. Receives the row and its index.
   * If omitted, falls back to `row[key]` rendered as text.
   */
  render?: (row: T, index: number) => ReactNode
  /** Enable client-side or server-side sort indicator for this column */
  sortable?: boolean
  /** Override the key used when sorting (defaults to `key`) */
  sortKey?: string
  /** Extra classes for <th> and <td> in this column */
  className?: string
  /** Text alignment */
  align?: 'left' | 'center' | 'right'
  /** Hide this column on small screens (mobile uses card layout instead, so this mainly matters for desktop-only extra columns) */
  hideOnMobile?: boolean
  /** Fixed width, e.g. 'w-32' */
  width?: string
}

interface TableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  /** Unique row key extractor */
  rowKey: (row: T) => string

  // Loading / empty
  loading?: boolean
  loadingLabel?: string
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: ReactNode
  emptyAction?: ReactNode

  // Sorting
  /** Current sort state. Omit for uncontrolled (client-side) sorting. */
  sort?: SortState
  /** Called when a sortable header is clicked. Required for server-side sorting. */
  onSortChange?: (sort: SortState) => void

  // Row selection
  selectable?: boolean
  selectedKeys?: Set<string>
  onSelectionChange?: (keys: Set<string>) => void
  /** Render extra bulk-action buttons in the selection toolbar */
  bulkActions?: (selectedKeys: Set<string>, clear: () => void) => ReactNode

  // Row interaction
  onRowClick?: (row: T) => void

  // Pagination
  page?: number
  totalPages?: number
  total?: number
  onPageChange?: (page: number) => void
  pageSizeLabel?: string // e.g. "users"
  /** Current page size — enables the "Rows per page" selector */
  limit?: number
  onLimitChange?: (limit: number) => void
  limitOptions?: number[]

  // Mobile card rendering — if provided, used instead of the default
  // stacked-column mobile layout
  renderMobileCard?: (row: T, index: number) => ReactNode

  className?: string
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function getValue<T>(row: T, key: string): unknown {
  return (row as unknown as Record<string, unknown>)[key]
}

function compareValues(a: unknown, b: unknown): number {
  if (a == null && b == null) return 0
  if (a == null) return -1
  if (b == null) return 1
  if (typeof a === 'number' && typeof b === 'number') return a - b
  if (typeof a === 'boolean' && typeof b === 'boolean') return Number(a) - Number(b)
  return String(a).localeCompare(String(b))
}

const alignClass: Record<NonNullable<ColumnDef<unknown>['align']>, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

/** Build a compact page-number list with ellipses, e.g. 1 … 4 5 6 … 12 */
function pageNumbers(current: number, total: number): (number | '…')[] {
  const delta = 1
  const range: (number | '…')[] = []
  const left = Math.max(2, current - delta)
  const right = Math.min(total - 1, current + delta)

  range.push(1)
  if (left > 2) range.push('…')
  for (let i = left; i <= right; i++) range.push(i)
  if (right < total - 1) range.push('…')
  if (total > 1) range.push(total)

  return range
}

function PageButton({ children, active, disabled, onClick, ariaLabel }: {
  children: ReactNode; active?: boolean; disabled?: boolean; onClick?: () => void; ariaLabel?: string
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={active ? 'page' : undefined}
      className={clsx(
        'w-8 h-8 flex items-center justify-center text-sm font-medium rounded-apple border transition-all duration-150',
        active
          ? 'bg-brand-600 border-brand-600 text-white shadow-sm'
          : 'bg-white dark:bg-zinc-800 border-separator dark:border-zinc-700 text-text-primary dark:text-white hover:bg-surface-grouped dark:hover:bg-zinc-700',
        disabled && 'opacity-40 cursor-not-allowed hover:bg-white dark:hover:bg-zinc-800',
      )}
    >
      {children}
    </button>
  )
}

// ── Sort icon ────────────────────────────────────────────────────────────────

function SortIcon({ direction }: { direction: SortDirection }) {
  return (
    <span className="inline-flex flex-col ml-1 -space-y-1 align-middle">
      <svg
        className={clsx('w-2.5 h-2.5 transition-colors', direction === 'asc' ? 'text-brand-600 dark:text-brand-400' : 'text-text-tertiary dark:text-zinc-600')}
        fill="currentColor" viewBox="0 0 20 20"
      >
        <path d="M10 5l5 6H5l5-6z" />
      </svg>
      <svg
        className={clsx('w-2.5 h-2.5 transition-colors', direction === 'desc' ? 'text-brand-600 dark:text-brand-400' : 'text-text-tertiary dark:text-zinc-600')}
        fill="currentColor" viewBox="0 0 20 20"
      >
        <path d="M10 15l-5-6h10l-5 6z" />
      </svg>
    </span>
  )
}

// ── Default empty state ─────────────────────────────────────────────────────

function DefaultEmptyIcon() {
  return (
    <svg className="w-10 h-10 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-6 4h6m-7 4h8a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v12a2 2 0 002 2zm0-16h6l4 4v10a2 2 0 01-2 2H7a2 2 0 01-2-2V5a2 2 0 012-2z" />
    </svg>
  )
}

// ── Checkbox ─────────────────────────────────────────────────────────────────

function Checkbox({ checked, indeterminate, onChange, ariaLabel }: {
  checked: boolean
  indeterminate?: boolean
  onChange: () => void
  ariaLabel?: string
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? 'mixed' : checked}
      aria-label={ariaLabel}
      onClick={(e) => { e.stopPropagation(); onChange() }}
      className={clsx(
        'w-4.5 h-4.5 rounded-[6px] border flex items-center justify-center transition-all duration-150 shrink-0 active:scale-90',
        checked || indeterminate
          ? 'bg-brand-600 border-brand-600 scale-100'
          : 'bg-white dark:bg-zinc-800 border-separator dark:border-zinc-600 hover:border-brand-400 hover:scale-105',
      )}
    >
      {indeterminate ? (
        <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
          <rect x="4" y="9" width="12" height="2" rx="1" />
        </svg>
      ) : checked ? (
        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ) : null}
    </button>
  )
}

// ── Main component ───────────────────────────────────────────────────────────

/**
 * Common dynamic table.
 *
 * - Columns are fully dynamic via `columns` (label + custom render per cell)
 * - Sorting: pass `sort` + `onSortChange` for server-side sorting, or omit
 *   both and the table will sort `data` client-side based on internal state
 * - Pagination: pass `page`, `totalPages`, `total`, `onPageChange`
 * - Row selection: pass `selectable` (+ optionally control via
 *   `selectedKeys`/`onSelectionChange`, otherwise managed internally)
 * - Loading / empty states are built in
 *
 * Mobile: by default renders a stacked card per row using the same
 * column definitions. Pass `renderMobileCard` to fully customise it.
 */
export function Table<T>({
  columns,
  data,
  rowKey,
  loading,
  loadingLabel = 'Loading…',
  emptyTitle = 'No results found.',
  emptyDescription,
  emptyIcon,
  emptyAction,
  sort: sortProp,
  onSortChange,
  selectable,
  selectedKeys: selectedKeysProp,
  onSelectionChange,
  bulkActions,
  onRowClick,
  page,
  totalPages,
  total,
  onPageChange,
  pageSizeLabel = 'items',
  limit,
  onLimitChange,
  limitOptions = [10, 15, 25, 50],
  renderMobileCard,
  className,
}: TableProps<T>) {
  // ── Internal sort state (used when component is uncontrolled) ──
  const [internalSort, setInternalSort] = useState<SortState>({ key: '', direction: null })
  const sort = sortProp ?? internalSort

  const handleSort = (col: ColumnDef<T>) => {
    if (!col.sortable) return
    const key = col.sortKey ?? col.key
    let direction: SortDirection = 'asc'
    if (sort.key === key) {
      direction = sort.direction === 'asc' ? 'desc' : sort.direction === 'desc' ? null : 'asc'
    }
    const next: SortState = { key: direction ? key : '', direction }
    if (onSortChange) onSortChange(next)
    else setInternalSort(next)
  }

  // ── Client-side sort fallback (only when uncontrolled) ──
  const displayData = useMemo(() => {
    if (onSortChange || !sort.key || !sort.direction) return data
    const copy = [...data]
    copy.sort((a, b) => {
      const cmp = compareValues(getValue(a, sort.key), getValue(b, sort.key))
      return sort.direction === 'asc' ? cmp : -cmp
    })
    return copy
  }, [data, sort, onSortChange])

  // ── Row selection ──
  const [internalSelected, setInternalSelected] = useState<Set<string>>(new Set())
  const selectedKeys = selectedKeysProp ?? internalSelected
  const setSelectedKeys = (keys: Set<string>) => {
    if (onSelectionChange) onSelectionChange(keys)
    else setInternalSelected(keys)
  }

  const allKeys = useMemo(() => displayData.map(rowKey), [displayData, rowKey])
  const allSelected = allKeys.length > 0 && allKeys.every(k => selectedKeys.has(k))
  const someSelected = allKeys.some(k => selectedKeys.has(k))

  const toggleAll = () => {
    if (allSelected) {
      const next = new Set(selectedKeys)
      allKeys.forEach(k => next.delete(k))
      setSelectedKeys(next)
    } else {
      const next = new Set(selectedKeys)
      allKeys.forEach(k => next.add(k))
      setSelectedKeys(next)
    }
  }

  const toggleRow = (key: string) => {
    const next = new Set(selectedKeys)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    setSelectedKeys(next)
  }

  const visibleColumns = columns

  return (
    <div className={className}>
      {/* Selection toolbar */}
      {selectable && (
        <div
          className={clsx(
            'sticky top-0 z-10 overflow-hidden transition-all duration-300 ease-out',
            someSelected ? 'max-h-16' : 'max-h-0',
          )}
        >
          <div className="flex items-center justify-between gap-3 px-5 py-2.5 bg-gradient-to-r from-brand-50 to-brand-100/60 dark:from-brand-900/30 dark:to-brand-900/10 border-b border-separator dark:border-zinc-800 text-sm animate-fade-in">
            <div className="flex items-center gap-2 min-w-0">
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-brand-600 text-white text-[11px] font-semibold tabular-nums shrink-0">
                {selectedKeys.size}
              </span>
              <span className="text-brand-700 dark:text-brand-400 font-medium truncate">
                selected
              </span>
              {total !== undefined && allKeys.length < total && allSelected && (
                <button
                  onClick={() => {/* hook left for "select all matching" wiring by caller */}}
                  className="text-xs text-brand-600 dark:text-brand-400 underline hover:no-underline whitespace-nowrap"
                >
                  Select all {total}
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {bulkActions?.(selectedKeys, () => setSelectedKeys(new Set()))}
              <button
                onClick={() => setSelectedKeys(new Set())}
                className="text-xs text-text-secondary dark:text-zinc-400 hover:text-text-primary dark:hover:text-white transition-colors whitespace-nowrap"
              >
                Clear selection
              </button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingState label={loadingLabel} />
      ) : displayData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-text-tertiary dark:text-zinc-500 px-4 text-center">
          {emptyIcon ?? <DefaultEmptyIcon />}
          <p className="text-sm font-medium">{emptyTitle}</p>
          {emptyDescription && <p className="text-xs mt-1">{emptyDescription}</p>}
          {emptyAction && <div className="mt-3">{emptyAction}</div>}
        </div>
      ) : (
        <>
          {/* ── Desktop table ── */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-separator dark:border-zinc-800">
                  {selectable && (
                    <th className="px-5 py-3.5 w-10">
                      <Checkbox
                        checked={allSelected}
                        indeterminate={someSelected && !allSelected}
                        onChange={toggleAll}
                        ariaLabel="Select all rows"
                      />
                    </th>
                  )}
                  {visibleColumns.map(col => {
                    const sortKey = col.sortKey ?? col.key
                    const isSorted = sort.key === sortKey
                    return (
                      <th
                        key={col.key}
                        className={clsx(
                          'px-5 py-3.5 text-xs font-medium text-text-tertiary dark:text-zinc-500 uppercase tracking-wider whitespace-nowrap',
                          alignClass[col.align ?? 'left'],
                          col.sortable && 'cursor-pointer select-none hover:text-text-primary dark:hover:text-white transition-colors',
                          col.width,
                          col.className,
                        )}
                        onClick={() => handleSort(col)}
                        aria-sort={isSorted ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                      >
                        <span className="inline-flex items-center">
                          {col.header}
                          {col.sortable && <SortIcon direction={isSorted ? sort.direction : null} />}
                        </span>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-separator dark:divide-zinc-800">
                {displayData.map((row, i) => {
                  const key = rowKey(row)
                  const checked = selectedKeys.has(key)
                  return (
                    <tr
                      key={key}
                      onClick={() => onRowClick?.(row)}
                      className={clsx(
                        'transition-colors',
                        onRowClick && 'cursor-pointer',
                        checked
                          ? 'bg-brand-50/60 dark:bg-brand-900/10'
                          : 'hover:bg-surface-elevated/40 dark:hover:bg-zinc-800/20',
                      )}
                    >
                      {selectable && (
                        <td className="px-5 py-3.5" onClick={e => e.stopPropagation()}>
                          <Checkbox checked={checked} onChange={() => toggleRow(key)} ariaLabel={`Select row ${i + 1}`} />
                        </td>
                      )}
                      {visibleColumns.map(col => (
                        <td
                          key={col.key}
                          className={clsx('px-5 py-3.5', alignClass[col.align ?? 'left'], col.className)}
                        >
                          {col.render ? col.render(row, i) : String(getValue(row, col.key) ?? '—')}
                        </td>
                      ))}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* ── Mobile cards ── */}
          <div className="sm:hidden divide-y divide-separator dark:divide-zinc-800">
            {displayData.map((row, i) => {
              const key = rowKey(row)
              const checked = selectedKeys.has(key)

              if (renderMobileCard) {
                return (
                  <div
                    key={key}
                    onClick={() => onRowClick?.(row)}
                    className={clsx('p-4', onRowClick && 'cursor-pointer', checked && 'bg-brand-50/60 dark:bg-brand-900/10')}
                  >
                    <div className="flex items-start gap-3">
                      {selectable && (
                        <div className="pt-0.5" onClick={e => e.stopPropagation()}>
                          <Checkbox checked={checked} onChange={() => toggleRow(key)} ariaLabel={`Select row ${i + 1}`} />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">{renderMobileCard(row, i)}</div>
                    </div>
                  </div>
                )
              }

              // Default stacked layout: first column as title, rest as label/value rows
              const [first, ...rest] = visibleColumns
              return (
                <div
                  key={key}
                  onClick={() => onRowClick?.(row)}
                  className={clsx('p-4 space-y-2', onRowClick && 'cursor-pointer', checked && 'bg-brand-50/60 dark:bg-brand-900/10')}
                >
                  <div className="flex items-start gap-3">
                    {selectable && (
                      <div className="pt-0.5" onClick={e => e.stopPropagation()}>
                        <Checkbox checked={checked} onChange={() => toggleRow(key)} ariaLabel={`Select row ${i + 1}`} />
                      </div>
                    )}
                    <div className="flex-1 min-w-0 text-sm font-medium text-text-primary dark:text-white">
                      {first.render ? first.render(row, i) : String(getValue(row, first.key) ?? '—')}
                    </div>
                  </div>
                  {rest.length > 0 && (
                    <div className="flex flex-wrap gap-x-4 gap-y-1 pl-0">
                      {rest.map(col => (
                        <div key={col.key} className="text-xs text-text-secondary dark:text-zinc-400 flex items-center gap-1">
                          <span className="text-text-tertiary dark:text-zinc-500">{col.header}:</span>
                          {col.render ? col.render(row, i) : String(getValue(row, col.key) ?? '—')}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* ── Pagination ── */}
      {!loading && displayData.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-5 py-3.5 border-t border-separator dark:border-zinc-800">
          {/* Rows per page */}
          <div className="flex items-center gap-4 text-xs text-text-tertiary dark:text-zinc-500 order-2 sm:order-1">
            {onLimitChange && limit !== undefined && (
              <label className="flex items-center gap-2">
                <span>Rows per page</span>
                <span className="relative inline-flex items-center">
                  <select
                    value={limit}
                    onChange={e => onLimitChange(Number(e.target.value))}
                    className="appearance-none h-7 pl-2 pr-6 rounded-apple border border-separator dark:border-zinc-700 bg-white dark:bg-zinc-800 text-text-primary dark:text-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
                  >
                    {limitOptions.map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                  <svg className="absolute right-1.5 w-3 h-3 pointer-events-none text-text-tertiary dark:text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                  </svg>
                </span>
              </label>
            )}
            {total !== undefined && page !== undefined && limit !== undefined && (
              <span className="whitespace-nowrap">
                Showing {Math.min((page - 1) * limit + 1, total)}–{Math.min(page * limit, total)} of {total} {pageSizeLabel}
              </span>
            )}
            {total !== undefined && (page === undefined || limit === undefined) && (
              <span className="whitespace-nowrap">{total} {pageSizeLabel}</span>
            )}
          </div>

          {/* Page navigation */}
          {totalPages !== undefined && totalPages > 1 && (
            <div className="flex items-center gap-3 order-1 sm:order-2">
              <span className="text-xs text-text-tertiary dark:text-zinc-500 whitespace-nowrap hidden sm:inline">
                Page {page} of {totalPages}
              </span>
              <div className="flex items-center gap-1">
                <PageButton disabled={!page || page <= 1} onClick={() => onPageChange?.(1)} ariaLabel="First page">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 19l-7-7 7-7M11 19l-7-7 7-7"/>
                  </svg>
                </PageButton>
                <PageButton disabled={!page || page <= 1} onClick={() => onPageChange?.((page ?? 1) - 1)} ariaLabel="Previous page">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7"/>
                  </svg>
                </PageButton>

                {pageNumbers(page ?? 1, totalPages).map((p, idx) =>
                  p === '…' ? (
                    <span key={`ellipsis-${idx}`} className="w-8 h-8 flex items-center justify-center text-xs text-text-tertiary dark:text-zinc-500">…</span>
                  ) : (
                    <PageButton
                      key={p}
                      active={p === page}
                      onClick={() => onPageChange?.(p)}
                      ariaLabel={`Page ${p}`}
                    >
                      {p}
                    </PageButton>
                  )
                )}

                <PageButton disabled={!page || page >= totalPages} onClick={() => onPageChange?.((page ?? 1) + 1)} ariaLabel="Next page">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                  </svg>
                </PageButton>
                <PageButton disabled={!page || page >= totalPages} onClick={() => onPageChange?.(totalPages)} ariaLabel="Last page">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 5l7 7-7 7M13 5l7 7-7 7"/>
                  </svg>
                </PageButton>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
