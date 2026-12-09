import faceIcon from '../assets/UI icons/face.png'
import heelIcon from '../assets/UI icons/heel.png'
import { COLOR_FACE, COLOR_HEEL } from '../lib/colors'

interface FaceHeelIndicatorProps {
  face: boolean
  size?: number
  showLabel?: boolean
  faceColor?: string
  heelColor?: string
}

/** Shared face/heel icon and label. Callers retain their established sizing and colour tokens. */
export function FaceHeelIndicator({
  face,
  size = 12,
  showLabel = true,
  faceColor = COLOR_FACE,
  heelColor = COLOR_HEEL,
}: FaceHeelIndicatorProps) {
  const color = face ? faceColor : heelColor
  const icon = face ? faceIcon : heelIcon
  return (
    <span className="inline-flex items-center gap-1">
      <span
        aria-hidden="true"
        className="inline-block flex-shrink-0"
        style={{
          width: size,
          height: size,
          backgroundColor: color,
          mask: `url(${icon}) center/contain no-repeat`,
          WebkitMask: `url(${icon}) center/contain no-repeat`,
        }}
      />
      {showLabel && <span style={{ color }}>{face ? 'Face' : 'Heel'}</span>}
    </span>
  )
}
