import type { CSSProperties } from 'react'
import { useApp } from '../context/AppContext'
import { ratingColor } from '../lib/colors'
import { formatRatingPct } from '../lib/grade'

function mutedRatingColor(pct: number): string {
  if (pct > 79) return '#3b82c4'
  if (pct > 69) return '#1e9b4a'
  if (pct > 59) return '#c47d10'
  if (pct > 39) return '#c05a14'
  if (pct > 19) return '#c03535'
  return '#4b5563'
}

export interface RatingPillProps {
  value: number
  colorScale?: 'standard' | 'muted'
  fontSize?: number
  lineHeight?: CSSProperties['lineHeight']
  style?: CSSProperties
}

/**
 * Shared TEW rating presentation. The two established colour scales remain
 * explicit because roster cells and worker-profile metrics use different
 * contrast treatments in the shipped interface.
 */
export function RatingPill({
  value,
  colorScale = 'standard',
  fontSize = 12,
  lineHeight = '18px',
  style,
}: RatingPillProps) {
  const { ratingFormat } = useApp()
  const background = colorScale === 'muted' ? mutedRatingColor(value) : ratingColor(value)

  return (
    <span style={{
      background,
      color: '#fff',
      borderRadius: 3,
      padding: '0 6px',
      fontFamily: 'var(--font-family)',
      fontSize,
      fontWeight: 700,
      lineHeight,
      display: 'inline-block',
      ...style,
    }}>{formatRatingPct(value, ratingFormat)}</span>
  )
}
