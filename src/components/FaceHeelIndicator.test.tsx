import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { FaceHeelIndicator } from './FaceHeelIndicator'

describe('FaceHeelIndicator', () => {
  it('renders the face icon and label using the established face colour', () => {
    const { container } = render(<FaceHeelIndicator face />)
    expect(screen.getByText('Face')).toHaveStyle({ color: '#22c55e' })
    expect(container.querySelector('[aria-hidden="true"]')).toHaveStyle({
      width: '12px',
      height: '12px',
      backgroundColor: '#22c55e',
    })
  })

  it('renders the heel icon and label using the established heel colour', () => {
    render(<FaceHeelIndicator face={false} />)
    expect(screen.getByText('Heel')).toHaveStyle({ color: '#ef4444' })
  })

  it('supports roster sizing, custom colours and icon-only mode', () => {
    const { container } = render(
      <FaceHeelIndicator face size={14} showLabel={false} faceColor="var(--accent-green)" />
    )
    expect(screen.queryByText('Face')).not.toBeInTheDocument()
    expect(container.querySelector('[aria-hidden="true"]')).toHaveStyle({
      width: '14px',
      height: '14px',
      backgroundColor: 'var(--accent-green)',
    })
  })
})
