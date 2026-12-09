import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { StarRating } from './StarRating'

describe('StarRating', () => {
  it('renders the requested number of stars at the requested size', () => {
    const { container } = render(<StarRating filled={3} total={5} size={14} />)
    const images = container.querySelectorAll('img')
    expect(images).toHaveLength(5)
    expect(images[0]).toHaveStyle({ width: '14px', height: '14px' })
    expect(images[0]).toHaveClass('filter-star-gold')
    expect(images[4]).toHaveClass('filter-dark-30')
  })

  it('preserves fractional half-star rendering', () => {
    const { container } = render(<StarRating filled={2.5} total={5} />)
    const halfStar = container.querySelector('.relative.inline-block')
    expect(halfStar).toBeInTheDocument()
    expect(halfStar?.querySelector('span')).toHaveStyle({ width: '50%' })
  })

  it('supports silver ratings for non-active wrestlers and non-wrestling workers', () => {
    const { container } = render(<StarRating filled={4} tone="silver" />)
    expect(container.querySelectorAll('.filter-star-silver')).toHaveLength(4)
  })

  it('supports custom totals and spacing', () => {
    const { container } = render(<StarRating filled={2} total={3} gap={2} />)
    expect(container.querySelectorAll('img')).toHaveLength(3)
    expect(container.firstElementChild).toHaveStyle({ gap: '2px' })
  })
})
