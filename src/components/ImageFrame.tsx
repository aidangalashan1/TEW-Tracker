import { useState } from 'react'

interface ImageFrameProps {
  src: string
  size?: number
  fit?: 'cover' | 'contain'
  className?: string
  style?: React.CSSProperties
  /** Preserve legacy callers that intentionally render no fallback. */
  fallback?: 'placeholder' | 'none'
  /** Custom class-based image layouts own their dimensions and frame styling. */
  unstyled?: boolean
  onClick?: (event: React.MouseEvent<HTMLImageElement | HTMLDivElement>) => void
}

/** Shared image loading/error handling and the application's standard image placeholder. */
export function ImageFrame({
  src,
  size,
  fit = 'cover',
  className,
  style,
  fallback = 'placeholder',
  unstyled = false,
  onClick,
}: ImageFrameProps) {
  const [failed, setFailed] = useState(false)
  const frameStyle: React.CSSProperties = unstyled
    ? { ...style }
    : {
        width: size,
        height: size,
        objectFit: fit,
        borderRadius: 8,
        display: 'block',
        flexShrink: 0,
        ...style,
      }

  if (!src || failed) {
    if (fallback === 'none') return null
    return (
      <div
        className={className || 'flex-shrink-0'}
        style={{ width: size, height: size, background: 'var(--bg-secondary)', borderRadius: 8, flexShrink: 0, ...style }}
        onClick={onClick}
      />
    )
  }

  return (
    <img
      src={src}
      alt=""
      draggable={false}
      className={className || 'flex-shrink-0'}
      style={frameStyle}
      onClick={onClick}
      onError={() => setFailed(true)}
    />
  )
}
