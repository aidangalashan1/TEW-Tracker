import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Badge, Button, Checkbox, DataTable, Dialog, EmptyState, FormField, Grid, LoadingState, Page, SearchInput, Select, Stack, StatCard, Tabs, Toggle, PageScaffold, FilterBar, EntityHeader, EntityPanel } from './index'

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


describe('shared UI form and navigation controls', () => {
  it('renders select options and form validation messaging', () => {
    render(<>
      <label htmlFor="promotion">Promotion</label>
      <Select id="promotion" aria-label="Promotion" value="one" onChange={() => undefined}
        options={[{ value: 'one', label: 'Promotion One' }, { value: 'two', label: 'Promotion Two' }]} />
      <FormField label="Promotion name" htmlFor="promotion-name" error="A name is required">
        <input id="promotion-name" />
      </FormField>
    </>)
    expect(screen.getByRole('combobox', { name: 'Promotion' })).toHaveValue('one')
    expect(screen.getByRole('alert')).toHaveTextContent('A name is required')
  })

  it('exposes checkbox and toggle state accessibly', () => {
    const onChange = vi.fn()
    render(<>
      <Checkbox label="Include inactive workers" defaultChecked />
      <Toggle label="Show details" checked={false} onChange={onChange} />
    </>)
    expect(screen.getByRole('checkbox', { name: 'Include inactive workers' })).toBeChecked()
    const toggle = screen.getByRole('switch', { name: 'Show details' })
    fireEvent.click(toggle)
    expect(onChange).toHaveBeenCalledWith(true)
  })

  it('supports controlled tabs and arrow-key navigation', () => {
    const onChange = vi.fn()
    render(<Tabs value="roster" onChange={onChange} ariaLabel="Workspace sections" tabs={[
      { id: 'roster', label: 'Roster', content: 'Roster content' },
      { id: 'titles', label: 'Titles', content: 'Title content' },
      { id: 'disabled', label: 'Disabled', content: 'Hidden', disabled: true },
    ]} />)
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Roster content')
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Roster' }), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('titles')
  })
})


describe('shared data table', () => {
  const columns = [
    { key: 'name', header: 'Worker', render: (row: { name: string; grade: number }) => row.name, sortValue: (row: { name: string }) => row.name },
    { key: 'grade', header: 'Grade', render: (row: { grade: number }) => row.grade, sortValue: (row: { grade: number }) => row.grade, align: 'right' as const },
  ]

  it('sorts rows from a sortable column', () => {
    render(<DataTable rows={[{ name: 'Zack', grade: 72 }, { name: 'Alex', grade: 91 }]}
      columns={columns} getRowKey={row => row.name} />)
    fireEvent.click(screen.getByRole('button', { name: /Worker/ }))
    const rows = screen.getAllByRole('row')
    expect(rows[1]).toHaveTextContent('Alex')
    expect(rows[2]).toHaveTextContent('Zack')
    expect(screen.getByRole('columnheader', { name: /Worker/ })).toHaveAttribute('aria-sort', 'ascending')
  })

  it('renders a clear empty state when there are no rows', () => {
    render(<DataTable rows={[]} columns={columns} getRowKey={row => row.name} emptyLabel="No workers match" />)
    expect(screen.getByText('No workers match')).toBeInTheDocument()
  })
})


describe('shared page composition', () => {
  it('provides consistent page, grid and stack wrappers', () => {
    render(<Page spacing="compact"><Grid columns={2}><Stack direction="vertical">First</Stack><Stack>Second</Stack></Grid></Page>)
    expect(screen.getByText('First').closest('.ui-stack')).toBeInTheDocument()
    expect(screen.getByText('Second').closest('.ui-stack')).toBeInTheDocument()
    expect(screen.getByText('First').closest('.ui-page')).toHaveClass('ui-page--compact')
    expect(screen.getByText('First').closest('.ui-grid')).toHaveStyle({ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' })
  })
})


describe('entity detail composition', () => {
  it('provides the established identity panel measurements and permits scoped overrides', () => {
    const { rerender } = render(<EntityHeader><h1>Monday Night Wrestling</h1></EntityHeader>)
    const header = screen.getByRole('banner')
    expect(header).toHaveClass('ui-entity-header')
    expect(header).toHaveTextContent('Monday Night Wrestling')
    rerender(<EntityHeader style={{ marginBottom: 12 }} className="show-profile-header"><h1>Event</h1></EntityHeader>)
    expect(screen.getByRole('banner')).toHaveClass('show-profile-header')
    expect(screen.getByRole('banner')).toHaveStyle({ marginBottom: '12px' })
  })
})

describe('entity detail panels', () => {
  it('retains the legacy entity panel surface and supports page-scoped layout overrides', () => {
    const { rerender } = render(<EntityPanel><h2>Past Episodes</h2></EntityPanel>)
    const panel = screen.getByText('Past Episodes').parentElement
    expect(panel).toHaveClass('ui-entity-panel')
    rerender(<EntityPanel as="section" style={{ marginBottom: 12 }} className="show-panel"><h2>Segments</h2></EntityPanel>)
    const section = screen.getByText('Segments').closest('section')
    expect(section).toHaveClass('ui-entity-panel', 'show-panel')
    expect(section).toHaveStyle({ marginBottom: '12px' })
  })
})

describe('page-level composition', () => {
  it('composes page headers, toolbars and a flexible content region without imposing feature styling', () => {
    render(
      <PageScaffold header={<h1>Diary</h1>} toolbar={<FilterBar><span>3 entries</span></FilterBar>}
        contentClassName="diary-content" contentStyle={{ padding: 20 }} overflow="auto">
        <p>Page content</p>
      </PageScaffold>
    )
    const scaffold = screen.getByText('Page content').closest('.ui-page-scaffold')
    expect(scaffold).toBeInTheDocument()
    expect(scaffold?.querySelector('.ui-page-scaffold__header')).toHaveTextContent('Diary')
    expect(scaffold?.querySelector('.ui-page-scaffold__toolbar .ui-filter-bar')).toBeInTheDocument()
    expect(scaffold?.querySelector('.ui-page-scaffold__content')).toHaveClass('diary-content')
    expect(scaffold?.querySelector('.ui-page-scaffold__content')).toHaveStyle({ padding: '20px', overflow: 'auto' })
  })

  it('keeps the established filter-bar class while adding a shared semantic hook', () => {
    render(<FilterBar className="diary-filters"><span>Entry count</span></FilterBar>)
    expect(screen.getByText('Entry count').parentElement).toHaveClass('filter-bar', 'ui-filter-bar', 'diary-filters')
  })
})

describe('shared dialog shell', () => {
  it('keeps the legacy modal structure and closes only from the backdrop or close control', () => {
    const onClose = vi.fn()
    render(<Dialog title="Edit Segment" onClose={onClose} maxWidth={560} bodyStyle={{ padding: 14 }}>
      <p>Dialog content</p>
      <button type="button">Inner action</button>
    </Dialog>)

    const dialog = screen.getByRole('dialog', { name: 'Edit Segment' })
    expect(dialog).toHaveClass('modal')
    expect(dialog).toHaveStyle({ maxWidth: '560px' })
    expect(dialog.querySelector('.modal-header')).toBeTruthy()
    expect(dialog.querySelector('.modal-body')).toHaveStyle('padding: 14px')

    fireEvent.click(screen.getByRole('button', { name: 'Inner action' }))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.click(document.querySelector('.modal-overlay')!)
    expect(onClose).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }))
    expect(onClose).toHaveBeenCalledTimes(2)
  })
})
