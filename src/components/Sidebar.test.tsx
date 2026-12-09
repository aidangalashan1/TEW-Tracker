import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

const { mockUseApp, setCurrentPage, addPage, removePage, reorderPages, disconnectFromDb } = vi.hoisted(() => ({
  mockUseApp: vi.fn(),
  setCurrentPage: vi.fn(),
  addPage: vi.fn(),
  removePage: vi.fn(),
  reorderPages: vi.fn(),
  disconnectFromDb: vi.fn(),
}))

vi.mock('../context/AppContext', () => ({ useApp: mockUseApp }))

import { Sidebar } from './Sidebar'

describe('Sidebar navigation', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseApp.mockReturnValue({
      currentPage: 'booking',
      setCurrentPage,
      pages: [
        { id: 'booking', label: 'Booking' },
        { id: 'entity-module-worker-list', label: 'Roster' },
      ],
      addPage,
      removePage,
      reorderPages,
      gameInfo: null,
      db: { connected: true },
      disconnectFromDb,
    })
  })

  it('exposes the active page and supports Enter and Space navigation', () => {
    render(<Sidebar />)
    const booking = screen.getByRole('button', { name: 'Booking' })
    expect(booking).toHaveAttribute('aria-current', 'page')

    fireEvent.keyDown(booking, { key: 'Enter' })
    fireEvent.keyDown(booking, { key: ' ' })

    expect(setCurrentPage).toHaveBeenCalledTimes(2)
    expect(setCurrentPage).toHaveBeenNthCalledWith(1, 'booking')
    expect(setCurrentPage).toHaveBeenNthCalledWith(2, 'booking')
  })

  it('does not navigate when the remove-page action is used', () => {
    render(<Sidebar />)
    fireEvent.click(screen.getByRole('button', { name: 'Remove Booking page' }))
    expect(removePage).toHaveBeenCalledWith('booking')
    expect(setCurrentPage).not.toHaveBeenCalled()
  })

  it('opens the add-page dialog from the keyboard', () => {
    render(<Sidebar />)
    const addPageControl = screen.getByRole('button', { name: /Add Page/ })
    fireEvent.keyDown(addPageControl, { key: 'Enter' })
    expect(screen.getByRole('textbox', { name: '' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create Page' })).toBeInTheDocument()
  })
})
