import type { CSSProperties } from 'react'
import { RatingPill } from '../../../components/RatingPill'

export function RatingBadge({ val, style }: { val: number; style?: CSSProperties }) {
  return <RatingPill value={val} colorScale="standard" fontSize={12} style={style} />
}
