import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

export type UIStatus = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md'
  loading?: boolean
  leading?: ReactNode
  trailing?: ReactNode
}

export function Button({ variant = 'secondary', size = 'md', loading = false, leading, trailing, disabled, className = '', children, ...props }: ButtonProps) {
  return (
    <button className={'ui-button ui-button--' + variant + ' ui-button--' + size + (className ? ' ' + className : '')}
      disabled={disabled || loading} aria-busy={loading || undefined} {...props}>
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

export function Card({ children, padding = 'md', className = '', as: Element = 'div' }: {
  children: ReactNode; padding?: 'none' | 'sm' | 'md'; className?: string; as?: 'div' | 'article' | 'section'
}) {
  return <Element className={'ui-card ui-card--padding-' + padding + (className ? ' ' + className : '')}>{children}</Element>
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
