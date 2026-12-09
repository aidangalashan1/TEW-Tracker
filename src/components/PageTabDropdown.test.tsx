import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { PageTabDropdown } from './PageTabDropdown'

describe('PageTabDropdown', () => {
  const items = [
    { id: 'workers', label: 'Full Roster' },
    { id: 'developmental', label: 'Developmental' },
  ]

  it('preserves the active page-tab treatment and opens its menu on mouse hover', () => {
    const { container } = render(
      <PageTabDropdown label="Full Roster" active items={items} selectedId="workers" onSelect={() => undefined} />
    )
    const tab = container.querySelector('.page-tab-dropdown')!
    expect(tab).toHaveClass('page-tab', 'active')
    expect(screen.getByText('Full Roster')).toBeInTheDocument()
    expect(screen.queryByText('Developmental')).not.toBeInTheDocument()

    fireEvent.mouseEnter(tab)
    expect(screen.getByText('Developmental')).toBeInTheDocument()
    expect(screen.getByText('Full Roster').closest('.page-tab-dropdown__item')).toHaveClass('is-selected')
  })

  it('selects a menu item and closes the dropdown', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <PageTabDropdown label="Full Roster" active items={items} selectedId="workers" onSelect={onSelect} />
    )
    fireEvent.mouseEnter(container.querySelector('.page-tab-dropdown')!)
    fireEvent.click(screen.getByText('Developmental'))

    expect(onSelect).toHaveBeenCalledWith('developmental')
    expect(screen.queryByText('Developmental')).not.toBeInTheDocument()
  })

  it('supports a separate click action on the selected tab label', () => {
    const onTabClick = vi.fn()
    const { container } = render(
      <PageTabDropdown label="Full Roster" active items={items} selectedId="developmental"
        onSelect={() => undefined} onTabClick={onTabClick} />
    )
    fireEvent.click(screen.getByText('Developmental'))
    expect(onTabClick).toHaveBeenCalledOnce()
    expect(container.querySelector('.page-tab-dropdown')).toHaveClass('active')
  })

  it('does not apply the active treatment when the parent page is elsewhere', () => {
    const { container } = render(
      <PageTabDropdown label="Storylines" active={false} items={items} selectedId="workers" onSelect={() => undefined} />
    )
    expect(container.querySelector('.page-tab-dropdown')).not.toHaveClass('active')
  })
})
