import type { RatingData } from '../api'
import { RatingPill } from './RatingPill'

export function RatingBadge({ rating }: { rating: RatingData }) {
  // Derive the displayed grade from pct rather than trusting .grade: some
  // roster columns construct a RatingDisplay-shaped value client-side.
  return <RatingPill value={rating.pct} colorScale="muted" fontSize={11} />
}
