import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Badge, Button, EmptyState, LoadingState, SearchInput, StatCard } from './index'

describe('shared UI primitives', () => {
  it('prevents interaction while a button is loading', () => {
    const onClick = vi.fn()
    render(<Button variant="primary" loading onClick={onClick}>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    fireEvent.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders semantic badges and metric content', () => {
    render(<><Badge tone="success">Active</Badge><StatCard label="Roster" value="42" detail="Under contract" /></>)
    expect(screen.getByText('Active')).toHaveClass('ui-badge--success')
    expect(screen.getByText('42')).toBeInTheDocument()
    expect(screen.getByText('Under contract')).toBeInTheDocument()
  })

  it('supports controlled search and an optional clear action', () => {
    const onChange = vi.fn()
    const onClear = vi.fn()
    render(<SearchInput aria-label="Search roster" value="Alex" onChange={onChange} onClear={onClear} />)
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search roster' }), { target: { value: 'A' } })
    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(onChange).toHaveBeenCalled()
    expect(onClear).toHaveBeenCalledOnce()
  })

  it('provides labelled empty and loading states', () => {
    render(<><EmptyState title="No workers found" description="Try another search." /><LoadingState label="Loading roster" /></>)
    expect(screen.getByText('No workers found')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Loading roster')
  })
})
