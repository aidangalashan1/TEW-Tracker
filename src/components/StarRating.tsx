import starIcon from '../assets/UI icons/star.png'

interface StarRatingProps {
  filled: number
  total?: number
  size?: number
  tone?: 'gold' | 'silver'
  gap?: number
}

/** Shared fractional star presentation. Domain-specific eligibility rules stay with callers. */
export function StarRating({ filled, total = 5, size = 18, tone = 'gold', gap = 1 }: StarRatingProps) {
  const filledClass = tone === 'gold' ? 'filter-star-gold' : 'filter-star-silver'
  const sizeStyle: React.CSSProperties = { width: size, height: size }
  return (
    <span className="inline-flex items-center" style={{ gap }}>
      {Array.from({ length: total }, (_, i) => {
        const remainder = filled - i
        if (remainder >= 1) {
          return <img key={i} src={starIcon} alt="" className={filledClass} style={sizeStyle} />
        }
        if (remainder >= 0.5) {
          return (
            <span key={i} className="relative inline-block" style={sizeStyle}>
              <img src={starIcon} alt="" className="absolute inset-0 filter-dark-30" style={sizeStyle} />
              <span className="absolute inset-0 overflow-hidden flex items-center" style={{ width: '50%' }}>
                <img src={starIcon} alt="" className={filledClass} style={sizeStyle} />
              </span>
            </span>
          )
        }
        return <img key={i} src={starIcon} alt="" className="filter-dark-30" style={sizeStyle} />
      })}
    </span>
  )
}
