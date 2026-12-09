import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { ImageFrame } from './ImageFrame'

describe('ImageFrame', () => {
  it('renders a standard portrait frame with the shared dimensions', () => {
    const { container } = render(<ImageFrame src="/portrait.png" size={40} />)
    expect(container.querySelector('img')).toHaveStyle({
      width: '40px',
      height: '40px',
      objectFit: 'cover',
      borderRadius: '8px',
    })
  })

  it('renders a placeholder when the source is missing', () => {
    const { container } = render(<ImageFrame src="" size={32} />)
    expect(container.querySelector('img')).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveStyle({
      width: '32px',
      height: '32px',
      background: 'var(--bg-secondary)',
    })
  })

  it('renders the placeholder after an image load failure', () => {
    const { container } = render(<ImageFrame src="/broken.png" size={24} />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveStyle({ width: '24px', height: '24px' })
  })

  it('supports contain fit, custom classes and legacy no-fallback layouts', () => {
    const { container, rerender } = render(
      <ImageFrame src="/logo.png" size={30} fit="contain" className="custom-image" />
    )
    expect(container.querySelector('img')).toHaveClass('custom-image')
    expect(container.querySelector('img')).toHaveStyle({ objectFit: 'contain' })

    rerender(<ImageFrame src="" className="custom-image" fallback="none" unstyled />)
    expect(container.firstElementChild).toBeNull()
  })

  it('forwards click events without changing their propagation semantics', () => {
    const onClick = vi.fn()
    const { container } = render(<ImageFrame src="/portrait.png" size={20} onClick={onClick} />)
    fireEvent.click(container.querySelector('img')!)
    expect(onClick).toHaveBeenCalledOnce()
  })
})
