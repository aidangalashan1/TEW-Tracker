import { useId, useState } from 'react'
import { createPortal } from 'react-dom'
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, CSSProperties, SelectHTMLAttributes, TextareaHTMLAttributes, KeyboardEvent, MouseEvent as ReactMouseEvent } from 'react'

export type UIStatus = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'


export interface DialogProps {
  title: ReactNode
  children: ReactNode
  onClose: () => void
  footer?: ReactNode
  maxWidth?: CSSProperties['maxWidth']
  bodyStyle?: CSSProperties
  className?: string
}

/**
 * Shared shell for the application's established modal treatment.
 * Deliberately reuses the legacy modal class names so adopting the shell
 * does not impose a new appearance on existing feature dialogs.
 */
export function Dialog({ title, children, onClose, footer, maxWidth, bodyStyle, className = '' }: DialogProps) {
  const titleId = useId()
  const handleBackdropClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    event.stopPropagation()
    onClose()
  }

  return createPortal(
    <div className="modal-overlay" onClick={handleBackdropClick}>
      <div
        className={'modal' + (className ? ' ' + className : '')}
        style={maxWidth ? { maxWidth } : undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={event => event.stopPropagation()}
      >
        <div className="modal-header">
          <span className="modal-title" id={titleId}>{title}</span>
          <button className="modal-close" type="button" aria-label="Close dialog" onClick={onClose}>×</button>
        </div>
        <div className="modal-body" style={bodyStyle}>{children}</div>
        {footer}
      </div>
    </div>,
    document.body,
  )
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  loading?: boolean
  leading?: ReactNode
  trailing?: ReactNode
}

export function Button({ variant = 'secondary', size = 'md', loading = false, leading, trailing, disabled, type = 'button', className = '', children, ...props }: ButtonProps) {
  return (
    <button className={'ui-button ui-button--' + variant + ' ui-button--' + size + (className ? ' ' + className : '')}
      type={type} disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
      {loading ? <span className="ui-spinner" aria-hidden="true" /> : leading}
      <span>{children}</span>
      {!loading && trailing}
    </button>
  )
}

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  size?: 'sm' | 'md'
}

export function IconButton({ label, size = 'md', className = '', children, ...props }: IconButtonProps) {
  return <button type="button" className={'ui-icon-button ui-icon-button--' + size + (className ? ' ' + className : '')}
    aria-label={label} title={label} {...props}>{children}</button>
}

export function Badge({ children, tone = 'neutral', className = '' }: { children: ReactNode; tone?: UIStatus; className?: string }) {
  return <span className={'ui-badge ui-badge--' + tone + (className ? ' ' + className : '')}>{children}</span>
}

export function Card({ children, padding = 'md', className = '', style, as: Element = 'div' }: {
  children: ReactNode; padding?: 'none' | 'sm' | 'md'; className?: string; style?: CSSProperties; as?: 'div' | 'article' | 'section'
}) {
  return <Element className={'ui-card ui-card--padding-' + padding + (className ? ' ' + className : '')} style={style}>{children}</Element>
}

export function PageHeader({ title, description, eyebrow, actions, className = '' }: {
  title: ReactNode; description?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode; className?: string
}) {
  return (
    <header className={'ui-page-header' + (className ? ' ' + className : '')}>
      <div className="ui-page-header__copy">
        {eyebrow && <div className="ui-eyebrow">{eyebrow}</div>}
        <h1 className="ui-page-header__title">{title}</h1>
        {description && <p className="ui-page-header__description">{description}</p>}
      </div>
      {actions && <div className="ui-page-header__actions">{actions}</div>}
    </header>
  )
}

export function Section({ title, description, actions, children, className = '' }: {
  title?: ReactNode; description?: ReactNode; actions?: ReactNode; children: ReactNode; className?: string
}) {
  return (
    <section className={'ui-section' + (className ? ' ' + className : '')}>
      {(title || description || actions) && <div className="ui-section__header">
        <div className="ui-section__copy">
          {title && <h2 className="ui-section__title">{title}</h2>}
          {description && <p className="ui-section__description">{description}</p>}
        </div>
        {actions && <div className="ui-section__actions">{actions}</div>}
      </div>}
      {children}
    </section>
  )
}

export function StatCard({ label, value, detail, tone = 'neutral', className = '' }: {
  label: ReactNode; value: ReactNode; detail?: ReactNode; tone?: UIStatus; className?: string
}) {
  return <div className={'ui-stat-card ui-stat-card--' + tone + (className ? ' ' + className : '')}>
    <div className="ui-stat-card__label">{label}</div>
    <div className="ui-stat-card__value">{value}</div>
    {detail && <div className="ui-stat-card__detail">{detail}</div>}
  </div>
}

export function EmptyState({ title, description, action, icon, className = '' }: {
  title: ReactNode; description?: ReactNode; action?: ReactNode; icon?: ReactNode; className?: string
}) {
  return <div className={'ui-empty-state' + (className ? ' ' + className : '')}>
    {icon && <div className="ui-empty-state__icon" aria-hidden="true">{icon}</div>}
    <h3 className="ui-empty-state__title">{title}</h3>
    {description && <p className="ui-empty-state__description">{description}</p>}
    {action && <div className="ui-empty-state__action">{action}</div>}
  </div>
}

export function LoadingState({ label = 'Loading…', compact = false }: { label?: string; compact?: boolean }) {
  return <div className={'ui-loading-state' + (compact ? ' ui-loading-state--compact' : '')} role="status">
    <span className="ui-spinner" aria-hidden="true" /><span>{label}</span>
  </div>
}

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> { onClear?: () => void }

export function SearchInput({ onClear, value, className = '', placeholder = 'Search…', ...props }: SearchInputProps) {
  const hasValue = String(value ?? '').length > 0
  return <div className={'ui-search-input' + (className ? ' ' + className : '')}>
    <span className="ui-search-input__icon" aria-hidden="true">⌕</span>
    <input type="search" value={value} placeholder={placeholder} {...props} />
    {hasValue && onClear && <button type="button" className="ui-search-input__clear" onClick={onClear} aria-label="Clear search">×</button>}
  </div>
}

export function Divider({ className = '' }: { className?: string }) {
  return <hr className={'ui-divider' + (className ? ' ' + className : '')} />
}


export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export function Select({ options, placeholder, className = '', ...props }: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> & {
  options: SelectOption[]
  placeholder?: string
}) {
  return <select className={'ui-select' + (className ? ' ' + className : '')} {...props}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map(option => <option key={option.value} value={option.value} disabled={option.disabled}>{option.label}</option>)}
  </select>
}

export function Textarea({ className = '', ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={'ui-textarea' + (className ? ' ' + className : '')} {...props} />
}

export function FormField({ label, htmlFor, hint, error, required, children, className = '' }: {
  label: ReactNode
  htmlFor?: string
  hint?: ReactNode
  error?: ReactNode
  required?: boolean
  children: ReactNode
  className?: string
}) {
  return <div className={'ui-form-field' + (error ? ' ui-form-field--error' : '') + (className ? ' ' + className : '')}>
    <label className="ui-form-field__label" htmlFor={htmlFor}>{label}{required && <span aria-hidden="true"> *</span>}</label>
    {children}
    {error ? <div className="ui-form-field__error" role="alert">{error}</div> : hint && <div className="ui-form-field__hint">{hint}</div>}
  </div>
}

export function Checkbox({ label, description, className = '', ...props }: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode
  description?: ReactNode
}) {
  return <label className={'ui-checkbox' + (className ? ' ' + className : '')}>
    <input type="checkbox" {...props} />
    <span className="ui-checkbox__copy">
      <span className="ui-checkbox__label">{label}</span>
      {description && <span className="ui-checkbox__description">{description}</span>}
    </span>
  </label>
}

export function Toggle({ checked, onChange, label, description, disabled, className = '', name }: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
  className?: string
  name?: string
}) {
  const labelId = useId()
  return <div className={'ui-toggle' + (className ? ' ' + className : '')}>
    <span className="ui-toggle__copy">
      <span className="ui-toggle__label" id={labelId}>{label}</span>
      {description && <span className="ui-toggle__description">{description}</span>}
    </span>
    <button type="button" role="switch" aria-checked={checked} aria-labelledby={labelId}
      name={name} disabled={disabled} className="ui-toggle__switch" onClick={() => onChange(!checked)}>
      <span className="ui-toggle__thumb" />
    </button>
  </div>
}

export interface TabItem {
  id: string
  label: ReactNode
  content: ReactNode
  disabled?: boolean
}

export function Tabs({ tabs, value, onChange, ariaLabel = 'Tabs', className = '' }: {
  tabs: TabItem[]
  value: string
  onChange: (value: string) => void
  ariaLabel?: string
  className?: string
}) {
  const idPrefix = useId()
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    const enabled = tabs.filter(tab => !tab.disabled)
    if (!enabled.length) return
    event.preventDefault()
    const currentIndex = enabled.findIndex(tab => tab.id === value)
    const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? enabled.length - 1
      : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length
    onChange(enabled[nextIndex].id)
    const target = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'))
      .find(button => button.dataset.tabId === enabled[nextIndex].id)
    target?.focus()
  }
  const activeTab = tabs.find(tab => tab.id === value)
  return <div className={'ui-tabs' + (className ? ' ' + className : '')}>
    <div className="ui-tabs__list" role="tablist" aria-label={ariaLabel} onKeyDown={handleKeyDown}>
      {tabs.map(tab => <button key={tab.id} type="button" role="tab" data-tab-id={tab.id}
        id={idPrefix + '-tab-' + tab.id} aria-controls={idPrefix + '-panel-' + tab.id} aria-selected={value === tab.id}
        tabIndex={value === tab.id ? 0 : -1} disabled={tab.disabled}
        className={'ui-tabs__tab' + (value === tab.id ? ' is-active' : '')}
        onClick={() => onChange(tab.id)}>{tab.label}</button>)}
    </div>
    {activeTab && <div role="tabpanel" id={idPrefix + '-panel-' + activeTab.id} aria-labelledby={idPrefix + '-tab-' + activeTab.id}
      className="ui-tabs__panel">{activeTab.content}</div>}
  </div>
}

export function Toolbar({ children, className = '', as: Element = 'div' }: {
  children: ReactNode
  className?: string
  as?: 'div' | 'section' | 'nav'
}) {
  return <Element className={'ui-toolbar' + (className ? ' ' + className : '')}>{children}</Element>
}


export interface DataTableColumn<T> {
  key: string
  header: ReactNode
  render: (row: T) => ReactNode
  sortValue?: (row: T) => string | number | null | undefined
  align?: 'left' | 'center' | 'right'
  width?: string
}

export function DataTable<T>({ rows, columns, getRowKey, emptyLabel = 'No records to display', caption, className = '' }: {
  rows: T[]
  columns: DataTableColumn<T>[]
  getRowKey: (row: T) => string | number
  emptyLabel?: ReactNode
  caption?: string
  className?: string
}) {
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null)
  const sortedRows = sort ? [...rows].sort((a, b) => {
    const column = columns.find(item => item.key === sort.key)
    if (!column?.sortValue) return 0
    const left = column.sortValue(a)
    const right = column.sortValue(b)
    if (left == null && right == null) return 0
    if (left == null) return 1
    if (right == null) return -1
    const comparison = typeof left === 'number' && typeof right === 'number'
      ? left - right
      : String(left).localeCompare(String(right), undefined, { numeric: true, sensitivity: 'base' })
    return sort.direction === 'asc' ? comparison : -comparison
  }) : rows
  const toggleSort = (column: DataTableColumn<T>) => {
    if (!column.sortValue) return
    setSort(current => current?.key === column.key
      ? { key: column.key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      : { key: column.key, direction: 'asc' })
  }
  return <div className={'ui-data-table-wrap' + (className ? ' ' + className : '')}>
    <table className="ui-data-table">
      {caption && <caption className="ui-data-table__caption">{caption}</caption>}
      <thead><tr>{columns.map(column => {
        const active = sort?.key === column.key
        const ariaSort = active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'
        return <th key={column.key} scope="col" aria-sort={column.sortValue ? ariaSort : undefined}
          style={{ width: column.width, textAlign: column.align || 'left' }}>
          {column.sortValue
            ? <button type="button" className="ui-data-table__sort" onClick={() => toggleSort(column)}>
                {column.header}<span aria-hidden="true">{active ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ' ↕'}</span>
              </button>
            : column.header}
        </th>
      })}</tr></thead>
      <tbody>
        {sortedRows.length === 0
          ? <tr><td className="ui-data-table__empty" colSpan={Math.max(columns.length, 1)}>{emptyLabel}</td></tr>
          : sortedRows.map(row => <tr key={getRowKey(row)}>
              {columns.map(column => <td key={column.key} style={{ textAlign: column.align || 'left' }}>{column.render(row)}</td>)}
            </tr>)}
      </tbody>
    </table>
  </div>
}


export function Page({ children, className = '', spacing = 'normal' }: {
  children: ReactNode
  className?: string
  spacing?: 'compact' | 'normal' | 'relaxed'
}) {
  return <div className={'ui-page ui-page--' + spacing + (className ? ' ' + className : '')}>{children}</div>
}

export function Grid({ children, columns, minColumnWidth = '180px', gap = 'md', className = '' }: {
  children: ReactNode
  columns?: number
  minColumnWidth?: string
  gap?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const style: CSSProperties = {
    gridTemplateColumns: columns ? 'repeat(' + columns + ', minmax(0, 1fr))' : 'repeat(auto-fit, minmax(min(100%, ' + minColumnWidth + '), 1fr))',
  }
  return <div className={'ui-grid ui-grid--gap-' + gap + (className ? ' ' + className : '')} style={style}>{children}</div>
}

export function Stack({ children, gap = 'md', direction = 'vertical', className = '', align }: {
  children: ReactNode
  gap?: 'sm' | 'md' | 'lg'
  direction?: 'vertical' | 'horizontal'
  className?: string
  align?: 'start' | 'center' | 'end' | 'stretch'
}) {
  return <div className={'ui-stack ui-stack--' + direction + ' ui-stack--gap-' + gap + (className ? ' ' + className : '')}
    style={align ? { alignItems: align } : undefined}>{children}</div>
}

/**
 * Shared identity/hero panel used at the top of entity detail pages.
 * The default measurements match the established profile header treatment;
 * callers may override them for entity-specific layouts.
 */
export function EntityHeader({ children, className = '', style }: {
  children: ReactNode
  className?: string
  style?: CSSProperties
}) {
  return <header className={'ui-entity-header' + (className ? ' ' + className : '')} style={style}>{children}</header>
}

/** Reusable content panel matching the established entity-detail section surface. */
export function EntityPanel({ children, className = '', style, as: Element = 'div' }: {
  children: ReactNode
  className?: string
  style?: CSSProperties
  as?: 'div' | 'section' | 'article'
}) {
  return <Element className={'ui-entity-panel' + (className ? ' ' + className : '')} style={style}>{children}</Element>
}

export interface PageScaffoldProps {
  /** Optional page-level heading, tabs or other top-of-page content. */
  header?: ReactNode
  /** Optional primary controls row, typically filters and page actions. */
  toolbar?: ReactNode
  children: ReactNode
  className?: string
  contentClassName?: string
  contentStyle?: CSSProperties
  /** Controls the content region only; header and toolbar remain in normal flow. */
  overflow?: 'auto' | 'hidden' | 'visible'
}

/**
 * Page-level composition shell for feature screens.
 * It standardises the flex/scroll contract without imposing a new visual
 * treatment on legacy pages; callers continue to own their spacing and skin.
 */
export function PageScaffold({
  header, toolbar, children, className = '', contentClassName = '',
  contentStyle, overflow = 'auto',
}: PageScaffoldProps) {
  return (
    <div className={'ui-page-scaffold' + (className ? ' ' + className : '')}>
      {header && <div className="ui-page-scaffold__header">{header}</div>}
      {toolbar && <div className="ui-page-scaffold__toolbar">{toolbar}</div>}
      <div className={'ui-page-scaffold__content' + (contentClassName ? ' ' + contentClassName : '')}
        style={{ overflow, ...contentStyle }}>
        {children}
      </div>
    </div>
  )
}

/** Shared semantic wrapper for page-level search, filters, counts and actions. */
export function FilterBar({ children, className = '', as: Element = 'div' }: {
  children: ReactNode
  className?: string
  as?: 'div' | 'section' | 'form'
}) {
  return <Element className={'filter-bar ui-filter-bar' + (className ? ' ' + className : '')}>{children}</Element>
}
