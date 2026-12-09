import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

const { mockUseApp } = vi.hoisted(() => ({ mockUseApp: vi.fn() }))

vi.mock('../context/AppContext', () => ({ useApp: mockUseApp }))

import { RatingPill } from './RatingPill'

describe('RatingPill', () => {
  beforeEach(() => {
    mockUseApp.mockReturnValue({ ratingFormat: 'pct' })
  })

  it('uses the standard rating scale and the selected percentage format', () => {
    render(<RatingPill value={85} />)
    const pill = screen.getByText('85')
    expect(pill).toHaveStyle({ background: '#60a5fa', fontSize: '12px', lineHeight: '18px' })
  })

  it('preserves the muted roster colour scale and compact sizing', () => {
    render(<RatingPill value={75} colorScale="muted" fontSize={11} />)
    const pill = screen.getByText('75')
    expect(pill).toHaveStyle({ background: '#1e9b4a', fontSize: '11px' })
  })

  it('formats the value as a TEW grade when grade display is selected', () => {
    mockUseApp.mockReturnValue({ ratingFormat: 'grade' })
    render(<RatingPill value={92} />)
    expect(screen.getByText('A')).toBeInTheDocument()
  })

  it('allows narrowly-scoped sizing overrides without losing shared formatting', () => {
    render(<RatingPill value={50} style={{ padding: '0 5px' }} />)
    expect(screen.getByText('50')).toHaveStyle({ padding: '0 5px', fontWeight: 700 })
  })
})
