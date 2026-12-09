import { StarRating } from './StarRating'

/** General-purpose gold star rating, retained as the existing public API. */
export function Stars({ filled, total = 5, size = 18 }: { filled: number; total?: number; size?: number }) {
  return <StarRating filled={filled} total={total} size={size} />
}
