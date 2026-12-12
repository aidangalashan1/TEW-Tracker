import { useApp } from '../../../context/AppContext'
import type { Worker, Belt } from '../../../api-types'
import { StarRating } from '../../../components/StarRating'
import { FaceHeelIndicator } from '../../../components/FaceHeelIndicator'

/** A roster member's card: picture, name, face/heel, star rating — shared by
 *  a belt's current champion(s) (ChampionsTab) and a tag team/stable's
 *  members (TeamsStablesTab), which are identical apart from the optional
 *  belts-held row and trailing tag. */
export function MemberCard({ worker, tag, belts }: { worker: Worker; tag?: string; belts?: Belt[] }) {
  const { img, navigateToEntity } = useApp()
  const isFace = worker.contract?.face
  const picUrl = (worker.contract?.picture || worker.picture)
    ? img('People/' + (worker.contract?.picture || worker.picture))
    : ''
  return (
    <div className="flex flex-col items-center gap-1 cursor-pointer" style={{ width: 120 }} onClick={() => navigateToEntity('worker', worker.uid)}>
      {belts && belts.length > 0 && (
        <div className="flex items-center gap-1">
          {belts.slice(0, 2).map(b => (
            <img key={b.uid} src={img('Belts/' + b.picture)} alt={b.name} title={b.name}
              style={{ width: 72, height: 56, objectFit: 'contain' }} />
          ))}
        </div>
      )}
      {picUrl ? (
        <img src={picUrl} alt="" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8 }} />
      ) : (
        <div style={{ width: 100, height: 100, background: 'var(--bg-tertiary)', borderRadius: 8 }} />
      )}
      <span className="text-xs text-semibold text-center" style={{ lineHeight: 1.2 }}>{worker.name}</span>
      {isFace != null && (
        <span className="text-xs">
          <FaceHeelIndicator face={isFace} size={12} />
        </span>
      )}
      {worker.current_stars > 0 && (
        <StarRating
          filled={worker.current_stars}
          size={14}
          tone={!worker.retired && (worker.positions.includes('Wrestler') || worker.positions.includes('Occasional')) ? 'gold' : 'silver'}
        />
      )}
      {tag && <span className="text-xs text-muted">{tag}</span>}
    </div>
  )
}
